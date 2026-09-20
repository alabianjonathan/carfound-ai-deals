UPDATE public.site_settings
SET value = replace(value, '/car-tyres', '/shop'), updated_at = now()
WHERE value LIKE '%/car-tyres%';