CREATE TABLE public.search_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  query TEXT NOT NULL,
  query_norm TEXT NOT NULL,
  make_slug TEXT,
  model_slug TEXT,
  year INTEGER,
  budget NUMERIC,
  use_case TEXT,
  goals TEXT[] NOT NULL DEFAULT '{}',
  results_count INTEGER NOT NULL DEFAULT 0,
  source TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX search_logs_created_at_idx ON public.search_logs (created_at DESC);
CREATE INDEX search_logs_query_norm_idx ON public.search_logs (query_norm);
GRANT SELECT, DELETE ON public.search_logs TO authenticated;
GRANT ALL ON public.search_logs TO service_role;
ALTER TABLE public.search_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view search logs" ON public.search_logs FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete search logs" ON public.search_logs FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));