import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Pencil, X, Upload } from "lucide-react";
import { getAdminCatalog, upsertProduct, deleteProduct } from "@/lib/catalog.functions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/products")({
  component: ProductsAdmin,
});

type PriceRow = { weight_label: string; weight_grams: number; price: number };
type Editing = {
  id?: string;
  name: string;
  slug: string;
  category_id: string | null;
  description: string;
  badge: string;
  image_url: string | null;
  signed_image_url?: string | null;
  is_active: boolean;
  sort_order: number;
  prices: PriceRow[];
};

const blank = (): Editing => ({
  name: "", slug: "", category_id: null, description: "", badge: "",
  image_url: null, is_active: true, sort_order: 0,
  prices: [{ weight_label: "250g", weight_grams: 250, price: 0 }],
});

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");

function ProductsAdmin() {
  const qc = useQueryClient();
  const fetchAll = useServerFn(getAdminCatalog);
  const save = useServerFn(upsertProduct);
  const del = useServerFn(deleteProduct);
  const { data, isLoading } = useQuery({ queryKey: ["admin", "catalog"], queryFn: () => fetchAll() });
  const [editing, setEditing] = useState<Editing | null>(null);
  const [uploading, setUploading] = useState(false);

  const saveMut = useMutation({
    mutationFn: (d: Editing) => save({
      data: {
        id: d.id,
        name: d.name,
        slug: d.slug || slugify(d.name),
        category_id: d.category_id,
        description: d.description || null,
        image_url: d.image_url,
        badge: d.badge || null,
        is_active: d.is_active,
        sort_order: d.sort_order,
        prices: d.prices.map((p, i) => ({ ...p, sort_order: i })),
      } as any,
    }),
    onSuccess: () => {
      toast.success("Product saved");
      setEditing(null);
      qc.invalidateQueries({ queryKey: ["admin", "catalog"] });
      qc.invalidateQueries({ queryKey: ["public", "catalog"] });
    },
    onError: (e: any) => toast.error(e.message ?? "Save failed"),
  });

  const delMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => {
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: ["admin", "catalog"] });
      qc.invalidateQueries({ queryKey: ["public", "catalog"] });
    },
    onError: (e: any) => toast.error(e.message ?? "Delete failed"),
  });

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
      const path = `products/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("product-images").upload(path, file, { upsert: false });
      if (error) throw error;
      setEditing((e) => e ? { ...e, image_url: path } : e);
      toast.success("Image uploaded");
    } catch (e: any) {
      toast.error(e.message ?? "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h2 className="font-serif text-3xl text-amber-900">Products</h2>
        <button onClick={() => setEditing(blank())} className="inline-flex items-center gap-2 rounded-xl bg-amber-800 text-white px-4 py-2.5 hover:bg-amber-900">
          <Plus className="w-4 h-4" /> New product
        </button>
      </div>

      {isLoading && <div className="text-amber-800">Loading…</div>}
      {!isLoading && data?.products.length === 0 && (
        <div className="rounded-2xl bg-white border border-amber-200 p-10 text-center text-amber-800/70">
          No products yet. Click "New product" to get started.
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data?.products.map((p) => {
          const prices = data.prices.filter((pr) => pr.product_id === p.id);
          return (
            <div key={p.id} className="rounded-2xl bg-white border border-amber-200 overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-amber-50 overflow-hidden">
                {p.signed_image_url ? <img src={p.signed_image_url} alt={p.name} className="w-full h-full object-cover" /> : <div className="w-full h-full grid place-items-center text-amber-600 text-sm">No image</div>}
              </div>
              <div className="p-4 flex-1 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-medium text-amber-900">{p.name}</h3>
                  {!p.is_active && <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">hidden</span>}
                </div>
                <p className="text-xs text-amber-800/70 line-clamp-2">{p.description}</p>
                <div className="text-xs text-amber-900 mt-auto">
                  {prices.length === 0 ? <span className="text-rose-600">No prices set</span> : prices.map((pr) => `${pr.weight_label}: ₹${pr.price}`).join(" · ")}
                </div>
                <div className="flex gap-2 pt-2 border-t border-amber-100">
                  <button onClick={() => setEditing({
                    id: p.id, name: p.name, slug: p.slug, category_id: p.category_id, description: p.description ?? "",
                    badge: p.badge ?? "", image_url: p.image_url, signed_image_url: p.signed_image_url,
                    is_active: p.is_active, sort_order: p.sort_order,
                    prices: prices.map((x) => ({ weight_label: x.weight_label, weight_grams: x.weight_grams, price: Number(x.price) })),
                  })} className="flex-1 inline-flex justify-center items-center gap-1 text-sm rounded-lg bg-amber-100 text-amber-900 py-2 hover:bg-amber-200">
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button onClick={() => confirm(`Delete ${p.name}?`) && delMut.mutate(p.id)} className="inline-flex items-center gap-1 text-sm rounded-lg bg-rose-50 text-rose-700 px-3 py-2 hover:bg-rose-100">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4 overflow-y-auto" onClick={() => setEditing(null)}>
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 my-8 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-serif text-2xl text-amber-900">{editing.id ? "Edit product" : "New product"}</h3>
              <button onClick={() => setEditing(null)} className="p-2 hover:bg-amber-100 rounded-lg"><X className="w-4 h-4" /></button>
            </div>

            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="Name">
                  <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value, slug: editing.slug || slugify(e.target.value) })} className={inputCls} />
                </Field>
                <Field label="Slug (URL)">
                  <input value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })} className={inputCls} />
                </Field>
                <Field label="Category">
                  <select value={editing.category_id ?? ""} onChange={(e) => setEditing({ ...editing, category_id: e.target.value || null })} className={inputCls}>
                    <option value="">— none —</option>
                    {data?.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </Field>
                <Field label="Badge (optional)">
                  <input value={editing.badge} onChange={(e) => setEditing({ ...editing, badge: e.target.value })} placeholder="Best Seller / Trending" className={inputCls} />
                </Field>
              </div>
              <Field label="Description">
                <textarea value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} rows={3} className={inputCls} />
              </Field>

              <Field label="Image">
                <div className="flex items-center gap-3 flex-wrap">
                  {editing.signed_image_url && <img src={editing.signed_image_url} className="w-20 h-20 object-cover rounded-lg" alt="" />}
                  <label className="inline-flex items-center gap-2 rounded-xl bg-amber-100 text-amber-900 px-4 py-2.5 cursor-pointer hover:bg-amber-200">
                    <Upload className="w-4 h-4" /> {uploading ? "Uploading…" : editing.image_url ? "Replace image" : "Upload image"}
                    <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])} />
                  </label>
                </div>
              </Field>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-amber-900">Weight-based pricing</label>
                  <button onClick={() => setEditing({ ...editing, prices: [...editing.prices, { weight_label: "", weight_grams: 0, price: 0 }] })} className="text-xs inline-flex items-center gap-1 text-amber-800 hover:text-amber-900"><Plus className="w-3 h-3" /> Add weight</button>
                </div>
                <div className="space-y-2">
                  {editing.prices.map((p, i) => (
                    <div key={i} className="grid grid-cols-12 gap-2 items-center">
                      <input placeholder="Label (e.g. 1kg)" value={p.weight_label} onChange={(e) => { const np = [...editing.prices]; np[i] = { ...p, weight_label: e.target.value }; setEditing({ ...editing, prices: np }); }} className={inputCls + " col-span-4"} />
                      <input type="number" placeholder="Grams" value={p.weight_grams || ""} onChange={(e) => { const np = [...editing.prices]; np[i] = { ...p, weight_grams: Number(e.target.value) }; setEditing({ ...editing, prices: np }); }} className={inputCls + " col-span-3"} />
                      <input type="number" step="0.01" placeholder="Price ₹" value={p.price || ""} onChange={(e) => { const np = [...editing.prices]; np[i] = { ...p, price: Number(e.target.value) }; setEditing({ ...editing, prices: np }); }} className={inputCls + " col-span-4"} />
                      <button onClick={() => setEditing({ ...editing, prices: editing.prices.filter((_, j) => j !== i) })} disabled={editing.prices.length === 1} className="col-span-1 text-rose-600 disabled:opacity-30"><Trash2 className="w-4 h-4 mx-auto" /></button>
                    </div>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-amber-900">
                <input type="checkbox" checked={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} />
                Active (visible on site)
              </label>

              <div className="flex gap-2 pt-3 border-t border-amber-100">
                <button onClick={() => setEditing(null)} className="flex-1 rounded-xl border border-amber-300 py-2.5 text-amber-900 hover:bg-amber-50">Cancel</button>
                <button disabled={saveMut.isPending} onClick={() => saveMut.mutate(editing)} className="flex-1 rounded-xl bg-amber-800 text-white py-2.5 hover:bg-amber-900 disabled:opacity-50">
                  {saveMut.isPending ? "Saving…" : "Save product"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const inputCls = "rounded-lg border border-amber-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 w-full bg-white";
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="block text-sm font-medium text-amber-900 mb-1">{label}</span>{children}</label>;
}
