import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUp, Lock } from "lucide-react";
import { askAgent, getAgentThread, type AgentMsg } from "@/lib/agent.functions";
import { PremiumBadge, useApp } from "@/components/premium";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function AgentChat({ listingId }: { listingId: string }) {
  const t = useApp();
  const a = t.premium.agent;
  const plan = useStore((s) => s.plan);
  const load = useServerFn(getAgentThread);
  const ask = useServerFn(askAgent);
  const [msgs, setMsgs] = useState<AgentMsg[]>([]);
  const [info, setInfo] = useState<{ premium: boolean; freeLeft: number; capped: boolean } | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let live = true;
    load({ data: { listingId } })
      .then((r) => {
        if (!live) return;
        setMsgs(r.messages);
        setInfo({ premium: r.premium, freeLeft: r.freeLeft, capped: r.capped });
      })
      .catch((e) => console.error("[agent] load", e));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listingId, plan]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [msgs, busy]);

  async function send(q: string) {
    const m = q.trim();
    if (!m || busy || info?.capped) return;
    setErr(null);
    setText("");
    setMsgs((x) => [...x, { role: "user", content: m }]);
    setBusy(true);
    try {
      const r = await ask({ data: { listingId, message: m } });
      setInfo({ premium: r.premium, freeLeft: r.freeLeft, capped: r.capped || (!r.premium && r.freeLeft === 0 && r.ok) });
      if (r.ok && r.reply) setMsgs((x) => [...x, { role: "assistant", content: r.reply }]);
      else if (r.capped) setMsgs((x) => x.slice(0, -1));
      else setErr(r.error ?? a.error);
    } catch (e) {
      console.error("[agent] ask", e);
      setErr(a.error);
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  const capped = info?.capped;
  return (
    <div className="flex flex-col border border-border">
      <div className="border-b border-border p-6 md:p-8">
        <div className="flex items-center gap-3">
          <p className="font-serif text-2xl text-foreground">{t.premium.askTitle}</p>
          <PremiumBadge />
        </div>
        <p className="label mt-3 !text-[10px]">{a.header}</p>
      </div>

      <div className="max-h-[420px] min-h-[160px] space-y-3 overflow-y-auto p-6 md:px-8" aria-live="polite">
        {msgs.length === 0 && !busy && <p className="text-sm text-muted-foreground">{t.premium.askText}</p>}
        {msgs.map((m, i) => (
          <p
            key={i}
            className={cn(
              "max-w-[85%] whitespace-pre-line px-4 py-3 text-sm leading-relaxed",
              m.role === "user" ? "ml-auto bg-foreground text-background" : "text-foreground",
            )}
          >
            {m.content}
          </p>
        ))}
        {busy && <p className="animate-pulse px-4 text-sm text-muted-foreground">{a.thinking}</p>}
        {err && <p className="px-4 text-sm text-muted-foreground">{err}</p>}
        <div ref={endRef} />
      </div>

      {capped ? (
        <div className="border-t border-border p-6 md:p-8">
          {info?.premium ? (
            <p className="text-sm text-muted-foreground">{a.dayCap}</p>
          ) : (
            <>
              <p className="font-serif text-xl text-foreground">{a.capTitle}</p>
              <p className="mt-2 text-sm text-muted-foreground">{a.capText}</p>
              <Link to="/pricing" className="btn-solid mt-5 gap-2">
                <Lock size={13} /> {t.premium.unlock}
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="border-t border-border p-6 md:px-8">
          {msgs.length === 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {a.chips.map((c) => (
                <button
                  key={c}
                  type="button"
                  disabled={busy || !info}
                  onClick={() => send(c)}
                  className="border border-border px-3 py-1.5 text-xs text-foreground transition-colors hover:border-foreground focus-visible:outline focus-visible:outline-1 focus-visible:outline-foreground disabled:opacity-50"
                >
                  {c}
                </button>
              ))}
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(text);
            }}
            className="flex items-end gap-3"
          >
            <textarea
              ref={inputRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(text);
                }
              }}
              maxLength={800}
              rows={2}
              placeholder={a.placeholder}
              className="min-h-[52px] flex-1 resize-none border border-border bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !text.trim() || !info}
              aria-label={a.send}
              className="flex h-[52px] w-[52px] shrink-0 items-center justify-center border border-foreground text-foreground transition-colors hover:bg-foreground hover:text-background disabled:opacity-40"
            >
              <ArrowUp size={16} />
            </button>
          </form>
          {info && !info.premium && <p className="mt-3 text-xs text-muted-foreground">{a.freeLeft(info.freeLeft)}</p>}
        </div>
      )}
    </div>
  );
}
