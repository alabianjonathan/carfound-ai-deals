import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { getBlogPost } from "@/lib/blog.functions";
import { absUrl, breadcrumbLd, faqLd, jsonLd, pageMeta, SITE_NAME } from "@/lib/seo";
import { Markdown } from "@/components/site/Markdown";
import { Button } from "@/components/ui/button";
import { PostMeta } from "./blog.index";
import { RETIRED_TYRE_ARTICLES } from "@/lib/retired-content";
import { repairBlogTitle } from "@/lib/blog-title-repairs";

const postQuery = (slug: string) => queryOptions({ queryKey: ["blog-post", slug], queryFn: () => getBlogPost({ data: { slug } }), staleTime: 60_000 });

/** Pull "### Question" + answer pairs out of a "## Frequently asked questions" section so FAQ markup always matches visible content. */
function extractFaqs(markdown: string): { q: string; a: string }[] {
  const m = /^##\s+frequently asked questions\s*$/im.exec(markdown);
  if (!m) return [];
  const rest = markdown.slice(m.index + m[0].length);
  const end = rest.search(/^##\s/m);
  const section = end === -1 ? rest : rest.slice(0, end);
  const faqs: { q: string; a: string }[] = [];
  for (const block of section.split(/^###\s+/m).slice(1)) {
    const [q, ...body] = block.split("\n");
    const a = body.join("\n").trim().replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "").replace(/\s+/g, " ");
    if (q?.trim() && a) faqs.push({ q: q.trim().replace(/[*_`]/g, ""), a });
  }
  return faqs;
}

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ context, params }) => {
    if (RETIRED_TYRE_ARTICLES.has(params.slug)) throw redirect({ to: "/shop", statusCode: 301 });
    const data = await context.queryClient.ensureQueryData(postQuery(params.slug));
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    const p = loaderData?.post;
    if (!p) return { meta: [{ title: `Article — ${SITE_NAME}` }] };
    const title = repairBlogTitle(p.slug, p.seo_title || `${p.title} | ${SITE_NAME}`);
    const description = p.seo_description || p.excerpt || `${p.title} — car accessory advice from ${SITE_NAME}.`;
    const image = p.cover_image && /^https?:\/\//.test(p.cover_image) ? p.cover_image : undefined;
    const faqs = extractFaqs(p.content);
    return {
      ...pageMeta({ title, description, path: `/blog/${p.slug}`, type: "article", ...(image ? { image } : {}) }),
      scripts: [
        jsonLd(breadcrumbLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: p.title, path: `/blog/${p.slug}` }])),
        jsonLd({
          "@context": "https://schema.org",
          "@type": "Article",
          headline: p.title,
          description,
          image: image ? [image] : undefined,
          datePublished: p.published_at ?? undefined,
          dateModified: p.updated_at,
          author: { "@type": "Organization", name: p.author_name || SITE_NAME, url: absUrl("/about") },
          publisher: { "@type": "Organization", name: SITE_NAME, "@id": `${absUrl("/")}#organization` },
          mainEntityOfPage: absUrl(`/blog/${p.slug}`),
          keywords: p.tags.join(", ") || undefined,
        }),
        ...(faqs.length ? [jsonLd(faqLd(faqs))] : []),
      ],
    };
  },
  errorComponent: () => <div className="container-page py-20 text-center text-muted-foreground">Could not load this article.</div>,
  notFoundComponent: () => (
    <div className="container-page py-20 text-center">
      <h1 className="text-2xl font-extrabold">Article not found</h1>
      <Button asChild className="mt-4"><Link to="/blog">Back to blog</Link></Button>
    </div>
  ),
  component: BlogPostPage,
});

function BlogPostPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(postQuery(slug));
  if (!data) return null;
  const { post, related } = data;
  return (
    <article className="container-page py-10 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <nav className="text-xs text-muted-foreground"><Link to="/" className="hover:text-primary">Home</Link> / <Link to="/blog" className="hover:text-primary">Blog</Link></nav>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{post.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <PostMeta date={post.published_at} tags={post.tags} />
          {post.author_name && <span>· By {post.author_name}</span>}
        </div>
        {post.cover_image && <img src={post.cover_image} alt={post.title} className="mt-6 aspect-[16/9] w-full rounded-2xl object-cover" />}
        <div className="prose-blog mt-8">
          <Markdown>{post.content}</Markdown>
        </div>
        {/seat.cover|floor.mat|carplay|android|camry/i.test(`${post.title} ${post.slug}`) && <nav aria-label="Shop this guide" className="mt-8 flex flex-wrap gap-3 border-y border-border py-5">
          {/seat.cover|camry/i.test(`${post.title} ${post.slug}`) && <Button asChild variant="outline"><Link to="/$slug" params={{ slug: "seat-covers" }}>Shop seat covers</Link></Button>}
          {/floor.mat|camry/i.test(`${post.title} ${post.slug}`) && <Button asChild variant="outline"><Link to="/$slug" params={{ slug: "car-floor-mats" }}>Shop floor mats</Link></Button>}
          {/camry/i.test(`${post.title} ${post.slug}`) && <Button asChild variant="outline"><Link to="/$slug" params={{ slug: "toyota-camry-accessories" }} hash="seat-covers">Camry seat covers</Link></Button>}
          {/carplay|android/i.test(`${post.title} ${post.slug}`) && <Button asChild variant="outline"><Link to="/$slug" params={{ slug: "android-car-stereo" }}>Shop Android car screens</Link></Button>}
        </nav>}
        <div className="surface-panel mt-12 flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="eyebrow mb-1">Ready to shop?</div>
            <p className="font-extrabold">Tell the AI shopper your car and budget — it only recommends products that fit.</p>
          </div>
          <Button asChild className="shrink-0"><Link to="/assistant">Ask the AI shopper <ArrowRight className="size-4" /></Link></Button>
        </div>
      </div>
      {related.length > 0 && (
        <div className="mx-auto mt-14 max-w-5xl">
          <h2 className="mb-4 text-lg font-extrabold">More articles</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {related.map((r) => (
              <Link key={r.id} to="/blog/$slug" params={{ slug: r.slug }} className="surface-card surface-card-hover flex flex-col overflow-hidden">
                {r.cover_image && <img src={r.cover_image} alt={r.title} loading="lazy" className="aspect-[16/10] w-full object-cover" />}
                <div className="p-4"><h3 className="font-bold leading-snug">{r.title}</h3></div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
