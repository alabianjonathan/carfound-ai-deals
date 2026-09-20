UPDATE public.categories
SET description = replace(replace(description, '/car-tyres', '/shop'), 'https://caraccessories.ng/car-tyres', 'https://caraccessories.ng/shop')
WHERE description LIKE '%/car-tyres%';