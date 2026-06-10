# Plan: Real Catalog + Admin CMS

## 1. Enable Lovable Cloud (Supabase)
Enable Cloud to get database, auth, and storage. All product data, images, and admin sessions live there.

## 2. Database schema (migration)
- `categories` (id, name, slug, sort_order)
- `products` (id, name, slug, category_id, description, image_url, badge, is_active, sort_order, created_at)
- `product_prices` (id, product_id, weight_label e.g. "1kg", weight_grams int, price numeric) — weight-based pricing as requested
- `offers` (id, title, description, discount_pct, code, active, starts_at, ends_at)
- `user_roles` (id, user_id, role enum: admin|user) — separate table, security-definer `has_role()` function
- Storage bucket `product-images` (public read, admin write)
- RLS:
  - public SELECT on categories/products/product_prices/offers (active only)
  - admin-only INSERT/UPDATE/DELETE via `has_role(auth.uid(), 'admin')`
- GRANTs to anon/authenticated/service_role

## 3. Auth
- Email/password sign-in at `/auth` (using existing managed `_authenticated` layout)
- First user can be promoted to admin via SQL (instructions shown to user)
- Admin guard: nested gate using `has_role` check via server fn

## 4. Admin pages (`/_authenticated/admin/*`)
- Dashboard: counts + quick links
- Products list: table with search, edit, delete, toggle active
- Product editor: name, category, description, badge, image upload (to storage), multiple weight/price rows (add/remove)
- Categories manager
- Offers manager (create/edit discount codes & banner offers)

## 5. Public site refactor
- Replace `src/lib/catalog.ts` mock with TanStack Query hooks fetching from Supabase via server fns
- Product cards use `product_prices` rows for size buttons
- Apply active offers (discount %) to displayed prices
- Loading skeletons + empty states
- Keep existing design system (maroon/gold/ivory)

## 6. Responsive polish
- Audit hero, catalog grid, gallery, testimonials, footer at mobile (375), tablet (768), desktop (1280)
- Admin tables → cards on mobile
- Use existing MobileMenu

## 7. Tech notes
- Server fns in `src/lib/*.functions.ts` using `requireSupabaseAuth` + `has_role` check for admin mutations
- Public reads via server fn using `supabaseAdmin` (loaded inside handler) with safe column projection
- Image upload from admin via browser supabase client to storage bucket
- Seed script/SQL to load existing sweets & pickles so the site isn't empty after switch

## Scope note
This is a substantial multi-step build (schema + auth + admin UI + public refactor + seed + responsive QA). I'll work through it in order, verifying each piece. Confirm and I'll start by enabling Cloud.
