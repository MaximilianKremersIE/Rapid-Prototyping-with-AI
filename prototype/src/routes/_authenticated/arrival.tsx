import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useState } from "react";
import { CalendarPlus, Download, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { arrivalT } from "@/i18n/arrival";
import { useI18n } from "@/i18n/LanguageProvider";
import { agentAddTasks } from "@/lib/arrival.functions";
import { downloadIcs, googleLink, isOverdue, SECTIONS, type Task } from "@/lib/arrival";
import { formatSyncDate } from "@/lib/listings-source";
import { useApp } from "@/components/premium";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/arrival")({
  head: () => ({
    meta: [
      { title: "Your arrival project — LookaHome" },
      { name: "description", content: "Contract, paperwork, money, internet, transport and move-in tasks, dated from your arrival in Madrid." },
      { property: "og:title", content: "Your arrival project — LookaHome" },
      { property: "og:description", content: "A dated checklist for moving into your Madrid home." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ArrivalPage,
});

type Project = { id: string; listing_id: string; arrival_date: string };

function ArrivalPage() {
  const { lang } = useI18n();
  const a = arrivalT[lang];
  const t = useApp();
  const [project, setProject] = useState<Project | null | undefined>(undefined);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [ask, setAsk] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [capped, setCapped] = useState(false);
  const addFn = useServerFn(agentAddTasks);

  const load = useCallback(async () => {
    const { data: p } = await supabase.from("arrival_projects").select("id,listing_id,arrival_date").maybeSingle();
    setProject(p ?? null);
    if (p) {
      const { data: ts } = await supabase.from("arrival_tasks").select("id,section,title,due_date,done").eq("project_id", p.id).order("due_date", { nullsFirst: false }).order("created_at");
      setTasks((ts ?? []) as Task[]);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const patch = async (id: string, p: Partial<Task>) => {
    setTasks((x) => x.map((k) => (k.id === id ? { ...k, ...p } : k)));
    const { error } = await supabase.from("arrival_tasks").update(p).eq("id", id);
    if (error) console.error("[arrival] update", error.message);
  };
  const remove = async (id: string) => {
    setTasks((x) => x.filter((k) => k.id !== id));
    await supabase.from("arrival_tasks").delete().eq("id", id);
  };
  const add = async (section: string) => {
    if (!project) return;
    const { data, error } = await supabase.from("arrival_tasks").insert({ project_id: project.id, section, title: a.newTask }).select("id,section,title,due_date,done").single();
    if (!error && data) setTasks((x) => [...x, data as Task]);
  };
  const askAgent = async () => {
    if (!ask.trim()) return;
    setBusy(true);
    setNote(null);
    try {
      const r = await addFn({ data: { message: ask } });
      if (r.capped) setCapped(true);
      else if (r.ok) {
        setNote(a.added(r.added));
        setAsk("");
        await load();
      } else setNote(a.askFail);
    } catch {
      setNote(a.askFail);
    } finally {
      setBusy(false);
    }
  };

  const fmt = (iso: string) => formatSyncDate(iso + "T12:00:00Z", lang);

  if (project === undefined)
    return (
      <section className="px-6 pb-28 pt-40 md:px-10">
        <div className="mx-auto max-w-4xl space-y-6"><div className="h-12 w-2/3 animate-pulse bg-muted" /><div className="h-64 animate-pulse bg-muted" /></div>
      </section>
    );

  if (!project)
    return (
      <section className="px-6 pb-28 pt-32 md:px-10 md:pt-40">
        <div className="mx-auto max-w-4xl">
          <h1 className="font-serif text-4xl font-semibold text-foreground md:text-6xl">{a.title}</h1>
          <p className="mt-6 text-sm text-muted-foreground">{a.none}</p>
          <Link to="/favourites" className="btn-solid mt-10">{a.browse}</Link>
        </div>
      </section>
    );

  const done = tasks.filter((k) => k.done).length;
  return (
    <section className="px-6 pb-28 pt-32 md:px-10 md:pt-40">
      <div className="mx-auto max-w-4xl">
        <h1 className="font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-foreground md:text-6xl">{a.title}</h1>
        <p className="mt-5 text-sm text-muted-foreground md:text-base">{a.sub(fmt(project.arrival_date))}</p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <p className="label">{a.progress(done, tasks.length)}</p>
          <Link to="/listing/$id" params={{ id: project.listing_id }} className="link-underline text-xs text-muted-foreground hover:text-foreground">{a.viewHome}</Link>
          <button type="button" onClick={() => downloadIcs(tasks, "lookahome-arrival.ics")} className="btn-outline ml-auto inline-flex items-center gap-2">
            <Download size={14} /> {a.allIcs}
          </button>
        </div>

        <div className="mt-12 border border-border p-6">
          <p className="label !text-[10px]">{a.askTitle} · {t.premium.agent.header}</p>
          {capped ? (
            <div className="mt-4">
              <p className="text-sm text-muted-foreground">{t.premium.agent.capText}</p>
              <Link to="/pricing" className="btn-solid mt-4">{t.premium.unlock}</Link>
            </div>
          ) : (
            <form className="mt-4 flex gap-3" onSubmit={(e) => { e.preventDefault(); void askAgent(); }}>
              <input value={ask} onChange={(e) => setAsk(e.target.value)} maxLength={500} placeholder={a.askPh}
                className="min-w-0 flex-1 border border-border bg-transparent px-4 py-3 text-sm text-foreground focus:border-foreground focus:outline-none" />
              <button type="submit" disabled={busy || !ask.trim()} className="btn-solid">{busy ? a.asking : a.ask}</button>
            </form>
          )}
          {note && <p className="mt-3 text-xs text-muted-foreground">{note}</p>}
        </div>

        <div className="mt-16 space-y-16">
          {SECTIONS.map((sec) => {
            const items = tasks.filter((k) => k.section === sec);
            if (!items.length && sec === "other") return null;
            return (
              <div key={sec}>
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <p className="font-serif text-2xl text-foreground">{a.sections[sec]}</p>
                  <button type="button" onClick={() => add(sec)} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                    <Plus size={13} /> {a.add}
                  </button>
                </div>
                {items.map((k) => {
                  const od = isOverdue(k);
                  return (
                    <div key={k.id} className={cn("flex flex-wrap items-center gap-3 border-b border-border py-3", od && "border-l-2 border-l-foreground pl-3")}>
                      <input type="checkbox" checked={k.done} onChange={(e) => patch(k.id, { done: e.target.checked })} className="h-4 w-4 accent-foreground" aria-label={k.title} />
                      <input
                        defaultValue={k.title}
                        onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== k.title) void patch(k.id, { title: v.slice(0, 200) }); }}
                        className={cn("min-w-0 flex-1 bg-transparent text-sm focus:outline-none", k.done ? "text-muted-foreground line-through" : "text-foreground")}
                      />
                      {od && <span className="border border-foreground px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-foreground">{a.overdue}</span>}
                      <input type="date" value={k.due_date ?? ""} onChange={(e) => patch(k.id, { due_date: e.target.value || null })}
                        className="border border-border bg-transparent px-2 py-1 text-xs text-muted-foreground [color-scheme:dark] focus:border-foreground focus:outline-none" />
                      {k.due_date && (
                        <DropdownMenu>
                          <DropdownMenuTrigger className="p-1 text-muted-foreground hover:text-foreground" aria-label={a.cal}><CalendarPlus size={15} /></DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-none border-border bg-background">
                            <DropdownMenuItem asChild><a href={googleLink(k)} target="_blank" rel="noopener noreferrer">{a.google}</a></DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => downloadIcs([k], "lookahome-task.ics")}>{a.ics}</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                      <button type="button" onClick={() => remove(k.id)} aria-label={a.del} className="p-1 text-muted-foreground hover:text-foreground"><Trash2 size={14} /></button>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
