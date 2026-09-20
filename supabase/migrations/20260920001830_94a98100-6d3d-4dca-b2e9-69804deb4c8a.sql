UPDATE public.blog_posts
SET content = replace(content, '/blog/how-to-use-a-portable-tyre-inflator', '/shop'), updated_at = now()
WHERE content LIKE '%/blog/how-to-use-a-portable-tyre-inflator%';