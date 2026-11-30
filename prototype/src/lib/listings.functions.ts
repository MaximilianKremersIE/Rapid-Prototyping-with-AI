import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Listing } from "@/data/listings";

export type GoneListing = { id: string; area: string; price: number; inactive: true };
type GoneRow = { public_id: string; price: number; neighborhood: string | null; district: string | null; municipality: string | null };
const goneOf = (r: GoneRow): GoneListing => ({
  id: r.public_id,
  area: [r.neighborhood, r.district ?? r.municipality].filter(Boolean).join(", ") || r.municipality || "Madrid",
  price: Number(r.price),
  inactive: true,
});

async function entitlement(userId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [{ data: prof }, { data: views }] = await Promise.all([
    supabaseAdmin.from("profiles").select("plan, premium_until").eq("user_id", userId).maybeSingle(),
    supabaseAdmin.from("listing_views").select("property_code").eq("user_id", userId),
  ]);
  const { premiumActive } = await import("./plan");
  return { premium: premiumActive(prof), views: new Set((views ?? []).map((v) => v.property_code)) };
}

/** Card data for every active listing; full data only for homes the user is entitled to. */
export const fetchListings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { getBase, project } = await import("./listings.server");
    const [base, ent] = await Promise.all([getBase(), entitlement(context.userId)]);
    const listings: Listing[] = base.rows.map((r) => project(r, base, ent.premium || ent.views.has(r.property_code)));
    // Viewed homes, as public ids only (property_code never leaves the server).
    const views = base.rows.filter((r) => ent.views.has(r.property_code)).map((r) => r.public_id);
    // Favourites whose home is no longer listed: minimal entry only.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: favs } = await supabaseAdmin.from("favourites").select("listing_id").eq("user_id", context.userId);
    const missing = (favs ?? []).map((f) => f.listing_id).filter((x): x is string => !!x && !base.byPublic.has(x));
    let gone: GoneListing[] = [];
    if (missing.length) {
      const { data: rows } = await supabaseAdmin
        .from("listings")
        .select("public_id,price,neighborhood,district,municipality")
        .in("public_id", missing);
      gone = (rows ?? []).map(goneOf);
    }
    return { listings, lastSync: base.lastSync, views, gone };
  });

/** Public, anonymous preview for the questionnaire: card fields only, no ids or locations. */
export const fetchListingPreview = createServerFn({ method: "GET" }).handler(async () => {
  const { getBase, project } = await import("./listings.server");
  const base = await getBase();
  const listings: Listing[] = base.rows.map((r, i) => ({
    ...project(r, base, false),
    id: `p${i}`,
    lat: undefined,
    lng: undefined,
    flags: undefined,
  }));
  return { listings, lastSync: base.lastSync, views: [] as string[], gone: [] as GoneListing[] };
});

export const openListing = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { getBase, project, FREE_VIEWS } = await import("./listings.server");
    const { logEvent } = await import("./secure.server");
    const base = await getBase();
    const row = base.byPublic.get(data.id);
    if (!row) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: g } = await supabaseAdmin
        .from("listings")
        .select("public_id,price,neighborhood,district,municipality")
        .eq("public_id", data.id)
        .maybeSingle();
      return { locked: false as const, notFound: true as const, listing: null, viewsUsed: 0, gone: g ? goneOf(g) : null };
    }
    const ent = await entitlement(context.userId);
    const code = row.property_code;
    if (!ent.premium && !ent.views.has(code)) {
      if (ent.views.size >= FREE_VIEWS) {
        await logEvent("view_cap_hit", context.userId, { id: data.id });
        return { locked: true as const, notFound: false as const, listing: null, viewsUsed: ent.views.size, gone: null };
      }
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { error } = await supabaseAdmin.from("listing_views").insert({ user_id: context.userId, property_code: code });
      // The database also enforces the free cap (e.g. a race between two tabs): same answer as the cap path above.
      if (error && (error.code === "23514" || error.message.includes("cap"))) {
        await logEvent("view_cap_hit", context.userId, { id: data.id });
        return { locked: true as const, notFound: false as const, listing: null, viewsUsed: ent.views.size, gone: null };
      }
      if (error && !error.message.includes("duplicate")) throw new Error("Could not record view.");
      ent.views.add(code);
    }
    await logEvent("listing_opened", context.userId, { id: data.id, premium: ent.premium });
    return { locked: false as const, notFound: false as const, listing: project(row, base, true), viewsUsed: ent.views.size, gone: null };
  });
