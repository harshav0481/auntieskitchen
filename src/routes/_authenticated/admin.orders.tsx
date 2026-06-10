import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAdminOrders, updateOrderStatus, deleteOrder } from "@/lib/orders.functions";
import { Trash2, MessageCircle, Phone } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/orders")({
  component: OrdersPage,
});

type OrderItem = { id: string; name: string; size: string; qty: number; price: number };
type Order = {
  id: string;
  customer_name: string;
  phone: string;
  address: string;
  items: OrderItem[];
  subtotal: number;
  delivery: number;
  total: number;
  status: string;
  created_at: string;
};

const STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled"] as const;

function OrdersPage() {
  const fetchOrders = useServerFn(getAdminOrders);
  const setStatus = useServerFn(updateOrderStatus);
  const del = useServerFn(deleteOrder);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({ queryKey: ["admin", "orders"], queryFn: () => fetchOrders() });
  const mStatus = useMutation({
    mutationFn: (v: { id: string; status: typeof STATUSES[number] }) => setStatus({ data: v }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "orders"] }),
  });
  const mDel = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "orders"] }),
  });

  const orders = (data?.orders ?? []) as unknown as Order[];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-serif text-3xl text-amber-900">Orders</h2>
        <p className="text-amber-800/70 mt-1">All cart submissions. Update status or contact the customer.</p>
      </div>
      {isLoading ? (
        <div className="text-amber-800">Loading orders…</div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl bg-white border border-amber-200 p-8 text-center text-amber-800/70">
          No orders yet.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => {
            const waMsg = encodeURIComponent(
              `Hello ${o.customer_name}, this is Aunty's Kitchen confirming your order #${o.id.slice(0, 8)} of ₹${o.total}.`
            );
            const waPhone = o.phone.replace(/\D/g, "");
            return (
              <div key={o.id} className="rounded-2xl bg-white border border-amber-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-serif text-lg text-amber-900">{o.customer_name}</div>
                    <div className="text-xs text-amber-800/60">
                      #{o.id.slice(0, 8)} · {new Date(o.created_at).toLocaleString()}
                    </div>
                    <div className="text-sm text-amber-800/80 mt-1 flex items-center gap-3 flex-wrap">
                      <a className="inline-flex items-center gap-1 hover:underline" href={`tel:${o.phone}`}>
                        <Phone className="w-3.5 h-3.5" /> {o.phone}
                      </a>
                      <a
                        className="inline-flex items-center gap-1 text-green-700 hover:underline"
                        href={`https://wa.me/${waPhone}?text=${waMsg}`}
                        target="_blank" rel="noopener noreferrer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                      </a>
                    </div>
                    <div className="text-sm text-amber-800/80 mt-1">{o.address}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={o.status}
                      onChange={(e) => mStatus.mutate({ id: o.id, status: e.target.value as any })}
                      className="rounded-lg border border-amber-300 bg-amber-50 px-2 py-1.5 text-sm text-amber-900"
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button
                      onClick={() => { if (confirm("Delete this order?")) mDel.mutate(o.id); }}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                      aria-label="Delete order"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <ul className="mt-3 border-t border-amber-100 pt-3 space-y-1 text-sm text-amber-900">
                  {o.items.map((i, idx) => (
                    <li key={idx} className="flex justify-between gap-3">
                      <span>{i.name} <span className="text-amber-800/60">({i.size}) × {i.qty}</span></span>
                      <span className="font-semibold">₹{i.price * i.qty}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 pt-3 border-t border-amber-100 flex justify-between text-sm text-amber-900">
                  <span>Subtotal ₹{o.subtotal} · Delivery {o.delivery === 0 ? "FREE" : `₹${o.delivery}`}</span>
                  <span className="font-semibold text-lg">Total ₹{o.total}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
