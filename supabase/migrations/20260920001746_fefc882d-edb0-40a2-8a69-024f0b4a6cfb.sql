UPDATE public.blog_posts
SET content = replace(content, '/car-tyres', '/shop'), updated_at = now()
WHERE content LIKE '%/car-tyres%';