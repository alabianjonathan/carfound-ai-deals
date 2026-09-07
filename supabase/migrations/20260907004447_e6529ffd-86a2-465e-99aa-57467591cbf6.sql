-- All access to carts, cart_items, shopping_sessions and search_logs happens
-- server-side via the service role (supabaseAdmin), which bypasses RLS.
-- No client (anon/authenticated) should ever touch these tables directly,
-- so revoke their Data API privileges instead of adding permissive policies.

REVOKE ALL ON public.carts FROM anon, authenticated;
REVOKE ALL ON public.cart_items FROM anon, authenticated;
REVOKE ALL ON public.shopping_sessions FROM anon, authenticated;

-- search_logs: inserts happen via service role; admins read/delete through
-- their authenticated session with existing admin RLS policies, so keep
-- SELECT/DELETE for authenticated only and drop everything else.
REVOKE ALL ON public.search_logs FROM anon;
REVOKE INSERT, UPDATE, TRUNCATE, REFERENCES, TRIGGER ON public.search_logs FROM authenticated;
GRANT SELECT, DELETE ON public.search_logs TO authenticated;