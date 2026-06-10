import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { getAdminCatalog, upsertCategory, deleteCategory } from "@/lib/catalog.functions";

export const Route = createFileRoute("/_authenticated/admin/categories")({
  component: CategoriesAdmin,
});

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-");

function CategoriesAdmin() {
  const qc = useQueryClient();
  const fetchAll = useServerFn(getAdminCatalog);
  const save = useServerFn(upsertCategory);
  const del = useServerFn(deleteCategory);
  const { data } = useQuery({ queryKey: ["admin", "catalog"], queryFn: () => fetchAll() });
  const [name, setName] = useState("");

  const saveMut = useMutation({
    mutationFn: (n: string) => save({ data: { name: n, slug: slugify(n), sort_order: (data?.categories.length ?? 0) + 1 } }),
    onSuccess: () => { toast.success("Category added"); setName(""); qc.invalidateQueries({ queryKey: ["admin", "catalog"] }); },
    onError: (e: any) => toast.error(e.message),
  });
  const delMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => { toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["admin", "catalog"] }); },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="space-y-5">
      <h2 className="font-serif text-3xl text-amber-900">Categories</h2>
      <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) saveMut.mutate(name.trim()); }} className="flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New category name…" className="flex-1 rounded-xl border border-amber-200 px-4 py-2.5" />
        <button className="inline-flex items-center gap-1 rounded-xl bg-amber-800 text-white px-4 py-2.5"><Plus className="w-4 h-4" /> Add</button>
      </form>
      <div className="rounded-2xl bg-white border border-amber-200 divide-y divide-amber-100">
        {data?.categories.length === 0 && <div className="p-6 text-center text-amber-800/70">No categories yet.</div>}
        {data?.categories.map((c) => (
          <div key={c.id} className="flex items-center justify-between p-4">
            <div>
              <div className="font-medium text-amber-900">{c.name}</div>
              <div className="text-xs text-amber-800/70">/{c.slug}</div>
            </div>
            <button onClick={() => confirm(`Delete ${c.name}?`) && delMut.mutate(c.id)} className="text-rose-600 hover:bg-rose-50 p-2 rounded-lg"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
