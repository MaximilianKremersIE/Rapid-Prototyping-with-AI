import { createFileRoute } from "@tanstack/react-router";
import { Reveal } from "@/components/Reveal";
import { useAcc } from "@/components/account";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy notice — LookaHome" },
      { name: "description", content: "What LookaHome stores about you, why, who can see it, and how to download or delete it." },
      { property: "og:title", content: "Privacy notice — LookaHome" },
      { property: "og:description", content: "Short, honest and bilingual: what we store, why, and your rights." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Privacy,
});

function Privacy() {
  const a = useAcc();
  return (
    <section className="px-6 pb-28 pt-32 md:px-10 md:pt-40">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-serif text-4xl font-semibold tracking-tight text-foreground md:text-6xl">{a.privacy.title}</h1>
        <p className="mt-4 text-xs uppercase tracking-[0.16em] text-muted-foreground">{a.privacy.version}</p>
        <p className="mt-6 border border-border px-5 py-4 text-xs text-muted-foreground">{a.privacy.draft}</p>
        <div className="mt-14 divide-y divide-border border-y border-border">
          {a.privacy.sections.map((s, i) => (
            <Reveal key={s.h} delay={i * 0.04}>
              <div className="grid gap-3 py-8 md:grid-cols-[200px_1fr] md:gap-10">
                <p className="label">{s.h}</p>
                <p className="text-sm leading-relaxed text-foreground">{s.p}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
