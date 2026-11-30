import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/ComingSoon";
import { useI18n } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How it works — LookaHome" },
      {
        name: "description",
        content:
          "How LookaHome matches international students with real, available Madrid homes near both IE University campuses.",
      },
      { property: "og:title", content: "How it works — LookaHome" },
      {
        property: "og:description",
        content: "How LookaHome matches students with real, available Madrid homes near both IE campuses.",
      },
    ],
  }),
  component: HowPage,
});

function HowPage() {
  const { t } = useI18n();
  return <ComingSoon title={t.soon.how.title} text={t.soon.how.text} />;
}
