// Server-only helpers: constant-time compare, DB-backed attempt limits, event logging.
import { createHash, timingSafeEqual } from "node:crypto";

export function safeEqual(a: string, b: string) {
  const h = (v: string) => createHash("sha256").update(v).digest();
  return timingSafeEqual(h(a), h(b)) && a.length === b.length;
}

async function admin() {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
}

/** Throws when `subject` has `max` or more failed attempts of `kind` within `windowMin`. */
export async function assertNotLocked(kind: string, subject: string, max: number, windowMin: number) {
  const sb = await admin();
  const since = new Date(Date.now() - windowMin * 60_000).toISOString();
  const { count, error } = await sb
    .from("auth_attempts")
    .select("id", { count: "exact", head: true })
    .eq("kind", kind)
    .eq("subject", subject)
    .gte("created_at", since);
  if (error) throw new Error("Could not check attempts.");
  if ((count ?? 0) >= max) throw new Error(`Too many attempts. Try again in ${windowMin} minutes.`);
}

export async function recordFailure(kind: string, subject: string) {
  const sb = await admin();
  await sb.from("auth_attempts").insert({ kind, subject });
}

export async function logEvent(name: string, userId: string | null, props: Record<string, unknown> = {}, ipHash: string | null = null) {
  const sb = await admin();
  const { error } = await sb.from("events").insert({ name, user_id: userId, props: props as never, ip_hash: ipHash });
  if (error) console.error("[events]", error.message);
}
