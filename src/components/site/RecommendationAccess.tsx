import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { BUSINESS } from '@/lib/seo';

/** The static site has no accounts or AI picks: point shoppers to WhatsApp and the catalogue instead. */
export function RecommendationAccess({ heading, headingLevel = 1 }: { children?: ReactNode; next: string; heading: string; headingLevel?: 1 | 2 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h1';
  const wa = `https://wa.me/${BUSINESS.telephone.replace(/\D/g, '')}?text=${encodeURIComponent('Hello CarAccessories.ng, please help me choose accessories for my car.')}`;
  return <section className="container-page py-10"><div className="surface-panel mx-auto max-w-xl p-6 text-center">
    <Heading className="text-2xl font-extrabold">{heading}</Heading>
    <p className="mt-3 text-sm text-muted-foreground">Tell us your car and budget on WhatsApp and our Ikeja team will pick accessories we actually stock.</p>
    <div className="mt-5 flex flex-wrap justify-center gap-3"><Button asChild><a href={wa} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a></Button><Button asChild variant="outline"><Link to="/shop">Browse accessories</Link></Button></div>
  </div></section>;
}
