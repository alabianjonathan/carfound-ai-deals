ALTER TABLE public.products ADD COLUMN IF NOT EXISTS seo_short_name text;
ALTER TABLE public.vehicle_models ADD COLUMN IF NOT EXISTS hero_installation_id uuid;