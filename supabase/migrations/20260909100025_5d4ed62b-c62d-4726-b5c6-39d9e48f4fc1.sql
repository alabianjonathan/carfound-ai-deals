ALTER TABLE public.tyres
  ADD COLUMN IF NOT EXISTS slug text,
  ADD COLUMN IF NOT EXISTS image text,
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS features text[] NOT NULL DEFAULT '{}'::text[];

ALTER TABLE public.tyre_brands
  ADD COLUMN IF NOT EXISTS color text,
  ADD COLUMN IF NOT EXISTS about text,
  ADD COLUMN IF NOT EXISTS founded text,
  ADD COLUMN IF NOT EXISTS strengths text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS hero_image text;

CREATE UNIQUE INDEX IF NOT EXISTS tyres_slug_key ON public.tyres (slug);