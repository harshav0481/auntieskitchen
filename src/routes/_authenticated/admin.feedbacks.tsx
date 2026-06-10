import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAdminFeedbacks, toggleFeedbackApproval, deleteFeedback } from "@/lib/orders.functions";
import { Star, Trash2, Check, X } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/feedbacks")({
  component: FeedbacksPage,
});

type Feedback = {
  id: string;
  name: string;
  city: string | null;
  message: string;
  rating: number;
  is_approved: boolean;
  created_at: string;
};

function FeedbacksPage() {
  const fetchAll = useServerFn(getAdminFeedbacks);
  const toggle = useServerFn(toggleFeedbackApproval);
  const del = useServerFn(deleteFeedback);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({ queryKey: ["admin", "feedbacks"], queryFn: () => fetchAll() });
  const mToggle = useMutation({
    mutationFn: (v: { id: string; is_approved: boolean }) => toggle({ data: v }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "feedbacks"] }),
  });
  const mDel = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "feedbacks"] }),
  });

  const list = (data?.feedbacks ?? []) as Feedback[];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-serif text-3xl text-amber-900">Customer Feedback</h2>
        <p className="text-amber-800/70 mt-1">All submitted feedback. Approve to display on the public site.</p>
      </div>
      {isLoading ? (
        <div className="text-amber-800">Loading…</div>
      ) : list.length === 0 ? (
        <div className="rounded-2xl bg-white border border-amber-200 p-8 text-center text-amber-800/70">
          No feedback yet.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {list.map((f) => (
            <div key={f.id} className="rounded-2xl bg-white border border-amber-200 p-4">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <div className="font-serif text-lg text-amber-900">{f.name}</div>
                  <div className="text-xs text-amber-800/60">
                    {f.city ? `${f.city} · ` : ""}{new Date(f.created_at).toLocaleString()}
                  </div>
                  <div className="flex mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < f.rating ? "fill-amber-500 text-amber-500" : "text-amber-200"}`} />
                    ))}
                  </div>
                </div>
                <span className={`text-[10px] uppercase tracking-wider px-2 py-1 rounded-full ${f.is_approved ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                  {f.is_approved ? "Approved" : "Pending"}
                </span>
              </div>
              <p className="mt-3 text-sm text-amber-900/90 whitespace-pre-wrap">{f.message}</p>
              <div className="mt-3 pt-3 border-t border-amber-100 flex gap-2">
                <button
                  onClick={() => mToggle.mutate({ id: f.id, is_approved: !f.is_approved })}
                  className="inline-flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 hover:bg-amber-200"
                >
                  {f.is_approved ? <><X className="w-3.5 h-3.5" /> Unapprove</> : <><Check className="w-3.5 h-3.5" /> Approve</>}
                </button>
                <button
                  onClick={() => { if (confirm("Delete this feedback?")) mDel.mutate(f.id); }}
                  className="inline-flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
