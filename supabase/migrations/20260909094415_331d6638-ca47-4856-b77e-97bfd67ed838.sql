CREATE TABLE public.tyre_sizes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  size text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  width integer NOT NULL,
  aspect integer NOT NULL,
  rim integer NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.tyre_sizes TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tyre_sizes TO authenticated;
GRANT ALL ON public.tyre_sizes TO service_role;
ALTER TABLE public.tyre_sizes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Tyre sizes are public" ON public.tyre_sizes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins manage tyre sizes" ON public.tyre_sizes FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE TABLE public.tyre_brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  tier text NOT NULL DEFAULT 'mid',
  blurb text,
  origin text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.tyre_brands TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tyre_brands TO authenticated;
GRANT ALL ON public.tyre_brands TO service_role;
ALTER TABLE public.tyre_brands ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Tyre brands are public" ON public.tyre_brands FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins manage tyre brands" ON public.tyre_brands FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE TABLE public.tyres (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id uuid NOT NULL REFERENCES public.tyre_brands(id) ON DELETE CASCADE,
  size_id uuid NOT NULL REFERENCES public.tyre_sizes(id) ON DELETE CASCADE,
  pattern text,
  load_speed text,
  condition text NOT NULL DEFAULT 'new',
  price_from numeric NOT NULL,
  price_to numeric,
  origin text,
  warranty text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (brand_id, size_id, condition)
);
GRANT SELECT ON public.tyres TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tyres TO authenticated;
GRANT ALL ON public.tyres TO service_role;
ALTER TABLE public.tyres ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Active tyres are public" ON public.tyres FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "Admins manage tyres" ON public.tyres FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_tyres_updated_at BEFORE UPDATE ON public.tyres FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TABLE public.tyre_fitments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  make_slug text NOT NULL,
  make_name text NOT NULL,
  model_slug text NOT NULL,
  model_name text NOT NULL,
  year_start integer NOT NULL DEFAULT 2005,
  year_end integer NOT NULL DEFAULT 2026,
  size_id uuid NOT NULL REFERENCES public.tyre_sizes(id) ON DELETE CASCADE,
  is_default boolean NOT NULL DEFAULT false,
  note text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX tyre_fitments_make_model_idx ON public.tyre_fitments (make_slug, model_slug);
GRANT SELECT ON public.tyre_fitments TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tyre_fitments TO authenticated;
GRANT ALL ON public.tyre_fitments TO service_role;
ALTER TABLE public.tyre_fitments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Tyre fitments are public" ON public.tyre_fitments FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins manage tyre fitments" ON public.tyre_fitments FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));