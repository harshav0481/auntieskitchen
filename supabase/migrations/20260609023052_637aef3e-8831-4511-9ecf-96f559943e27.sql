-- Revoke broad SELECT, then re-grant on all columns EXCEPT `code`
REVOKE SELECT ON public.offers FROM anon, authenticated;

GRANT SELECT (id, title, description, discount_pct, starts_at, ends_at, is_active, created_at)
  ON public.offers TO anon, authenticated;

-- Ensure admin/server paths retain full access
GRANT ALL ON public.offers TO service_role;