CREATE OR REPLACE FUNCTION public.update_updated_at_column() RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql SET search_path = public;

CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  icon text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Categories are public" ON public.categories FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.vehicle_makes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.vehicle_makes TO anon, authenticated;
GRANT ALL ON public.vehicle_makes TO service_role;
ALTER TABLE public.vehicle_makes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Makes are public" ON public.vehicle_makes FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.vehicle_models (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  make_id uuid NOT NULL REFERENCES public.vehicle_makes(id) ON DELETE CASCADE,
  name text NOT NULL,
  slug text NOT NULL,
  body_type text NOT NULL DEFAULT 'sedan',
  seats int NOT NULL DEFAULT 5,
  year_start int NOT NULL DEFAULT 2005,
  year_end int NOT NULL DEFAULT 2026,
  is_featured boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (make_id, slug)
);
CREATE INDEX vehicle_models_make_idx ON public.vehicle_models(make_id);
GRANT SELECT ON public.vehicle_models TO anon, authenticated;
GRANT ALL ON public.vehicle_models TO service_role;
ALTER TABLE public.vehicle_models ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Models are public" ON public.vehicle_models FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.vehicle_years (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id uuid NOT NULL REFERENCES public.vehicle_models(id) ON DELETE CASCADE,
  year int NOT NULL,
  UNIQUE (model_id, year)
);
GRANT SELECT ON public.vehicle_years TO anon, authenticated;
GRANT ALL ON public.vehicle_years TO service_role;
ALTER TABLE public.vehicle_years ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Years are public" ON public.vehicle_years FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  price numeric(12,2) NOT NULL,
  sale_price numeric(12,2),
  image text,
  images jsonb NOT NULL DEFAULT '[]'::jsonb,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  brand text,
  sku text,
  source_url text,
  source_name text NOT NULL DEFAULT 'carfanzy',
  stock_status text NOT NULL DEFAULT 'limited',
  fitment_type text NOT NULL DEFAULT 'universal',
  features text[] NOT NULL DEFAULT '{}',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT products_fitment_type_check CHECK (fitment_type IN ('universal','make_specific','vehicle_specific')),
  CONSTRAINT products_stock_status_check CHECK (stock_status IN ('in_stock','limited','out_of_stock','preorder'))
);
CREATE INDEX products_category_idx ON public.products(category_id);
CREATE INDEX products_price_idx ON public.products(price);
GRANT SELECT ON public.products TO anon, authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Active products are public" ON public.products FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.product_vehicle_compatibility (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  make_id uuid NOT NULL REFERENCES public.vehicle_makes(id) ON DELETE CASCADE,
  model_id uuid REFERENCES public.vehicle_models(id) ON DELETE CASCADE,
  year_start int,
  year_end int,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX pvc_product_idx ON public.product_vehicle_compatibility(product_id);
CREATE INDEX pvc_make_model_idx ON public.product_vehicle_compatibility(make_id, model_id);
GRANT SELECT ON public.product_vehicle_compatibility TO anon, authenticated;
GRANT ALL ON public.product_vehicle_compatibility TO service_role;
ALTER TABLE public.product_vehicle_compatibility ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Compatibility is public" ON public.product_vehicle_compatibility FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.recommendation_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text
);
GRANT SELECT ON public.recommendation_tags TO anon, authenticated;
GRANT ALL ON public.recommendation_tags TO service_role;
ALTER TABLE public.recommendation_tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Tags are public" ON public.recommendation_tags FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.product_recommendation_tags (
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES public.recommendation_tags(id) ON DELETE CASCADE,
  priority int NOT NULL DEFAULT 50,
  PRIMARY KEY (product_id, tag_id)
);
GRANT SELECT ON public.product_recommendation_tags TO anon, authenticated;
GRANT ALL ON public.product_recommendation_tags TO service_role;
ALTER TABLE public.product_recommendation_tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Product tags are public" ON public.product_recommendation_tags FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.shopping_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_token uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  make_id uuid REFERENCES public.vehicle_makes(id) ON DELETE SET NULL,
  model_id uuid REFERENCES public.vehicle_models(id) ON DELETE SET NULL,
  year int,
  budget numeric(12,2),
  use_case text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.shopping_sessions TO service_role;
ALTER TABLE public.shopping_sessions ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER update_sessions_updated_at BEFORE UPDATE ON public.shopping_sessions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.carts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL UNIQUE REFERENCES public.shopping_sessions(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.carts TO service_role;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER update_carts_updated_at BEFORE UPDATE ON public.carts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id uuid NOT NULL REFERENCES public.carts(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  quantity int NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (cart_id, product_id)
);
GRANT ALL ON public.cart_items TO service_role;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;