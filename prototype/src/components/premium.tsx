import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion } from "framer-motion";
import { useState, type ReactNode } from "react";
import { Check, Heart, Lock } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useI18n } from "@/i18n/LanguageProvider";
import { appT } from "@/i18n/app";
import { actions, useStore } from "@/lib/store";
import { accountT } from "@/i18n/account";
import { redeemDemoCode, switchToFree, track } from "@/lib/entitlements.functions";
import { reloadListings } from "@/lib/listings-source";
import { cn } from "@/lib/utils";

export function useApp() {
  const { lang } = useI18n();
  return appT[lang];
}

export function PremiumBadge({ className }: { className?: string }) {
  const t = useApp();
  return (
    <span
      className={cn(
        "inline-flex items-center border border-foreground/60 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-foreground",
        className,
      )}
    >
      {t.premium.badge}
    </span>
  );
}

export function HeartButton({ id, className, withLabel }: { id: string; className?: string; withLabel?: boolean }) {
  const t = useApp();
  const on = useStore((s) => s.favs.includes(id));
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? t.fav.saved : t.fav.save}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        actions.toggleFav(id);
      }}
      className={cn(
        "inline-flex items-center gap-2 border border-foreground/60 bg-background/70 p-2 text-foreground backdrop-blur transition-colors hover:bg-background focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
        className,
      )}
    >
      <motion.span key={String(on)} initial={{ scale: 0.6 }} animate={{ scale: [0.6, 1.25, 1] }} transition={{ duration: 0.45 }}>
        <Heart size={16} className={cn("transition-all duration-300", on ? "fill-foreground" : "fill-transparent")} />
      </motion.span>
      {withLabel && <span className="text-[11px] uppercase tracking-[0.16em]">{on ? t.fav.saved : t.fav.save}</span>}
    </button>
  );
}

/** Blurred teaser for a Premium-only feature. */
export function LockedPanel({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  const t = useApp();
  const premium = useStore((s) => s.plan === "premium");
  return (
    <div className="relative overflow-hidden border border-border">
      <div className="p-6 md:p-8">
        <div className="flex items-center gap-3">
          <p className="font-serif text-2xl text-foreground">{title}</p>
          <PremiumBadge />
        </div>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">{text}</p>
      </div>
      {children && <div className="pointer-events-none select-none px-6 pb-6 blur-[3px] md:px-8" aria-hidden>{children}</div>}
      <div className="absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-background via-background/90 to-transparent pb-8 pt-24">
        {premium ? (
          <p className="label">{t.premium.soonAssistant}</p>
        ) : (
          <Link to="/pricing" className="btn-solid gap-2">
            <Lock size={13} /> {t.premium.unlock}
          </Link>
        )}
      </div>
    </div>
  );
}

export function ChatExample() {
  const t = useApp();
  return (
    <div className="space-y-3">
      {t.premium.example.map((m, i) => (
        <p
          key={i}
          className={cn(
            "max-w-[80%] px-4 py-3 text-sm",
            m.me ? "ml-auto bg-foreground text-background" : "border border-border text-foreground",
          )}
        >
          {m.t}
        </p>
      ))}
    </div>
  );
}

/** View-cap modal shown on the detail page. */
export function ViewCapModal({ open }: { open: boolean }) {
  const t = useApp();
  const nav = useNavigate();
  return (
    <Dialog open={open} onOpenChange={(o) => !o && nav({ to: "/search" })}>
      <DialogContent className="max-w-md rounded-none border-border bg-background p-10">
        <DialogTitle className="font-serif text-3xl font-semibold leading-tight text-foreground">{t.views.capTitle}</DialogTitle>
        <DialogDescription className="text-sm leading-relaxed text-muted-foreground">{t.views.capText}</DialogDescription>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link to="/pricing" className="btn-solid">{t.views.seePremium}</Link>
          <Link to="/search" className="btn-outline">{t.views.backHomes}</Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Global modals: favourites limit + simulated checkout. Mounted once in the root. */
export function PremiumModals() {
  const t = useApp();
  const limit = useStore((s) => s.limit);
  const open = useStore((s) => s.upgradeOpen);
  const [done, setDone] = useState(false);
  const [notified, setNotified] = useState(false);
  const close = () => {
    actions.closeUpgrade();
    setTimeout(() => {
      setDone(false);
      setNotified(false);
    }, 300);
  };
  return (
    <>
      <Dialog open={limit === "favs"} onOpenChange={(o) => !o && actions.closeLimit()}>
        <DialogContent className="max-w-md rounded-none border-border bg-background p-10">
          <DialogTitle className="font-serif text-3xl font-semibold leading-tight text-foreground">{t.views.favTitle}</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground">{t.views.favText}</DialogDescription>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button onClick={actions.openUpgrade} className="btn-solid">{t.views.seePremium}</button>
            <button onClick={actions.closeLimit} className="btn-outline">{t.views.favBack}</button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={open} onOpenChange={(o) => !o && close()}>
        <DialogContent className="max-w-md rounded-none border-border bg-background p-0">
          <AnimatePresence mode="wait" initial={false}>
            {!done ? (
              <motion.div key="c" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-10">
                <p className="label">{t.premium.checkoutLabel}</p>
                <DialogTitle className="mt-4 font-serif text-3xl font-semibold text-foreground">{t.premium.checkoutTitle}</DialogTitle>
                <p className="mt-4 font-serif text-5xl text-foreground">
                  {t.plans.premiumPrice}
                  <span className="font-sans text-sm text-muted-foreground">{t.premium.perMonth}</span>
                </p>
                <DialogDescription className="mt-1 text-xs text-muted-foreground">{t.premium.cancel}</DialogDescription>
                <ul className="mt-6 space-y-3 border-t border-border pt-6">
                  {t.plans.premiumF.map((f, i) => (
                    <li key={i} className="flex gap-3 text-sm text-foreground">
                      <Check size={14} className="mt-1 shrink-0" />
                      <span>
                        {f}
                        {i >= 2 && <span className="ml-2 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{t.plans.soon}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-col gap-3">
                  <button
                    className="btn-solid w-full"
                    onClick={() => {
                      // Fake door: payments aren't open, so this only records interest.
                      void track({ data: { name: "premium_cta_click", props: { where: "checkout" } } }).catch(() => {});
                      setDone(true);
                    }}
                  >
                    {t.premium.pay}
                  </button>
                  <button className="link-underline self-center text-xs text-muted-foreground" onClick={close}>
                    {t.premium.notNow}
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div key="d" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="p-10">
                <DialogTitle className="font-serif text-3xl font-semibold text-foreground">{t.premium.doneTitle}</DialogTitle>
                <DialogDescription className="mt-4 text-sm leading-relaxed text-muted-foreground">{t.premium.doneText}</DialogDescription>
                {notified ? (
                  <p className="mt-8 text-sm text-foreground">{t.premium.notified}</p>
                ) : (
                  <button
                    className="btn-solid mt-8 w-full"
                    onClick={() => {
                      void track({ data: { name: "premium_notify_me" } }).catch(() => {});
                      setNotified(true);
                    }}
                  >
                    {t.premium.notify}
                  </button>
                )}
                <button className="link-underline mt-4 block w-full text-center text-xs text-muted-foreground" onClick={close}>
                  {t.premium.doneBtn}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Back to Free — done on the server, since the plan can't be changed from the browser. */
export function SwitchToFreeButton({ className }: { className?: string }) {
  const t = useApp();
  const fn = useServerFn(switchToFree);
  const [busy, setBusy] = useState(false);
  return (
    <button
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          await fn();
          actions.applyPlan("free");
          reloadListings();
        } catch (e) {
          console.error("[LookaHome] switchToFree", e);
        } finally {
          setBusy(false);
        }
      }}
      className={cn("link-underline text-xs text-muted-foreground hover:text-foreground disabled:opacity-50", className)}
    >
      {t.premium.switchFree}
    </button>
  );
}

export function DemoCodeForm() {
  const { lang } = useI18n();
  const a = accountT[lang].profile;
  const fn = useServerFn(redeemDemoCode);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="mt-10 max-w-sm"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!code.trim()) return;
        setBusy(true);
        setMsg(null);
        try {
          const r = await fn({ data: { code } });
          if (r.ok) {
            setMsg(a.demoOk);
            actions.applyPlan("premium", "demo");
            reloadListings();
          } else setMsg(r.error === "locked" ? a.demoLocked : r.error === "wrong" ? a.demoWrong : a.demoUnavailable);
        } catch {
          setMsg(a.demoUnavailable);
        } finally {
          setBusy(false);
        }
      }}
    >
      <p className="label !text-[10px]">{a.demoTitle}</p>
      <div className="mt-3 flex gap-2">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={a.demoPlaceholder}
          autoComplete="off"
          maxLength={100}
          className="min-w-0 flex-1 border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-foreground focus:outline-none"
        />
        <button disabled={busy} className="btn-outline !px-4 !py-2">{a.demoApply}</button>
      </div>
      {msg && <p className="mt-2 text-xs text-muted-foreground">{msg}</p>}
    </form>
  );
}
