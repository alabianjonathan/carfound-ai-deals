import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { latestReviewsQuery, GOOGLE_REVIEWS_URL } from "@/lib/reviews-query";
import { Stars } from "./ProductReviews";
import { SectionHeading } from "./Shared";
import { Button } from "@/components/ui/button";

export function HomeReviews() {
  const { data } = useSuspenseQuery(latestReviewsQuery);
  return <section className="container-page py-14">
    <SectionHeading title="What Lagos drivers say" action={<Button asChild variant="outline"><a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer">Read our Google reviews</a></Button>} />
    {data.length > 0 ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{data.map(r => <article key={r.id} className="surface-card overflow-hidden">
      {r.photo_url && <img src={r.photo_url} alt={`${r.author_name}'s accessory in their ${r.car_model || "car"}`} width={500} height={375} className="aspect-[4/3] w-full object-cover" loading="lazy" decoding="async" />}
      <div className="p-5"><Stars value={r.rating} /><span className="sr-only">{r.rating} out of 5</span><p className="mt-3 whitespace-pre-line text-sm">{r.body}</p><p className="mt-4 text-sm font-bold">{r.author_name}{r.car_model ? ` · ${r.car_model}` : ""}</p>{r.products && <Link to="/product/$slug" params={{ slug: r.products.slug }} className="mt-2 block text-xs text-primary">{r.products.name}</Link>}</div>
    </article>)}</div> : <p className="text-sm text-muted-foreground">Read customer feedback on our Google Business Profile, or visit our Ikeja store to inspect before paying.</p>}
  </section>;
}