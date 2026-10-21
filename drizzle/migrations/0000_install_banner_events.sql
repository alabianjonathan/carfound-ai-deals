CREATE TABLE public.install_banner_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  event text NOT NULL,
  platform text,
  page_path text
);
GRANT SELECT, DELETE ON public.install_banner_events TO authenticated;
GRANT ALL ON public.install_banner_events TO service_role;
ALTER TABLE public.install_banner_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view install banner events" ON public.install_banner_events FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete install banner events" ON public.install_banner_events FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE INDEX install_banner_events_created_at_idx ON public.install_banner_events (created_at DESC);