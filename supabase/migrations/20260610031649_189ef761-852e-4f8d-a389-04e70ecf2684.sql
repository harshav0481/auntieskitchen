
-- Replace the public read policy on offers with a code-less view.
DROP POLICY IF EXISTS "Public read active offers" ON public.offers;

REVOKE SELECT ON public.offers FROM anon, authenticated;
GRANT SELECT (id, title, description, discount_pct, is_active, starts_at, ends_at, created_at) ON public.offers TO authenticated;

CREATE OR REPLACE VIEW public.public_offers
WITH (security_invoker = true)
AS
SELECT id, title, description, discount_pct, is_active, starts_at, ends_at, created_at
FROM public.offers
WHERE is_active = true
  AND (starts_at IS NULL OR starts_at <= now())
  AND (ends_at IS NULL OR ends_at >= now());

GRANT SELECT ON public.public_offers TO anon, authenticated;
