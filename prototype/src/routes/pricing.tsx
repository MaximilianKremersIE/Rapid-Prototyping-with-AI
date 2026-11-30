import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Reveal } from "@/components/Reveal";
import { useApp } from "@/components/premium";
import { actions, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — LookaHome" },
      { name: "description", content: "Start free with LookaHome. Premium (€14/month) adds unlimited home views, favourites and an AI home assistant." },
      { property: "og:title", content: "Pricing — LookaHome" },
      { property: "og:description", content: "Start free. Upgrade to Premium when you're ready to decide on your Madrid home." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PricingPage,
});

function PricingPage() {
  const t = useApp();
  const p = t.plans;
  const premium = useStore((s) => s.plan === "premium");

  return (
    <section className="px-6 pb-28 pt-32 md:px-10 md:pt-40">
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <h1 className="text-center font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-foreground md:text-7xl">{p.title}</h1>
          <p className="mt-6 text-center text-sm text-muted-foreground md:text-base">{p.sub}</p>
        </Reveal>

        <div className="mt-20 grid gap-6 md:grid-cols-2">
          {(["free", "premium"] as const).map((k, idx) => {
            const inv = k === "premium";
            const feats = inv ? p.premiumF : p.freeF;
            const current = inv === premium;
            return (
              <Reveal key={k} delay={idx * 0.1}>
                <div className={cn("flex h-full flex-col border p-10", inv ? "border-foreground bg-foreground text-background" : "border-border text-foreground")}>
                  <p className={cn("text-xs uppercase tracking-[0.22em]", inv ? "text-background/60" : "text-muted-foreground")}>{inv ? p.premium : p.free}</p>
                  <p className="mt-6 font-serif text-6xl">
                    {inv ? p.premiumPrice : p.freePrice}
                    {inv && <span className="font-sans text-sm opacity-60">{t.premium.perMonth}</span>}
                  </p>
                  <p className={cn("mt-3 text-sm", inv ? "text-background/70" : "text-muted-foreground")}>{inv ? p.premiumTag : p.freeTag}</p>
                  <ul className={cn("mt-8 flex-1 space-y-4 border-t pt-8", inv ? "border-background/20" : "border-border")}>
                    {feats.map((f, i) => (
                      <li key={i} className="flex gap-3 text-sm leading-relaxed">
                        <Check size={15} className="mt-1 shrink-0" />
                        <span>
                          {f}
                          {false && (
                            <span className="ml-2 border border-background/40 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.18em]">{p.soon}</span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-10">
                    {current ? (
                      <p className={cn("text-xs uppercase tracking-[0.2em]", inv ? "text-background/60" : "text-muted-foreground")}>{p.current}</p>
                    ) : inv ? (
                      <button onClick={actions.openUpgrade} className="inline-flex items-center justify-center bg-background px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-foreground transition-opacity hover:opacity-85">
                        {p.tryPremium}
                      </button>
                    ) : (
                      <Link to="/start" className="btn-outline">{p.startFree}</Link>
                    )}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal>
          <p className="label mt-28">{p.compare}</p>
          <table className="mt-8 w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-[0.18em] text-muted-foreground">
                <th className="py-4 font-medium" />
                <th className="py-4 text-center font-medium">{p.free}</th>
                <th className="py-4 text-center font-medium text-foreground">{p.premium}</th>
              </tr>
            </thead>
            <tbody>
              {p.rows.map((r) => (
                <tr key={r.k} className="border-b border-border">
                  <td className="py-4 text-foreground">{r.k}</td>
                  <td className="py-4 text-center text-muted-foreground">{r.f}</td>
                  <td className="py-4 text-center text-foreground">{r.p}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>

        <Reveal>
          <p className="label mt-28">{p.faq}</p>
          <Accordion type="single" collapsible className="mt-6">
            {p.faqs.map((f, i) => (
              <AccordionItem key={i} value={String(i)} className="border-border">
                <AccordionTrigger className="py-6 text-left font-serif text-xl text-foreground hover:no-underline">{f.q}</AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <p className="mt-16 text-center text-xs text-muted-foreground">{p.footnote}</p>
        </Reveal>
      </div>
    </section>
  );
}
