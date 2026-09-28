-- Normalise the user's TPE prices without touching leather, rubber, or other mat materials.
UPDATE public.products
SET price = 70000,
    sale_price = NULL,
    description = regexp_replace(description, 'Price: ₦[0-9,]+', 'Price: ₦70,000', 'g')
WHERE name ILIKE '%TPE%'
  AND (name ~* 'double[ -]layer' OR description ~* 'double[ -]layer');

UPDATE public.products
SET price = 45000,
    sale_price = NULL,
    description = regexp_replace(description, 'Price: ₦[0-9,]+', 'Price: ₦45,000', 'g')
WHERE name ILIKE '%TPE%'
  AND name !~* 'double[ -]layer'
  AND coalesce(description, '') !~* 'double[ -]layer';

-- These images are saved as project assets; links below are the site's own hosted versions,
-- not external image hotlinks. Catalogue availability is not inferred from Jumia listings.
WITH new_mats (name,slug,description,image,source_url) AS (
  VALUES
  ('Toyota 4Runner Single-Layer TPE Floor Mats', 'toyota-4runner-single-layer-tpe-floor-mats', 'Single-layer TPE floor mat set pictured for the Toyota 4Runner. Check the model year, floor shape and row layout with our team before ordering.', 'https://caraccessories.ng/__l5e/assets-v1/f753e903-65e6-4b1b-be7b-6ab86815cca5/toyota-4runner-tpe-single-layer.jpg', 'https://www.jumia.com.ng/generic-car-floor-mat-tpe-rubber-foot-mat-toyota-4runner-415455811.html'),
  ('Toyota Prado Single-Layer TPE Floor Mats', 'toyota-prado-single-layer-tpe-floor-mats', 'Single-layer TPE floor mat set pictured for the Toyota Prado. Confirm the model year and how many seating rows need coverage before ordering.', 'https://caraccessories.ng/__l5e/assets-v1/547ae544-e9d7-409f-8317-9a7ab6a392af/toyota-prado-tpe-single-layer.jpg', 'https://www.jumia.com.ng/generic-car-floor-mat-tpe-rubber-foot-mat-toyota-prado-415328967.html'),
  ('Mercedes-Benz E-Class Single-Layer TPE Floor Mats', 'mercedes-benz-e-class-single-layer-tpe-floor-mats', 'Single-layer TPE floor mat set pictured for the Mercedes-Benz E-Class. Confirm the model year and floor shape with our team before ordering.', 'https://caraccessories.ng/__l5e/assets-v1/1e797e93-c2ce-4856-a1bf-cfc3743b33b1/mercedes-e-class-tpe-single-layer.jpg', 'https://www.jumia.com.ng/generic-car-floor-mat-tpe-ru-tobber-foot-mat-mercedes-benz-e-class-415412820.html'),
  ('Toyota Corolla 2007–2012 Single-Layer TPE Floor Mats', 'toyota-corolla-2007-2012-single-layer-tpe-floor-mats', 'Single-layer TPE floor mat set listed for Toyota Corolla 2007–2012. Confirm the car year and floor shape with our team before ordering.', 'https://caraccessories.ng/__l5e/assets-v1/6495f809-478c-4dbe-bf42-969e6034778d/toyota-corolla-2007-2012-tpe-single-layer.jpg', 'https://www.jumia.com.ng/generic-car-floor-mat-tpe-rubber-foot-mat-toyota-corolla-2007-2012-415328924.html')
)
INSERT INTO public.products (name,slug,description,price,image,images,category_id,source_url,source_name,stock_status,fitment_type,fitment_status,fitment_notes,features,pickup_today_available,is_active)
SELECT n.name,n.slug,n.description,45000,n.image,jsonb_build_array(n.image),c.id,n.source_url,'user-supplied','preorder','vehicle_specific','confirm_before_ordering','Confirm exact vehicle year and floor layout before purchase.',ARRAY['Single-layer TPE','Floor mat set','Confirm fit before ordering']::text[],false,true
FROM new_mats n CROSS JOIN public.categories c
WHERE c.slug='car-floor-mats'
ON CONFLICT (slug) DO NOTHING;