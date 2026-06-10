
-- 1) Hide offers.code from public/anon; only admins can read it
REVOKE SELECT ON public.offers FROM anon, authenticated;
GRANT SELECT (id, title, description, discount_pct, starts_at, ends_at, is_active, created_at)
  ON public.offers TO anon, authenticated;
-- code column intentionally excluded; admins still read via service_role / table owner

-- 2) Lock down SECURITY DEFINER functions
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.claim_admin_if_unowned() FROM PUBLIC, anon;
-- keep EXECUTE on claim_admin_if_unowned for authenticated (bootstrap flow);
-- the function itself guards against execution once an admin exists.

-- has_role must remain executable; RLS policies call it as the invoker.
-- (no change to has_role grants)

-- 3) Belt-and-suspenders: explicit restrictive policy to block non-admin
--    write paths on user_roles, in case a future permissive policy is added.
CREATE POLICY "Only admins can modify user_roles"
ON public.user_roles
AS RESTRICTIVE
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
