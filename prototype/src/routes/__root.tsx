import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
// Self-hosted fonts (no request to Google Fonts).
import playfair500 from "@fontsource/playfair-display/500.css?url";
import playfair600 from "@fontsource/playfair-display/600.css?url";
import playfair700 from "@fontsource/playfair-display/700.css?url";
import manrope400 from "@fontsource/manrope/400.css?url";
import manrope500 from "@fontsource/manrope/500.css?url";
import manrope600 from "@fontsource/manrope/600.css?url";
import manrope700 from "@fontsource/manrope/700.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { LanguageProvider, useI18n } from "../i18n/LanguageProvider";
import { accountT } from "../i18n/account";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { PremiumModals } from "../components/premium";
import { startAuth } from "../lib/store";

/** Language for pages that may render outside the LanguageProvider (root error boundary). */
function useBoundaryDict() {
  const ctx = useI18n();
  const [lang, setLang] = useState<"en" | "es">(ctx.lang);
  useEffect(() => {
    try {
      const v = window.localStorage.getItem("lookahome-lang");
      if (v === "en" || v === "es") setLang(v);
    } catch {
      /* ignore */
    }
  }, [ctx.lang]);
  return accountT[lang];
}

function NotFoundComponent() {
  const a = useBoundaryDict();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-serif text-7xl font-semibold text-foreground">404</h1>
        <h2 className="mt-4 font-serif text-xl font-semibold text-foreground">{a.notFoundTitle}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{a.notFoundText}</p>
        <div className="mt-8">
          <Link to="/" className="btn-outline">
            {a.goHome}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const a = useBoundaryDict();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-serif text-2xl font-semibold tracking-tight text-foreground">{a.errorTitle}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{a.errorText}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="btn-solid"
          >
            {a.tryAgain}
          </button>
          <a href="/" className="btn-outline">
            {a.goHome}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "LookaHome" },
      {
        name: "description",
        content:
          "Real, available Madrid homes matched to your budget, your campus and your life — for international students at IE University.",
      },
      { name: "author", content: "LookaHome" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      ...[playfair500, playfair600, playfair700, manrope400, manrope500, manrope600, manrope700].map((href) => ({ rel: "stylesheet", href })),
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function PageTransition({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const reduce = useReducedMotion();

  return (
    // No exit animation to wait for: the next page renders immediately and fades in.
    <motion.main
      key={pathname}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0.2 : 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.main>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  useEffect(() => startAuth(), []);

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <div className="flex min-h-screen flex-col bg-background">
          <Header />
          <div className="flex-1">
            <PageTransition>
              {/* Required: nested routes render here. */}
              <Outlet />
            </PageTransition>
          </div>
          <Footer />
          <PremiumModals />
        </div>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
