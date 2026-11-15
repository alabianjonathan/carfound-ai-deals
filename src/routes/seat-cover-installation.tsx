import { createFileRoute } from "@tanstack/react-router";
import { installationsQuery } from "@/lib/installations-query";
import { InstallationServicePage } from "@/components/site/InstallationServicePage";
import { serviceBySlug } from "@/lib/installation-services";

const service = serviceBySlug("seat-cover-installation");
const url = "https://caraccessories.ng/seat-cover-installation";
export const Route = createFileRoute("/seat-cover-installation")({
  loader: ({ context }) => context.queryClient.ensureQueryData(installationsQuery),
  head: () => ({
    meta: [
      { title: service.title }, { name: "description", content: service.description },
      { property: "og:title", content: service.title }, { property: "og:description", content: service.description },
      { property: "og:type", content: "website" }, { property: "og:url", content: url }, { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: service.faqs.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }],
  }),
  component: () => <InstallationServicePage service={service} />,
});
