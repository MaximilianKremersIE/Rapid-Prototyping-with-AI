import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Reveal } from "@/components/Reveal";
import { useI18n } from "@/i18n/LanguageProvider";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1567767292278-a4f21aa2d36e?auto=format&fit=crop&w=2400&q=80";
const STEP_IMAGES = [
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1400&q=80",
];
const CAMPUS_IMAGES = [
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1400&q=80",
];
const AREA_IMAGES = [
  "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1543783207-ec64e4d95325?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1512753360435-329c4535a9a7?auto=format&fit=crop&w=1200&q=80",
];
const FINAL_IMAGE =
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=2400&q=80";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LookaHome — Arrive already home in Madrid" },
      {
        name: "description",
        content:
          "Real, available Madrid homes matched to your budget, your campus and your life. Housing search for international students at IE University.",
      },
      { property: "og:title", content: "LookaHome — Arrive already home in Madrid" },
      {
        property: "og:description",
        content:
          "Real, available Madrid homes matched to your budget, your campus and your life — for IE University students.",
      },
      { property: "og:image", content: HERO_IMAGE },
      { name: "twitter:image", content: HERO_IMAGE },
    ],
  }),
  component: Index,
});

function Hero() {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);

  return (
    <section ref={ref} className="relative flex h-[100svh] min-h-[640px] items-end overflow-hidden">
      <motion.div className="absolute inset-0" style={{ y: reduce ? 0 : y }}>
        <img
          src={HERO_IMAGE}
          alt="Elegant Madrid apartment interior with natural light"
          className={`h-[115%] w-full object-cover ${reduce ? "" : "animate-slow-zoom"}`}
        />
      </motion.div>
      <div className="hero-overlay absolute inset-0" />

      <div className="relative mx-auto w-full max-w-[1400px] px-6 pb-24 md:px-10 md:pb-32">
        <motion.p
          className="label"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          {t.hero.label}
        </motion.p>
        <motion.h1
          className="mt-6 max-w-4xl font-serif text-[3.25rem] font-semibold leading-[1.02] tracking-tight text-foreground md:text-8xl"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          {t.hero.title}
        </motion.h1>
        <motion.p
          className="mt-8 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
        >
          {t.hero.sub}
        </motion.p>
        <motion.div
          className="mt-12 flex flex-wrap items-center gap-8"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <Link to="/start" className="btn-solid">
            {t.hero.primary}
          </Link>
          <Link
            to="/how-it-works"
            className="link-underline text-sm font-medium tracking-[0.08em] text-foreground uppercase"
          >
            {t.hero.secondary}
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

function Problem() {
  const { t } = useI18n();
  return (
    <section className="border-t border-border px-6 py-28 md:px-10 md:py-40">
      <div className="mx-auto max-w-[1400px]">
        <Reveal>
          <p className="label">{t.problem.label}</p>
        </Reveal>
        <div className="mt-16 grid gap-14 md:grid-cols-3 md:gap-10">
          {t.problem.items.map((item, i) => (
            <Reveal key={item.stat} delay={i * 0.12}>
              <div className="border-t border-border pt-8">
                <p className="font-serif text-5xl font-semibold tracking-tight text-foreground md:text-6xl">
                  {item.stat}
                </p>
                <p className="mt-6 max-w-sm text-base leading-relaxed text-muted-foreground">{item.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.2}>
          <p className="mt-16 text-xs tracking-wide text-muted-foreground">{t.problem.caption}</p>
        </Reveal>
      </div>
    </section>
  );
}

function HowItWorks() {
  const { t } = useI18n();
  return (
    <section className="border-t border-border px-6 py-28 md:px-10 md:py-40">
      <div className="mx-auto max-w-[1400px]">
        <Reveal>
          <p className="label">{t.how.label}</p>
          <h2 className="mt-6 max-w-2xl font-serif text-4xl font-semibold leading-tight tracking-tight text-foreground md:text-6xl">
            {t.how.title}
          </h2>
        </Reveal>

        <div className="mt-20 flex flex-col gap-24">
          {t.how.steps.map((step, i) => (
            <Reveal key={step.n}>
              <div
                className={`grid items-center gap-10 md:grid-cols-2 md:gap-20 ${
                  i % 2 === 1 ? "md:[&>*:first-child]:order-2" : ""
                }`}
              >
                <div>
                  <p className="font-serif text-6xl font-semibold text-muted-foreground/50">{step.n}</p>
                  <h3 className="mt-6 font-serif text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                    {step.title}
                  </h3>
                  <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground">{step.text}</p>
                </div>
                <div className="overflow-hidden">
                  <img
                    src={STEP_IMAGES[i]}
                    alt=""
                    className="aspect-[4/3] w-full object-cover transition-transform duration-[900ms] ease-out hover:scale-105"
                    loading="lazy"
                  />
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Campuses() {
  const { t } = useI18n();
  const cards = [t.campuses.one, t.campuses.two];
  return (
    <section className="border-t border-border px-6 py-28 md:px-10 md:py-40">
      <div className="mx-auto max-w-[1400px]">
        <Reveal>
          <p className="label">{t.campuses.label}</p>
          <h2 className="mt-6 max-w-2xl font-serif text-4xl font-semibold leading-tight tracking-tight text-foreground md:text-6xl">
            {t.campuses.title}
          </h2>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-muted-foreground">{t.campuses.text}</p>
        </Reveal>

        <div className="mt-16 grid gap-8 md:grid-cols-2">
          {cards.map((c, i) => (
            <Reveal key={c.name} delay={i * 0.12}>
              <div className="group relative aspect-[16/10] overflow-hidden border border-border">
                <img
                  src={CAMPUS_IMAGES[i]}
                  alt=""
                  className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <div className="card-overlay absolute inset-0" />
                <div className="absolute bottom-0 left-0 p-8">
                  <h3 className="font-serif text-3xl font-semibold text-foreground">{c.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{c.addr}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Areas() {
  const { t } = useI18n();
  return (
    <section className="border-t border-border px-6 py-28 md:px-10 md:py-40">
      <div className="mx-auto max-w-[1400px]">
        <Reveal>
          <p className="label">{t.areas.label}</p>
          <h2 className="mt-6 max-w-2xl font-serif text-4xl font-semibold leading-tight tracking-tight text-foreground md:text-6xl">
            {t.areas.title}
          </h2>
        </Reveal>
        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {t.areas.items.map((a, i) => (
            <Reveal key={a.title} delay={i * 0.1}>
              <div className="group">
                <div className="aspect-[3/4] overflow-hidden">
                  <img
                    src={AREA_IMAGES[i]}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-110"
                    loading="lazy"
                  />
                </div>
                <h3 className="mt-6 font-serif text-2xl font-semibold text-foreground">{a.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a.text}</p>
                <p className="label mt-4">{a.areas}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Trust() {
  const { t } = useI18n();
  return (
    <section className="border-t border-border px-6 py-28 md:px-10 md:py-40">
      <div className="mx-auto grid max-w-[1400px] gap-12 md:grid-cols-[1fr_2fr]">
        <Reveal>
          <p className="label">{t.trust.label}</p>
        </Reveal>
        <div className="flex flex-col">
          {t.trust.lines.map((line, i) => (
            <Reveal key={line} delay={i * 0.12}>
              <p className="border-b border-border py-8 font-serif text-2xl font-semibold leading-snug text-foreground md:text-4xl">
                {line}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <section ref={ref} className="relative flex min-h-[80vh] items-center overflow-hidden">
      <motion.div className="absolute inset-0" style={{ y: reduce ? 0 : y }}>
        <img
          src={FINAL_IMAGE}
          alt="Madrid apartment living room at golden hour"
          className="h-[118%] w-full object-cover"
          loading="lazy"
        />
      </motion.div>
      <div className="hero-overlay absolute inset-0" />
      <div className="relative mx-auto w-full max-w-[1400px] px-6 py-32 md:px-10">
        <Reveal>
          <h2 className="max-w-3xl font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-foreground md:text-7xl">
            {t.final.title}
          </h2>
          <Link to="/start" className="btn-solid mt-12">
            {t.final.cta}
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

function Index() {
  return (
    <>
      <Hero />
      <Problem />
      <HowItWorks />
      <Campuses />
      <Areas />
      <Trust />
      <FinalCta />
    </>
  );
}
