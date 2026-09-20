UPDATE public.site_settings
SET value = (
  SELECT coalesce(jsonb_agg(item), '[]'::jsonb)::text
  FROM jsonb_array_elements(
    CASE WHEN jsonb_typeof(public.site_settings.value::jsonb) = 'array'
      THEN public.site_settings.value::jsonb
      ELSE '[]'::jsonb
    END
  ) AS item
  WHERE coalesce(item->>'to', '') NOT LIKE '/car-tyres%'
), updated_at = now()
WHERE key = 'header_menu'
  AND value LIKE '%/car-tyres%';