import { createFileRoute } from "@tanstack/react-router";

// Called weekly by the database scheduler with a token that never leaves the database.
export const Route = createFileRoute("/api/public/hooks/sync-idealista")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = request.headers.get("x-sync-token") ?? "";
        if (!token || token.length > 200) return new Response("Unauthorized", { status: 401 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data } = await supabaseAdmin.from("sync_settings").select("cron_token").eq("id", 1).maybeSingle();
        const expected = data?.cron_token ?? "";
        const { createHash, timingSafeEqual } = await import("node:crypto");
        const h = (v: string) => createHash("sha256").update(v).digest();
        if (!expected || !timingSafeEqual(h(token), h(expected))) return new Response("Unauthorized", { status: 401 });

        const body = (await request.json().catch(() => ({}))) as { test?: unknown };
        if (body.test === true) {
          const { data: tests } = await supabaseAdmin.from("sync_log").select("id").eq("trigger", "test").limit(1);
          if (tests?.length) return Response.json({ ok: false, error: "A test sync has already run." }, { status: 409 });
          const { runSync } = await import("@/lib/idealista.server");
          const r = await runSync("test", { test: true, maxRequests: 5 });
          return Response.json(r, { status: r.ok ? 200 : 500 });
        }

        // Weekly cleanup: expired assistant conversations (messages cascade). Never blocks the sync.
        const { error: ce } = await supabaseAdmin.from("agent_threads").delete().lt("expires_at", new Date().toISOString());
        if (ce) console.error("[cleanup] agent_threads", ce.message);

        // Quota guard: at most one scheduled sync every 6 days.
        const { data: recent } = await supabaseAdmin
          .from("sync_log")
          .select("id")
          .eq("success", true)
          .gte("started_at", new Date(Date.now() - 6 * 86400_000).toISOString())
          .limit(1);
        if (recent?.length) return Response.json({ ok: true, skipped: "recent successful sync" });

        const { runSync } = await import("@/lib/idealista.server");
        const r = await runSync("scheduled");
        return Response.json(r, { status: r.ok ? 200 : 500 });
      },
    },
  },
});
