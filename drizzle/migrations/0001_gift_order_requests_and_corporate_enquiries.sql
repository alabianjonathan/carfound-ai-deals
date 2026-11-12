CREATE TABLE public.order_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 reference text NOT NULL UNIQUE,
 request_key uuid NOT NULL UNIQUE,
 session_id uuid NOT NULL REFERENCES public.shopping_sessions(id),
 purchaser jsonb NOT NULL,
 delivery jsonb NOT NULL,
 gift jsonb,
 items jsonb NOT NULL,
 subtotal numeric NOT NULL,
 status text NOT NULL DEFAULT 'new',
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.order_requests TO authenticated;
GRANT ALL ON public.order_requests TO service_role;
ALTER TABLE public.order_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read order requests" ON public.order_requests FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update order requests" ON public.order_requests FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE INDEX order_requests_created_idx ON public.order_requests(created_at DESC);
CREATE TABLE public.corporate_gift_enquiries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 reference text NOT NULL UNIQUE,
 name text NOT NULL,
 contact text NOT NULL,
 quantity integer NOT NULL,
 budget_per_recipient numeric NOT NULL,
 required_date date NOT NULL,
 message text,
 status text NOT NULL DEFAULT 'new',
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.corporate_gift_enquiries TO authenticated;
GRANT ALL ON public.corporate_gift_enquiries TO service_role;
ALTER TABLE public.corporate_gift_enquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read corporate gift enquiries" ON public.corporate_gift_enquiries FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update corporate gift enquiries" ON public.corporate_gift_enquiries FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE INDEX corporate_gift_enquiries_created_idx ON public.corporate_gift_enquiries(created_at DESC);