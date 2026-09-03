import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getBlogIndex } from "@/lib/blog.functions";
import { breadcrumbLd, jsonLd, pageMeta, SITE_NAME, SITE_URL } from "@/lib/seo";
import { SectionHeading } from "@/components/site/Shared";

const q = queryOptions({ queryKey: ["blog-index"], queryFn: () => getBlogIndex(), staleTime: 60_000 });

const TITLE = "Car Accessories Blog — Tips for Nigerian Drivers | CarAccessories.ng";
const DESC = "Guides on FRSC must-have accessories, seat covers, car mats, dash cams and more — practical advice for car owners in Nigeria.";

export const Route = createFileRoute("/blog/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(q),
  head: () => ({
    ...pageMeta({ title: TITLE, description: DESC, path: "/blog" }),
    scripts: [jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }])), jsonLd({ "@context": "https://schema.org", "@type": "Blog", name: `${SITE_NAME} Blog`, url: `${SITE_URL}/blog`, description: DESC })],
  }),
  errorComponent: () => <div className="container-page py-20 text-center text-muted-foreground">Could not load the blog right now.</div>,
  notFoundComponent: () => <div className="container-page py-20 text-center text-muted-foreground">Nothing here.</div>,
  component: BlogIndex,
});

function BlogIndex() {
  const { data: posts } = useSuspenseQuery(q);
  const [first, ...rest] = posts;
  return (
    <div className="container-page py-12">
      <SectionHeading as="h1" eyebrow="Blog" title="Car accessory guides for Nigerian drivers" description="Buying advice, FRSC requirements and care tips — written around the real products in our catalogue." />
      {!posts.length && <p className="py-20 text-center text-muted-foreground">No articles published yet — check back soon.</p>}
      {first && (
        <Link to="/blog/$slug" params={{ slug: first.slug }} className="surface-panel group grid overflow-hidden md:grid-cols-2">
          {first.cover_image && <img src={first.cover_image} alt={first.title} className="aspect-[16/10] w-full object-cover" />}
          <div className="flex flex-col justify-center p-6 sm:p-8">
            <PostMeta date={first.published_at} tags={first.tags} />
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight group-hover:text-primary sm:text-3xl">{first.title}</h2>
            {first.excerpt && <p className="mt-3 text-muted-foreground">{first.excerpt}</p>}
            <span className="mt-4 text-sm font-bold text-primary">Read article →</span>
          </div>
        </Link>
      )}
      {rest.length > 0 && (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => (
            <Link key={p.id} to="/blog/$slug" params={{ slug: p.slug }} className="surface-card surface-card-hover group flex flex-col overflow-hidden">
              {p.cover_image ? <img src={p.cover_image} alt={p.title} loading="lazy" className="aspect-[16/10] w-full object-cover" /> : <div className="aspect-[16/10] w-full bg-secondary" />}
              <div className="flex flex-1 flex-col p-4">
                <PostMeta date={p.published_at} tags={p.tags} />
                <h3 className="mt-1.5 font-extrabold leading-snug group-hover:text-primary">{p.title}</h3>
                {p.excerpt && <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{p.excerpt}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function PostMeta({ date, tags }: { date: string | null; tags: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
      {date && <time dateTime={date}>{new Date(date).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })}</time>}
      {tags.slice(0, 2).map((t) => (
        <span key={t} className="rounded-full bg-primary-soft px-2 py-0.5 font-semibold text-primary">{t}</span>
      ))}
    </div>
  );
}
