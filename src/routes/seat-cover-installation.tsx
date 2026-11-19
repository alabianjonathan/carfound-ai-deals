import { breadcrumbLd, jsonLd } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { installationsQuery, installationProductsQuery } from "@/lib/installations-query";
import { InstallationServicePage } from "@/components/site/InstallationServicePage";
import { serviceBySlug } from "@/lib/installation-services";
import { installationHero } from "@/lib/installation-presentation";
import { matchesService } from "@/lib/installation-services";

const service = serviceBySlug("seat-cover-installation");
const url = "https://caraccessories.ng/seat-cover-installation";
export const Route = createFileRoute("/seat-cover-installation")({
  loader: async ({ context }) => {
    const [rows] = await Promise.all([context.queryClient.ensureQueryData(installationsQuery), context.queryClient.ensureQueryData(installationProductsQuery("seat-covers"))]);
    return { hero: installationHero(rows.filter(r => matchesService(service, r.category)))?.cover_image };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: service.title }, { name: "description", content: service.description },
      { property: "og:title", content: service.title }, { property: "og:description", content: service.description },
      { property: "og:type", content: "website" }, { property: "og:url", content: url }, { name: "twitter:card", content: "summary_large_image" },
      ...(loaderData?.hero?.startsWith("https://") ? [{ property: "og:image", content: loaderData.hero }, { name: "twitter:image", content: loaderData.hero }] : []),
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Installations", path: "/installations" }, { name: service.h1, path: `/${service.slug}` }])), { type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: service.faqs.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }],
  }),
  component: () => <InstallationServicePage service={service} />,
});
