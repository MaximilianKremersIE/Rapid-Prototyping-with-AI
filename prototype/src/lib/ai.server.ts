// Server-only: the single place that talks to an AI provider.
// Switch AI_PROVIDER to "anthropic" later and implement that branch; nothing else in the app changes.
const AI_PROVIDER: "lovable" | "anthropic" = "lovable";
const LOVABLE_MODEL = "openai/gpt-6-astra";

export type ChatTurn = { role: "user" | "assistant"; content: string };
export class AiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** One completion. Streams from the provider and returns the final text. */
export async function complete(opts: { system: string; messages: ChatTurn[]; maxTokens: number }): Promise<string> {
  if (AI_PROVIDER !== "lovable") throw new AiError(500, "AI provider not configured.");
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) throw new AiError(401, "AI is not configured.");
  const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "X-Lovable-AIG-SDK": "fetch" },
    body: JSON.stringify({
      model: LOVABLE_MODEL,
      instructions: opts.system,
      input: opts.messages.map((m) => ({ role: m.role, content: m.content })),
      reasoning: { effort: "low" },
      // Reasoning shares this budget; the visible answer is kept to ~350 tokens by the prompt.
      max_output_tokens: opts.maxTokens + 1200,
      store: false,
      stream: true,
    }),
  });
  if (!res.ok || !res.body) {
    const t = await res.text().catch(() => "");
    console.error("[ai]", res.status, t.slice(0, 300));
    let msg = "The assistant is unavailable right now.";
    try {
      msg = JSON.parse(t)?.error?.message ?? JSON.parse(t)?.message ?? msg;
    } catch {}
    throw new AiError(res.status, res.status === 402 ? msg : res.status === 429 ? "The assistant is busy — try again in a minute." : "The assistant is unavailable right now.");
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  let out = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line.startsWith("data:")) continue;
      const d = line.slice(5).trim();
      if (!d || d === "[DONE]") continue;
      try {
        const ev = JSON.parse(d);
        if (ev.type === "response.output_text.delta") out += ev.delta ?? "";
        else if (ev.type === "response.failed" || ev.type === "error") throw new AiError(500, "The assistant is unavailable right now.");
        else if (ev.type === "response.refusal.delta") out += ev.delta ?? "";
      } catch (e) {
        if (e instanceof AiError) throw e;
      }
    }
  }
  return out.trim();
}
