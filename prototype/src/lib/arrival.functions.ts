import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { scrub, usage } from "./agent.functions";
import { addDaysISO, SECTIONS, templateTasks, todayISO } from "./arrival";

/** Creates (or replaces) the user's single arrival project for a home, with templated tasks. */
export const secureHome = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ listingId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { logEvent } = await import("./secure.server");
    const { getBase } = await import("./listings.server");
    const uid = context.userId;
    const base = await getBase();
    const row = base.byPublic.get(data.listingId);
    if (!row) return { ok: false as const, error: "gone" };
    const { data: prof } = await supabaseAdmin.from("profiles").select("arrival_date,preferred_language").eq("user_id", uid).maybeSingle();
    const today = todayISO();
    const arrival = prof?.arrival_date && prof.arrival_date >= today ? prof.arrival_date : addDaysISO(today, 30);
    await supabaseAdmin.from("arrival_projects").delete().eq("user_id", uid);
    const { data: p, error } = await supabaseAdmin
      .from("arrival_projects")
      .insert({ user_id: uid, listing_id: data.listingId, arrival_date: arrival })
      .select("id")
      .single();
    if (error || !p) throw new Error("Could not create the project.");
    const ins = base.ins.get(row.property_code);
    const tasks = templateTasks(prof?.preferred_language === "es" ? "es" : "en", { supermarket: ins?.supermarket?.name, gym: ins?.gym?.name }).map((t) => {
      const d = addDaysISO(arrival, t.offset);
      return { project_id: p.id, section: t.section, title: t.title, due_date: d < today ? today : d };
    });
    const { error: te } = await supabaseAdmin.from("arrival_tasks").insert(tasks);
    if (te) throw new Error("Could not create tasks.");
    await logEvent("home_secured", uid, { id: data.listingId });
    return { ok: true as const, error: null };
  });

/** The assistant turns a request ("remind me to buy a mattress") into tasks. Counts toward the AI caps. */
export const agentAddTasks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ message: z.string().trim().min(1).max(500) }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { logEvent } = await import("./secure.server");
    const { complete } = await import("./ai.server");
    const uid = context.userId;
    const u = await usage(uid);
    if (u.capped) {
      await logEvent("agent_cap_hit", uid, { kind: "arrival" });
      return { ok: false as const, capped: true, added: 0 };
    }
    const { data: p } = await supabaseAdmin.from("arrival_projects").select("id,arrival_date").eq("user_id", uid).maybeSingle();
    if (!p) return { ok: false as const, capped: false, added: 0 };
    const today = todayISO();
    let tasks: { title: string; section: string; due_date: string | null }[] = [];
    try {
      const t = await complete({
        system: `You turn a student's request into to-do tasks for their move to Madrid. Today is ${today}; they arrive on ${p.arrival_date}.
Return only JSON: {"tasks":[{"title":"short task, same language as the student","section":"one of ${SECTIONS.join(", ")}","due_date":"YYYY-MM-DD or null"}]}
At most 5 tasks. Only tasks the student asked for. Pick a sensible date if they gave none (null if no date fits). No phone numbers or emails.`,
        messages: [{ role: "user", content: scrub(data.message) }],
        maxTokens: 300,
      });
      const m = t.match(/\{[\s\S]*\}/);
      const o = m ? JSON.parse(m[0]) : null;
      const parsed = z
        .object({ tasks: z.array(z.object({ title: z.string().min(1).max(200), section: z.string(), due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable() })).max(5) })
        .safeParse(o);
      if (parsed.success) tasks = parsed.data.tasks;
    } catch (e) {
      console.error("[arrival] agent", e);
    }
    if (!tasks.length) return { ok: false as const, capped: false, added: 0 };
    const rows = tasks.map((t) => ({
      project_id: p.id,
      title: scrub(t.title),
      section: (SECTIONS as readonly string[]).includes(t.section) ? t.section : "other",
      due_date: t.due_date,
    }));
    // Only a successful, non-empty result uses up a question; charge before saving and fail closed.
    const { error: ue } = await supabaseAdmin.rpc("bump_agent_usage", { _user: uid, _day: u.today });
    if (ue) {
      console.error("[arrival] usage", ue.message);
      return { ok: false as const, capped: ue.code === "23514", added: 0 };
    }
    const { error } = await supabaseAdmin.from("arrival_tasks").insert(rows);
    if (error) throw new Error("Could not add tasks.");
    await logEvent("agent_question", uid, { kind: "arrival_tasks", n: rows.length });
    return { ok: true as const, capped: false, added: rows.length };
  });
