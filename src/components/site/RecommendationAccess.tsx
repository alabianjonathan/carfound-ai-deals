import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';

/** UI convenience only: getRecommendations independently verifies every bearer token. */
export function RecommendationAccess({ children, next, heading, headingLevel = 1 }: { children: ReactNode; next: string; heading: string; headingLevel?: 1 | 2 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h1';
  const queryClient = useQueryClient();
  const { data: user, isPending, isError } = useQuery({
    queryKey: ['recommendation-user'],
    queryFn: async () => {
      const { supabase } = await import('@/integrations/supabase/client');
      const { data, error } = await supabase.auth.getUser();
      if (error) return null;
      return data.user ? { id: data.user.id } : null;
    },
    retry: false,
    staleTime: 0,
  });
  if (isPending) return <div className="container-page py-10"><Heading className="text-2xl font-extrabold">{heading}</Heading><p className="mt-3" role="status">Checking sign-in…</p></div>;
  if (!user || isError) return <section className="container-page py-10"><div className="surface-panel mx-auto max-w-xl p-6 text-center">
    <Heading className="text-2xl font-extrabold">{heading}</Heading>
    <p className="mt-3 text-sm text-muted-foreground">Use your email account to get personalised recommendations. You can still browse products, shop gifts and check out without signing in.</p>
    <div className="mt-5 flex flex-wrap justify-center gap-3"><Button asChild><Link to="/auth" search={{ next }}>Sign in or create an account</Link></Button><Button asChild variant="outline"><Link to="/shop">Browse accessories</Link></Button></div>
  </div></section>;
  return <><div className="container-page flex justify-end pt-3"><Button variant="ghost" size="sm" onClick={async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    const { supabase } = await import('@/integrations/supabase/client');
    await supabase.auth.signOut();
  }}>Sign out</Button></div>{children}</>;
}