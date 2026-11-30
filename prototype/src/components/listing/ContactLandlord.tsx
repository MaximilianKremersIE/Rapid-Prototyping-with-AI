import { useEffect, useState, useSyncExternalStore } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, Lock, MessageSquare } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useApp } from "@/components/premium";
import {
  analyseLandlordReply,
  CONTACT_STATUSES,
  draftLandlordMessage,
  listContacts,
  updateContact,
  type Contact,
  type ContactStatus,
} from "@/lib/landlord.functions";
import { cn } from "@/lib/utils";

// Tiny shared store so the detail page and favourites stay in sync.
let contacts: Record<string, Contact> = {};
let loaded = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const put = (c: Contact) => {
  contacts = { ...contacts, [c.listing_id]: c };
  emit();
};
export function useContacts() {
  const list = useServerFn(listContacts);
  useEffect(() => {
    if (loaded) return;
    loaded = true;
    list()
      .then((rows) => {
        contacts = Object.fromEntries(rows.map((r) => [r.listing_id, r]));
        emit();
      })
      .catch((e) => {
        loaded = false;
        console.error("[contacts]", e);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => contacts,
    () => contacts,
  );
}

export function StatusChip({ status }: { status: ContactStatus }) {
  const t = useApp();
  return (
    <span className={cn("border px-2 py-0.5 text-[10px] uppercase tracking-[0.16em]", status === "viewing" ? "border-foreground text-foreground" : "border-border text-muted-foreground")}>
      {t.premium.contact.statuses[status]}
    </span>
  );
}

export function ContactSummary() {
  const t = useApp();
  const all = Object.values(useContacts());
  if (!all.length) return null;
  const sent = all.filter((c) => c.sent_at).length;
  const replied = all.filter((c) => c.replied_at).length;
  const viewing = all.filter((c) => c.status === "viewing").length;
  return <p className="label mt-3">{t.premium.contact.summary(sent, replied, viewing)}</p>;
}

export function ContactLandlord({ listingId, url, className }: { listingId: string; url?: string | undefined; className?: string }) {
  const t = useApp();
  const c = t.premium.contact;
  const all = useContacts();
  const cur = all[listingId];
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [es, setEs] = useState("");
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState<null | "draft" | "reply">(null);
  const [err, setErr] = useState<string | null>(null);
  const [capped, setCapped] = useState(false);
  const [copied, setCopied] = useState(false);
  const draftFn = useServerFn(draftLandlordMessage);
  const replyFn = useServerFn(analyseLandlordReply);
  const updFn = useServerFn(updateContact);

  useEffect(() => {
    setEs(cur?.draft_es ?? "");
  }, [cur?.draft_es]);

  const fail = (r: { capped: boolean; error: string | null }) => {
    if (r.capped) setCapped(true);
    else setErr(r.error === "locked" ? c.locked : r.error === "gone" ? c.gone : c.error);
  };
  async function draft() {
    setBusy("draft");
    setErr(null);
    try {
      const r = await draftFn({ data: { listingId, questions: q } });
      if (r.ok) put(r.contact);
      else fail(r);
    } catch {
      setErr(c.error);
    } finally {
      setBusy(null);
    }
  }
  async function analyse() {
    setBusy("reply");
    setErr(null);
    try {
      const r = await replyFn({ data: { listingId, reply } });
      if (r.ok) {
        put(r.contact);
        setReply("");
      } else fail(r);
    } catch {
      setErr(c.error);
    } finally {
      setBusy(null);
    }
  }
  async function upd(d: { status?: ContactStatus; draftEs?: string }) {
    try {
      put(await updFn({ data: { listingId, ...d } }));
    } catch (e) {
      console.error("[contacts] update", e);
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn("btn-outline inline-flex items-center gap-2", className)}>
        <MessageSquare size={14} /> {c.button}
        {cur && <StatusChip status={cur.status} />}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-none border-border bg-background p-8 md:p-10">
          <DialogTitle className="font-serif text-3xl font-semibold text-foreground">{c.title}</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground">{c.intro}</DialogDescription>
          <p className="label !text-[10px]">{t.premium.agent.header}</p>

          {capped ? (
            <div className="mt-4 border border-border p-6">
              <p className="font-serif text-xl text-foreground">{t.premium.agent.capTitle}</p>
              <p className="mt-2 text-sm text-muted-foreground">{t.premium.agent.capText}</p>
              <Link to="/pricing" className="btn-solid mt-5 gap-2"><Lock size={13} /> {t.premium.unlock}</Link>
            </div>
          ) : !cur ? (
            <div className="mt-4 space-y-4">
              <label className="block text-xs text-muted-foreground">
                {c.questions}
                <textarea value={q} onChange={(e) => setQ(e.target.value)} maxLength={600} rows={3} placeholder={c.questionsPh}
                  className="mt-2 w-full resize-none border border-border bg-transparent px-4 py-3 text-sm text-foreground focus:border-foreground focus:outline-none" />
              </label>
              <button type="button" onClick={draft} disabled={!!busy} className="btn-solid">{busy ? c.drafting : c.draft}</button>
            </div>
          ) : (
            <div className="mt-4 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs text-muted-foreground">{c.status}</span>
                <select value={cur.status} onChange={(e) => upd({ status: e.target.value as ContactStatus })}
                  className="border border-border bg-background px-3 py-1.5 text-xs text-foreground focus:border-foreground focus:outline-none">
                  {CONTACT_STATUSES.map((st) => <option key={st} value={st}>{c.statuses[st]}</option>)}
                </select>
              </div>
              {cur.reply_en && (
                <div className="border-l border-foreground pl-4">
                  <p className="label !text-[10px]">{c.theyWrote}</p>
                  <p className="mt-2 whitespace-pre-line text-sm text-foreground">{cur.reply_en}</p>
                </div>
              )}
              <div>
                <p className="label !text-[10px]">{c.es}</p>
                <textarea value={es} onChange={(e) => setEs(e.target.value)} onBlur={() => es !== cur.draft_es && upd({ draftEs: es })} rows={9}
                  className="mt-2 w-full border border-border bg-transparent px-4 py-3 text-sm leading-relaxed text-foreground focus:border-foreground focus:outline-none" />
              </div>
              <div>
                <p className="label !text-[10px]">{c.en}</p>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{cur.draft_en}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button type="button" className="btn-outline" onClick={() => navigator.clipboard.writeText(es).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })}>
                  {copied ? c.copied : c.copy}
                </button>
                {url?.startsWith("https://") && <a href={url} target="_blank" rel="noopener noreferrer" className="btn-outline inline-flex items-center gap-2">{c.open} <ArrowUpRight size={14} /></a>}
                {cur.status === "drafted" && <button type="button" className="btn-solid" onClick={() => upd({ status: "sent" })}>{c.markSent}</button>}
                <button type="button" className="link-underline text-xs text-muted-foreground" disabled={!!busy} onClick={draft}>{busy === "draft" ? c.drafting : c.redraft}</button>
              </div>
              {cur.status !== "drafted" && (
                <div className="border-t border-border pt-6">
                  <p className="label !text-[10px]">{c.reply}</p>
                  <textarea value={reply} onChange={(e) => setReply(e.target.value)} maxLength={3000} rows={4} placeholder={c.replyPh}
                    className="mt-2 w-full resize-none border border-border bg-transparent px-4 py-3 text-sm text-foreground focus:border-foreground focus:outline-none" />
                  <button type="button" onClick={analyse} disabled={!!busy || !reply.trim()} className="btn-solid mt-3">{busy === "reply" ? c.analysing : c.analyse}</button>
                </div>
              )}
            </div>
          )}
          {err && <p className="mt-4 text-sm text-muted-foreground">{err}</p>}
        </DialogContent>
      </Dialog>
    </>
  );
}
