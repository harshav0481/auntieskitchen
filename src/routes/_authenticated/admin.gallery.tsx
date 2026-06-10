import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Upload, X, Eye, EyeOff } from "lucide-react";
import { getAdminGallery, upsertGalleryImage, deleteGalleryImage } from "@/lib/catalog.functions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/gallery")({
  component: GalleryAdmin,
});

type Section = "hero" | "pickles" | "sweets" | "preparation" | "packaging";
const SECTIONS: { key: Section; label: string }[] = [
  { key: "hero", label: "Hero (moving images)" },
  { key: "pickles", label: "Pickles" },
  { key: "sweets", label: "Sweets" },
  { key: "preparation", label: "Preparation" },
  { key: "packaging", label: "Packaging" },
];

function GalleryAdmin() {
  const qc = useQueryClient();
  const fetchAll = useServerFn(getAdminGallery);
  const save = useServerFn(upsertGalleryImage);
  const del = useServerFn(deleteGalleryImage);
  const { data, isLoading } = useQuery({ queryKey: ["admin", "gallery"], queryFn: () => fetchAll() });
  const [active, setActive] = useState<Section>("hero");
  const [uploadingFor, setUploadingFor] = useState<Section | null>(null);
  const [caption, setCaption] = useState("");

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin", "gallery"] });
    qc.invalidateQueries({ queryKey: ["public", "gallery"] });
  };

  const saveMut = useMutation({
    mutationFn: (d: any) => save({ data: d }),
    onSuccess: () => { toast.success("Saved"); refresh(); },
    onError: (e: any) => toast.error(e.message ?? "Save failed"),
  });
  const delMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => { toast.success("Removed"); refresh(); },
    onError: (e: any) => toast.error(e.message ?? "Delete failed"),
  });

  const handleUpload = async (section: Section, file: File) => {
    setUploadingFor(section);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
      const path = `gallery/${section}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("product-images").upload(path, file, { upsert: false });
      if (error) throw error;
      await saveMut.mutateAsync({
        section, image_path: path, caption: caption.trim() || null,
        sort_order: (data?.images.filter((i: any) => i.section === section).length ?? 0),
        is_active: true,
      });
      setCaption("");
    } catch (e: any) {
      toast.error(e.message ?? "Upload failed");
    } finally {
      setUploadingFor(null);
    }
  };

  const list = (data?.images ?? []).filter((g: any) => g.section === active);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-3xl text-amber-900">Gallery</h2>
        <p className="text-amber-800/70 mt-1 text-sm">Upload real photos for each section — they appear in the homepage gallery.</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {SECTIONS.map((s) => (
          <button
            key={s.key}
            onClick={() => setActive(s.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium border ${
              active === s.key ? "bg-amber-800 text-white border-amber-800" : "bg-white text-amber-900 border-amber-200 hover:bg-amber-50"
            }`}
          >
            {s.label} <span className="ml-1 opacity-60">({(data?.images ?? []).filter((g: any) => g.section === s.key).length})</span>
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-white border border-amber-200 p-4 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium text-amber-900 mb-1">Caption (optional)</label>
          <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="e.g. Hand-pounded spices" className="w-full rounded-lg border border-amber-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
        </div>
        <label className="inline-flex items-center gap-2 rounded-xl bg-amber-800 text-white px-4 py-2.5 cursor-pointer hover:bg-amber-900 disabled:opacity-50">
          <Upload className="w-4 h-4" /> {uploadingFor === active ? "Uploading…" : `Add ${SECTIONS.find(s => s.key === active)?.label} photo`}
          <input type="file" accept="image/*" hidden disabled={uploadingFor !== null} onChange={(e) => e.target.files?.[0] && handleUpload(active, e.target.files[0])} />
        </label>
      </div>

      {isLoading && <div className="text-amber-800">Loading…</div>}
      {!isLoading && list.length === 0 && (
        <div className="rounded-2xl bg-white border border-amber-200 p-10 text-center text-amber-800/70">
          No {active} photos yet. Use the button above to upload your first one.
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {list.map((g: any) => (
          <div key={g.id} className="rounded-xl overflow-hidden bg-white border border-amber-200 group relative">
            <div className="aspect-square bg-amber-50">
              {g.signed_url ? <img src={g.signed_url} alt={g.caption ?? ""} className="w-full h-full object-cover" /> : <div className="w-full h-full grid place-items-center text-amber-600 text-xs">image missing</div>}
            </div>
            {g.caption && <div className="px-2 py-1.5 text-xs text-amber-900 truncate">{g.caption}</div>}
            <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-0 group-hover:opacity-100 transition">
              <button
                title={g.is_active ? "Hide" : "Show"}
                onClick={() => saveMut.mutate({ ...g, is_active: !g.is_active })}
                className="w-7 h-7 grid place-items-center rounded-lg bg-white/95 text-amber-900 hover:bg-white shadow"
              >
                {g.is_active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>
              <button
                title="Delete"
                onClick={() => confirm("Remove this photo?") && delMut.mutate(g.id)}
                className="w-7 h-7 grid place-items-center rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 shadow"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            {!g.is_active && <span className="absolute top-1.5 left-1.5 text-[10px] uppercase tracking-wide bg-amber-900/80 text-white px-1.5 py-0.5 rounded">hidden</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
