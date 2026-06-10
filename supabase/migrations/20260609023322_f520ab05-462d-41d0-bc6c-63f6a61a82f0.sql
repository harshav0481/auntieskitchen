CREATE TABLE public.feedbacks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  city text CHECK (city IS NULL OR char_length(city) <= 80),
  message text NOT NULL CHECK (char_length(message) BETWEEN 3 AND 600),
  rating smallint NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  is_approved boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.feedbacks TO anon, authenticated;
GRANT ALL ON public.feedbacks TO service_role;

ALTER TABLE public.feedbacks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read approved feedback" ON public.feedbacks
  FOR SELECT TO public
  USING (is_approved = true OR has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can submit feedback" ON public.feedbacks
  FOR INSERT TO public
  WITH CHECK (true);

CREATE POLICY "Admins manage feedback" ON public.feedbacks
  FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'))
  WITH CHECK (has_role(auth.uid(), 'admin'));