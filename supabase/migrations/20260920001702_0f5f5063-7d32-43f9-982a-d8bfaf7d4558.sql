CREATE POLICY "Cart items remain private"
ON public.cart_items
FOR ALL
TO anon, authenticated
USING (false)
WITH CHECK (false);

CREATE POLICY "Carts remain private"
ON public.carts
FOR ALL
TO anon, authenticated
USING (false)
WITH CHECK (false);

CREATE POLICY "Shopping sessions remain private"
ON public.shopping_sessions
FOR ALL
TO anon, authenticated
USING (false)
WITH CHECK (false);