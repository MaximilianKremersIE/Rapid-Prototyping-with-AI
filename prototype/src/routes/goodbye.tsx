import { createFileRoute, Link } from "@tanstack/react-router";
import { useAcc } from "@/components/account";

export const Route = createFileRoute("/goodbye")({
  head: () => ({
    meta: [
      { title: "Account deleted — LookaHome" },
      { name: "description", content: "Your LookaHome account and data have been deleted." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Account deleted — LookaHome" },
      { property: "og:description", content: "Your LookaHome account and data have been deleted." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Goodbye,
});

function Goodbye() {
  const a = useAcc();
  return (
    <section className="flex min-h-[80vh] items-center px-6 pt-32 md:px-10">
      <div className="mx-auto max-w-xl text-center">
        <h1 className="font-serif text-4xl font-semibold text-foreground md:text-5xl">{a.profile.goodbyeTitle}</h1>
        <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{a.profile.goodbyeText}</p>
        <Link to="/" className="btn-outline mt-10">{a.profile.home}</Link>
      </div>
    </section>
  );
}
