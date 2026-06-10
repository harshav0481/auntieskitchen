import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, X } from "lucide-react";
import { getAdminCatalog, upsertOffer, deleteOffer } from "@/lib/catalog.functions";

export const Route = createFileRoute("/_authenticated/admin/offers")({
  component: OffersAdmin,
});

type OfferDraft = {
  id?: string;
  title: string; description: string; discount_pct: number; code: string;
  is_active: boolean; starts_at: string; ends_at: string;
};
const blank = (): OfferDraft => ({ title: "", description: "", discount_pct: 10, code: "", is_active: true, starts_at: "", ends_at: "" });

function OffersAdmin() {
  const qc = useQueryClient();
  const fetchAll = useServerFn(getAdminCatalog);
  const save = useServerFn(upsertOffer);
  const del = useServerFn(deleteOffer);
  const { data } = useQuery({ queryKey: ["admin", "catalog"], queryFn: () => fetchAll() });
  const [editing, setEditing] = useState<OfferDraft | null>(null);

  const saveMut = useMutation({
    mutationFn: (d: OfferDraft) => save({ data: {
      id: d.id, title: d.title, description: d.description || null, discount_pct: d.discount_pct,
      code: d.code || null, is_active: d.is_active,
      starts_at: d.starts_at ? new Date(d.starts_at).toISOString() : null,
      ends_at: d.ends_at ? new Date(d.ends_at).toISOString() : null,
    }}),
    onSuccess: () => { toast.success("Offer saved"); setEditing(null); qc.invalidateQueries({ queryKey: ["admin", "catalog"] }); qc.invalidateQueries({ queryKey: ["public", "catalog"] }); },
    onError: (e: any) => toast.error(e.message),
  });
  const delMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => { toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["admin", "catalog"] }); qc.invalidateQueries({ queryKey: ["public", "catalog"] }); },
  });

  const cls = "rounded-lg border border-amber-200 px-3 py-2 text-sm w-full bg-white focus:outline-none focus:ring-2 focus:ring-amber-500";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="font-serif text-3xl text-amber-900">Offers</h2>
        <button onClick={() => setEditing(blank())} className="inline-flex items-center gap-2 rounded-xl bg-amber-800 text-white px-4 py-2.5"><Plus className="w-4 h-4" /> New offer</button>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {data?.offers.length === 0 && <div className="col-span-full rounded-2xl bg-white border border-amber-200 p-10 text-center text-amber-800/70">No offers yet.</div>}
        {data?.offers.map((o) => (
          <div key={o.id} className="rounded-2xl bg-white border border-amber-200 p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-medium text-amber-900">{o.title}</h3>
                {o.code && <code className="text-xs bg-amber-100 px-2 py-0.5 rounded mt-1 inline-block">{o.code}</code>}
              </div>
              <div className="text-2xl font-bold text-amber-700">{o.discount_pct}%</div>
            </div>
            {o.description && <p className="text-sm text-amber-800/80 mt-2">{o.description}</p>}
            <div className="flex gap-2 mt-3">
              <button onClick={() => setEditing({
                id: o.id, title: o.title, description: o.description ?? "", discount_pct: Number(o.discount_pct), code: o.code ?? "",
                is_active: o.is_active, starts_at: o.starts_at ? o.starts_at.slice(0, 16) : "", ends_at: o.ends_at ? o.ends_at.slice(0, 16) : "",
              })} className="flex-1 rounded-lg bg-amber-100 text-amber-900 py-1.5 text-sm hover:bg-amber-200">Edit</button>
              <button onClick={() => confirm(`Delete ${o.title}?`) && delMut.mutate(o.id)} className="rounded-lg bg-rose-50 text-rose-700 px-3 py-1.5 text-sm"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4" onClick={() => setEditing(null)}>
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between"><h3 className="font-serif text-2xl text-amber-900">{editing.id ? "Edit" : "New"} offer</h3><button onClick={() => setEditing(null)}><X className="w-4 h-4" /></button></div>
            <input placeholder="Title" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className={cls} />
            <textarea placeholder="Description" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className={cls} rows={2} />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" placeholder="Discount %" value={editing.discount_pct} onChange={(e) => setEditing({ ...editing, discount_pct: Number(e.target.value) })} className={cls} />
              <input placeholder="Code (optional)" value={editing.code} onChange={(e) => setEditing({ ...editing, code: e.target.value.toUpperCase() })} className={cls} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs text-amber-800">Starts<input type="datetime-local" value={editing.starts_at} onChange={(e) => setEditing({ ...editing, starts_at: e.target.value })} className={cls} /></label>
              <label className="text-xs text-amber-800">Ends<input type="datetime-local" value={editing.ends_at} onChange={(e) => setEditing({ ...editing, ends_at: e.target.value })} className={cls} /></label>
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} /> Active</label>
            <button disabled={saveMut.isPending} onClick={() => saveMut.mutate(editing)} className="w-full rounded-xl bg-amber-800 text-white py-2.5">Save offer</button>
          </div>
        </div>
      )}
    </div>
  );
}
