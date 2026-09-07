ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS fitment_status text,
  ADD COLUMN IF NOT EXISTS fitment_notes text,
  ADD COLUMN IF NOT EXISTS installation_available boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS installation_price numeric,
  ADD COLUMN IF NOT EXISTS bundle_eligible boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS product_priority integer NOT NULL DEFAULT 0;

ALTER TABLE public.products
  ADD CONSTRAINT products_fitment_status_check
  CHECK (fitment_status IS NULL OR fitment_status IN ('confirmed','universal','confirm_before_ordering','not_compatible'));

CREATE TABLE IF NOT EXISTS public.bundles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  tagline text,
  description text,
  image text,
  discount_percent numeric NOT NULL DEFAULT 0,
  use_case text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.bundles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bundles TO authenticated;
GRANT ALL ON public.bundles TO service_role;

ALTER TABLE public.bundles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active bundles are public" ON public.bundles
  FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "Admins can view all bundles" ON public.bundles
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can manage bundles" ON public.bundles
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_bundles_updated_at BEFORE UPDATE ON public.bundles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.bundle_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bundle_id uuid NOT NULL REFERENCES public.bundles(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  role_label text,
  quantity integer NOT NULL DEFAULT 1,
  is_swappable boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (bundle_id, product_id)
);

GRANT SELECT ON public.bundle_items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bundle_items TO authenticated;
GRANT ALL ON public.bundle_items TO service_role;

ALTER TABLE public.bundle_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Bundle items are public" ON public.bundle_items
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can manage bundle items" ON public.bundle_items
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE INDEX IF NOT EXISTS bundle_items_bundle_idx ON public.bundle_items(bundle_id);