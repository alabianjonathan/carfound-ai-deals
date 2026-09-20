UPDATE public.products
SET description = replace(replace(description, '/car-tyres', '/shop'), 'https://caraccessories.ng/car-tyres', 'https://caraccessories.ng/shop'), updated_at = now()
WHERE description LIKE '%/car-tyres%';