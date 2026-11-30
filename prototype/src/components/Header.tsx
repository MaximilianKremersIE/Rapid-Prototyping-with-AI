import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { useAcc } from "@/components/account";
import { useEffect, useState } from "react";
import { Heart, Menu, X } from "lucide-react";
import { PremiumBadge } from "@/components/premium";
import { useStore } from "@/lib/store";
import { useI18n } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";

export function Header() {
  const { t, lang, setLang } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const overHero = pathname === "/";
  const favN = useStore((s) => s.favs.length);
  const premium = useStore((s) => s.plan === "premium");
  const user = useStore((s) => s.user);
  const firstName = useStore((s) => s.profile?.first_name || s.user?.email?.split("@")[0] || "");
  const a = useAcc();
  const nav = useNavigate();
  const qc = useQueryClient();
  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    nav({ to: "/", replace: true });
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const solid = scrolled || !overHero || open;

  const links = [
    { to: "/how-it-works", label: t.nav.how },
    { to: "/search", label: t.nav.search },
    { to: "/pricing", label: t.nav.pricing },
  ] as const;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-out",
        solid ? "border-b border-border bg-background/80 backdrop-blur-xl" : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-20 max-w-[1400px] items-center justify-between px-6 md:px-10">
        <Link to="/" className="flex items-center gap-3 font-serif text-2xl font-semibold tracking-tight text-foreground">
          LookaHome
          {premium && <PremiumBadge />}
        </Link>

        <nav className="hidden items-center gap-10 md:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="link-underline text-sm font-medium text-muted-foreground transition-colors duration-300 hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4 md:gap-6">
          <div className="flex items-center gap-2 text-xs tracking-[0.18em]">
            <button
              onClick={() => setLang("en")}
              className={cn(
                "transition-colors duration-300",
                lang === "en" ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              EN
            </button>
            <span className="text-border">|</span>
            <button
              onClick={() => setLang("es")}
              className={cn(
                "transition-colors duration-300",
                lang === "es" ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              ES
            </button>
          </div>

          <Link to="/favourites" aria-label="Favourites" className="relative text-foreground">
            <Heart size={18} className={favN ? "fill-foreground" : ""} />
            {favN > 0 && (
              <span className="absolute -right-2.5 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-[9px] font-semibold text-background">
                {favN}
              </span>
            )}
          </Link>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="hidden items-center gap-2 border border-foreground/60 px-4 py-2 text-sm text-foreground transition-colors hover:bg-foreground hover:text-background md:inline-flex">
                {firstName} <ChevronDown size={14} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-44 rounded-none border-border bg-background">
                <DropdownMenuItem asChild><Link to="/plan">{a.menu.plan}</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link to="/favourites">{a.menu.favourites}</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link to="/profile">{a.menu.profile}</Link></DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={signOut}>{a.menu.signout}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Link
                to="/signin"
                className="link-underline hidden text-sm font-medium text-muted-foreground transition-colors duration-300 hover:text-foreground md:inline"
              >
                {a.menu.signin}
              </Link>
              <Link to="/start" className="btn-outline hidden md:inline-flex">
                {t.nav.cta}
              </Link>
            </>
          )}

          <button
            className="text-foreground md:hidden"
            aria-label={t.nav.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-background px-6 py-8 md:hidden">
          <nav className="flex flex-col gap-6">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="font-serif text-2xl text-foreground">
                {l.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link to="/plan" className="font-serif text-2xl text-foreground">{a.menu.plan}</Link>
                <Link to="/favourites" className="font-serif text-2xl text-foreground">{a.menu.favourites}</Link>
                <Link to="/profile" className="font-serif text-2xl text-foreground">{a.menu.profile}</Link>
                <button onClick={signOut} className="btn-outline mt-2 self-start">{a.menu.signout}</button>
              </>
            ) : (
              <>
                <Link to="/start" className="btn-outline mt-2 self-start">
                  {t.nav.cta}
                </Link>
                <Link to="/signin" className="text-sm text-muted-foreground">{a.menu.signin}</Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
