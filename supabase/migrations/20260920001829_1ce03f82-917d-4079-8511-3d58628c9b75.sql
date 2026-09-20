UPDATE public.blog_posts
SET content = replace(content, '/blog/tyre-prices-in-nigeria-by-size', '/shop'), updated_at = now()
WHERE content LIKE '%/blog/tyre-prices-in-nigeria-by-size%';