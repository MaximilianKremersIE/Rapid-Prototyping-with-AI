import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const EVENT_NAMES = [
  "questionnaire_completed",
  "listing_opened",
  "view_cap_hit",
  "favourite_added",
  "premium_cta_click",
  "premium_notify_me",
  "demo_code_redeemed",
] as const;

/** Event logging. Anonymous visitors are allowed (user_id null); the user id is taken from a valid bearer token only. */
export const track = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        name: z.enum(["questionnaire_completed", "favourite_added", "premium_cta_click", "premium_notify_me"]),
        props: z.record(z.string(), z.union([z.string().max(200), z.number(), z.boolean(), z.null()])).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const { logEvent } = await import("./secure.server");
    let userId: string | null = null;
    const auth = getRequest()?.headers.get("authorization");
    if (auth?.startsWith("Bearer ")) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: u } = await supabaseAdmin.auth.getUser(auth.slice(7));
      userId = u.user?.id ?? null;
    }
    const props = Object.fromEntries(Object.entries(data.props ?? {}).slice(0, 10));
    const { createHash } = await import("node:crypto");
    const ip = getRequest()?.headers.get("cf-connecting-ip") ?? "";
    const ipHash = ip ? createHash("sha256").update(`lookahome-events:${ip}`).digest("hex") : null;
    // Rate limit: 300/hour per signed-in user, 60/hour per IP for anonymous calls. Extra events are dropped silently.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const since = new Date(Date.now() - 3_600_000).toISOString();
    const q = supabaseAdmin.from("events").select("id", { count: "exact", head: true }).gte("created_at", since);
    if (userId) {
      const { count } = await q.eq("user_id", userId);
      if ((count ?? 0) >= 300) return { ok: true };
    } else {
      if (!ipHash) return { ok: true };
      const { count } = await q.eq("ip_hash", ipHash);
      if ((count ?? 0) >= 60) return { ok: true };
    }
    await logEvent(data.name, userId, props, ipHash);
    return { ok: true };
  });

export const redeemDemoCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ code: z.string().trim().min(1).max(100) }).parse(d))
  .handler(async ({ data, context }) => {
    const { safeEqual, assertNotLocked, recordFailure, logEvent, clientSubject } = await import("./secure.server");
    const expected = process.env["DEMO_PREMIUM_CODE"];
    if (!expected) return { ok: false as const, error: "unavailable" as const };
    // Two limits: 5/hour per user, and 20/hour per client IP (looser, since campus Wi-Fi shares one IP).
    const ipSubject = await clientSubject();
    try {
      await assertNotLocked("demo_code", context.userId, 5, 60);
      await assertNotLocked("demo_code", ipSubject, 20, 60);
    } catch {
      return { ok: false as const, error: "locked" as const };
    }
    if (!safeEqual(data.code, expected)) {
      await Promise.all([recordFailure("demo_code", context.userId), recordFailure("demo_code", ipSubject)]);
      return { ok: false as const, error: "wrong" as const };
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("profiles").update({ plan: "premium", plan_source: "demo", premium_until: (await import("./plan")).premiumUntil() }).eq("user_id", context.userId);
    if (error) throw new Error("Could not unlock Premium.");
    await logEvent("demo_code_redeemed", context.userId);
    return { ok: true as const };
  });

export const switchToFree = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("profiles").update({ plan: "free", plan_source: null, premium_until: null }).eq("user_id", context.userId);
    if (error) throw new Error("Could not switch plan.");
    return { ok: true };
  });
