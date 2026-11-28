ALTER TABLE public.product_reviews ADD COLUMN car_model text, ADD COLUMN photo_path text;
ALTER TABLE public.products ADD COLUMN sale_ends_at timestamptz;
COMMENT ON COLUMN public.products.sale_ends_at IS 'Confirmed sale deadline; no sale badge or crossed-out price without it. Expired sales use regular price.';