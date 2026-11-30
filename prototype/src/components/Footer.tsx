import { Link } from "@tanstack/react-router";
import { useI18n } from "@/i18n/LanguageProvider";
import { SwitchToFreeButton } from "@/components/premium";
import { useAcc } from "@/components/account";
import { useStore } from "@/lib/store";
import { APP_VERSION } from "@/lib/version";

export function Footer() {
  const { t } = useI18n();
  const acc = useAcc();
  const premium = useStore((s) => s.plan === "premium");
  return (
    <footer className="border-t border-border px-6 py-16 md:px-10">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <p className="font-serif text-2xl font-semibold text-foreground">LookaHome</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t.footer.tagline}</p>
          </div>
          <nav className="flex flex-col gap-3 text-sm">
            <Link to="/how-it-works" className="text-muted-foreground transition-colors hover:text-foreground">
              {t.nav.how}
            </Link>
            <Link to="/search" className="text-muted-foreground transition-colors hover:text-foreground">
              {t.nav.search}
            </Link>
            <Link to="/pricing" className="text-muted-foreground transition-colors hover:text-foreground">
              {t.nav.pricing}
            </Link>
            <Link to="/privacy" className="text-muted-foreground transition-colors hover:text-foreground">
              {acc.privacy.title}
            </Link>
          </nav>
        </div>
        <div className="mt-14 flex flex-col gap-2 border-t border-border pt-8 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>{t.footer.note}</p>
          <p className="flex items-center gap-4">
            {premium && (
<SwitchToFreeButton />
            )}
            <span>{t.footer.rights}</span>
            <span data-testid="app-version">v{APP_VERSION}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
