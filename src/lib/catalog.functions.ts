import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const PriceSchema = z.object({
  id: z.string().optional(),
  weight_label: z.string().trim().min(1).max(50),
  weight_grams: z.number().int().min(1).max(100000),
  price: z.number().min(0).max(1000000),
  sort_order: z.number().int().default(0),
});

const ProductInputSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(200),
  slug: z.string().trim().min(1).max(200).regex(/^[a-z0-9-]+$/),
  category_id: z.string().uuid().nullable(),
  description: z.string().max(2000).nullable(),
  image_url: z.string().max(2000).nullable(),
  badge: z.string().max(50).nullable(),
  is_active: z.boolean().default(true),
  sort_order: z.number().int().default(0),
  prices: z.array(PriceSchema).min(1).max(10),
});

// =========== PUBLIC READS (no auth) ===========

export const getPublicCatalog = createServerFn({ method: "GET" }).handler(
  async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [cats, prods, prices, offers] = await Promise.all([
      supabaseAdmin.from("categories").select("id,name,slug,sort_order").order("sort_order"),
      supabaseAdmin.from("products").select("id,name,slug,category_id,description,image_url,badge,is_active,sort_order").eq("is_active", true).order("sort_order"),
      supabaseAdmin.from("product_prices").select("id,product_id,weight_label,weight_grams,price,sort_order").order("weight_grams"),
      supabaseAdmin.from("offers").select("id,title,description,discount_pct,is_active,starts_at,ends_at").eq("is_active", true),
    ]);
    // Sign image URLs (bucket is private)
    const products = prods.data ?? [];
    const signed = await Promise.all(
      products.map(async (p) => {
        if (!p.image_url) return { ...p, signed_image_url: null as string | null };
        // image_url stores the storage path "products/xyz.jpg"
        const { data } = await supabaseAdmin.storage.from("product-images").createSignedUrl(p.image_url, 60 * 60 * 24 * 7);
        return { ...p, signed_image_url: data?.signedUrl ?? null };
      })
    );
    return {
      categories: cats.data ?? [],
      products: signed,
      prices: prices.data ?? [],
      offers: (offers.data ?? []).filter((o) => {
        const now = Date.now();
        if (o.starts_at && new Date(o.starts_at).getTime() > now) return false;
        if (o.ends_at && new Date(o.ends_at).getTime() < now) return false;
        return true;
      }),
    };
  }
);

// =========== ADMIN HELPERS ===========

async function assertAdmin(ctx: { supabase: any; userId: string }) {
  const { data, error } = await ctx.supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", ctx.userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error || !data) throw new Error("Forbidden: admin only");
}

export const getAdminCatalog = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [cats, prods, prices, offers] = await Promise.all([
      supabaseAdmin.from("categories").select("*").order("sort_order"),
      supabaseAdmin.from("products").select("*").order("sort_order"),
      supabaseAdmin.from("product_prices").select("*").order("weight_grams"),
      supabaseAdmin.from("offers").select("*").order("created_at", { ascending: false }),
    ]);
    const products = prods.data ?? [];
    const signed = await Promise.all(
      products.map(async (p) => {
        if (!p.image_url) return { ...p, signed_image_url: null as string | null };
        const { data } = await supabaseAdmin.storage.from("product-images").createSignedUrl(p.image_url, 60 * 60 * 24 * 7);
        return { ...p, signed_image_url: data?.signedUrl ?? null };
      })
    );
    return {
      categories: cats.data ?? [],
      products: signed,
      prices: prices.data ?? [],
      offers: offers.data ?? [],
    };
  });

export const upsertProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ProductInputSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { prices, ...prod } = data;
    let productId = prod.id;
    if (productId) {
      const { error } = await supabaseAdmin.from("products").update(prod).eq("id", productId);
      if (error) throw new Error(error.message);
    } else {
      const { data: ins, error } = await supabaseAdmin.from("products").insert(prod).select("id").single();
      if (error) throw new Error(error.message);
      productId = ins.id;
    }
    // Replace prices
    await supabaseAdmin.from("product_prices").delete().eq("product_id", productId);
    const priceRows = prices.map((p, i) => ({
      product_id: productId,
      weight_label: p.weight_label,
      weight_grams: p.weight_grams,
      price: p.price,
      sort_order: p.sort_order ?? i,
    }));
    const { error: pErr } = await supabaseAdmin.from("product_prices").insert(priceRows);
    if (pErr) throw new Error(pErr.message);
    return { id: productId };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const upsertCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      id: z.string().uuid().optional(),
      name: z.string().trim().min(1).max(100),
      slug: z.string().trim().min(1).max(100).regex(/^[a-z0-9-]+$/),
      sort_order: z.number().int().default(0),
    }).parse(d)
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.id) {
      const { error } = await supabaseAdmin.from("categories").update(data).eq("id", data.id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabaseAdmin.from("categories").insert(data);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("categories").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const upsertOffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      id: z.string().uuid().optional(),
      title: z.string().trim().min(1).max(200),
      description: z.string().max(1000).nullable(),
      discount_pct: z.number().min(0).max(100),
      code: z.string().trim().max(50).nullable(),
      is_active: z.boolean().default(true),
      starts_at: z.string().nullable(),
      ends_at: z.string().nullable(),
    }).parse(d)
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.id) {
      const { error } = await supabaseAdmin.from("offers").update(data).eq("id", data.id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabaseAdmin.from("offers").insert(data);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

export const deleteOffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("offers").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const getMyRole = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId);
    const roles = (data ?? []).map((r: { role: string }) => r.role);
    return { userId: context.userId, isAdmin: roles.includes("admin"), roles };
  });

// =========== GALLERY ===========

const GallerySchema = z.object({
  id: z.string().uuid().optional(),
  section: z.enum(["hero", "pickles", "sweets", "preparation", "packaging"]),
  image_path: z.string().min(1).max(500),
  caption: z.string().max(200).nullable(),
  sort_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
});

async function signGallery(rows: any[]) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return Promise.all(
    rows.map(async (g) => {
      const { data } = await supabaseAdmin.storage
        .from("product-images")
        .createSignedUrl(g.image_path, 60 * 60 * 24 * 7);
      return { ...g, signed_url: data?.signedUrl ?? null };
    })
  );
}

export const getPublicGallery = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin
    .from("gallery_images")
    .select("id,section,image_path,caption,sort_order")
    .eq("is_active", true)
    .order("sort_order");
  return { images: await signGallery(data ?? []) };
});

export const getAdminGallery = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin
      .from("gallery_images")
      .select("*")
      .order("section")
      .order("sort_order");
    return { images: await signGallery(data ?? []) };
  });

export const upsertGalleryImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => GallerySchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.id) {
      const { error } = await supabaseAdmin.from("gallery_images").update(data).eq("id", data.id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabaseAdmin.from("gallery_images").insert(data);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

export const deleteGalleryImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("gallery_images").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

