ALTER TABLE public.products
ADD COLUMN pickup_today_available boolean NOT NULL DEFAULT false;

CREATE TABLE public.store_reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text NOT NULL UNIQUE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  customer_name text NOT NULL,
  phone text NOT NULL,
  email text,
  quantity integer NOT NULL DEFAULT 1,
  intended_visit_date date NOT NULL,
  vehicle_note text,
  source_page text,
  status text NOT NULL DEFAULT 'new',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT store_reservations_status_check CHECK (status IN ('new', 'confirmed', 'ready', 'collected', 'cancelled', 'expired')),
  CONSTRAINT store_reservations_quantity_check CHECK (quantity BETWEEN 1 AND 20),
  CONSTRAINT store_reservations_customer_name_check CHECK (char_length(customer_name) BETWEEN 2 AND 120),
  CONSTRAINT store_reservations_phone_check CHECK (char_length(phone) BETWEEN 7 AND 30)
);

GRANT SELECT, UPDATE ON public.store_reservations TO authenticated;
GRANT ALL ON public.store_reservations TO service_role;

ALTER TABLE public.store_reservations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view store reservations"
ON public.store_reservations
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update store reservations"
ON public.store_reservations
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_store_reservations_updated_at
BEFORE UPDATE ON public.store_reservations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX store_reservations_created_at_idx ON public.store_reservations (created_at DESC);
CREATE INDEX store_reservations_status_idx ON public.store_reservations (status, created_at DESC);
CREATE INDEX store_reservations_product_id_idx ON public.store_reservations (product_id);