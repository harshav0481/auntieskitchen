
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL CHECK (char_length(trim(customer_name)) BETWEEN 1 AND 120),
  phone text NOT NULL CHECK (char_length(trim(phone)) BETWEEN 5 AND 30),
  address text NOT NULL CHECK (char_length(trim(address)) BETWEEN 3 AND 600),
  items jsonb NOT NULL,
  subtotal numeric(10,2) NOT NULL CHECK (subtotal >= 0),
  delivery numeric(10,2) NOT NULL DEFAULT 0 CHECK (delivery >= 0),
  total numeric(10,2) NOT NULL CHECK (total >= 0),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','confirmed','shipped','delivered','cancelled')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT INSERT ON public.orders TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can place order" ON public.orders
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    char_length(trim(customer_name)) BETWEEN 1 AND 120
    AND char_length(trim(phone)) BETWEEN 5 AND 30
    AND char_length(trim(address)) BETWEEN 3 AND 600
    AND subtotal >= 0 AND total >= 0 AND delivery >= 0
  );

CREATE POLICY "Admins manage orders" ON public.orders
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
