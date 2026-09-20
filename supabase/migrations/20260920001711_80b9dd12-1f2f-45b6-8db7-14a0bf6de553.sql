UPDATE public.blog_posts
SET content = replace(content, 'https://caraccessories.ng/car-tyres', 'https://caraccessories.ng/shop')
WHERE content LIKE '%https://caraccessories.ng/car-tyres%';