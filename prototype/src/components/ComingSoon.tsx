import { Link } from "@tanstack/react-router";
import { useI18n } from "@/i18n/LanguageProvider";
import { Reveal } from "./Reveal";

export function ComingSoon({ title, text }: { title: string; text: string }) {
  const { t } = useI18n();
  return (
    <section className="flex min-h-[80vh] items-center px-6 pt-40 pb-28 md:px-10">
      <div className="mx-auto w-full max-w-[1400px]">
        <Reveal>
          <p className="label">{t.soon.label}</p>
          <h1 className="mt-8 max-w-3xl font-serif text-5xl font-semibold leading-[1.05] tracking-tight text-foreground md:text-7xl">
            {title}
          </h1>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-muted-foreground">{text}</p>
          <Link to="/" className="btn-outline mt-12 inline-flex">
            {t.soon.back}
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
