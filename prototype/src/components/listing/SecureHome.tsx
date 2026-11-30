import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { secureHome } from "@/lib/arrival.functions";
import { arrivalT } from "@/i18n/arrival";
import { useI18n } from "@/i18n/LanguageProvider";
import { actions, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function SecureHome({ listingId, className }: { listingId: string; className?: string }) {
  const { lang } = useI18n();
  const a = arrivalT[lang];
  const nav = useNavigate();
  const ticks = useStore((s) => s.profile?.plan_ticks ?? {});
  const fn = useServerFn(secureHome);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function go() {
    setBusy(true);
    try {
      const r = await fn({ data: { listingId } });
      if (!r.ok) throw new Error(r.error ?? "failed");
      // Securing a home completes the search milestones of the arrival plan.
      await actions.updateProfile({ plan_ticks: { ...ticks, compare: true, shortlist: true, viewings: true, sign: true } });
      toast(a.securedOk);
      setOpen(false);
      nav({ to: "/arrival" });
    } catch (e) {
      console.error("[secure]", e);
      toast(lang === "es" ? "No se ha podido crear el proyecto." : "Could not start the project.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn("btn-outline inline-flex items-center gap-2", className)}>
        <KeyRound size={14} /> {a.secure}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md rounded-none border-border bg-background p-10">
          <DialogTitle className="font-serif text-3xl font-semibold leading-tight text-foreground">{a.confirmTitle}</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground">{a.confirmText}</DialogDescription>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button type="button" className="btn-solid" disabled={busy} onClick={go}>{a.confirm}</button>
            <button type="button" className="btn-outline" onClick={() => setOpen(false)}>{a.cancel}</button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
