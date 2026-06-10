import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X, Truck, CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { useCart, FREE_DELIVERY_OVER } from "@/lib/cart";
import { WHATSAPP_PRIMARY } from "@/lib/whatsapp";
import { submitOrder } from "@/lib/orders.functions";
import { WhatsAppIcon } from "./ProductCard";

export function CartDrawer() {
  const { items, isOpen, close, inc, dec, remove, subtotal, delivery, total, count, clear } = useCart();
  const [stage, setStage] = useState<"cart" | "checkout" | "success">("cart");
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [saving, setSaving] = useState(false);
  const saveOrder = useServerFn(submitOrder);

  useEffect(() => {
    if (!isOpen) setTimeout(() => setStage("cart"), 300);
  }, [isOpen]);

  const buildMessage = () => {
    const lines = items.map((i) => `• ${i.name} (${i.size}) × ${i.qty} — ₹${i.price * i.qty}`).join("\n");
    return `Hello 80's Aunty's Kitchen,\n\nI would like to place an order.\n\nProducts:\n${lines}\n\nSubtotal: ₹${subtotal}\nDelivery: ${delivery === 0 ? "FREE" : `₹${delivery}`}\nTotal Amount: ₹${total}\n\nCustomer Name: ${form.name || "—"}\nPhone: ${form.phone || "—"}\nAddress: ${form.address || "—"}`;
  };

  const openWhatsApp = () => {
    const url = `https://wa.me/${WHATSAPP_PRIMARY}?text=${encodeURIComponent(buildMessage())}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const persistOrder = async () => {
    if (items.length === 0) return false;
    try {
      await saveOrder({
        data: {
          customer_name: form.name,
          phone: form.phone,
          address: form.address,
          items: items.map((i) => ({
            id: i.id, name: i.name, size: i.size, price: i.price, qty: i.qty, image: i.image ?? null,
          })),
          subtotal, delivery, total,
        },
      });
      return true;
    } catch (e: any) {
      toast.error(e?.message ?? "Could not save order");
      return false;
    }
  };

  const orderViaWhatsApp = async () => {
    if (!form.name || !form.phone || !form.address) {
      toast.error("Please fill in name, phone & address");
      return;
    }
    setSaving(true);
    const ok = await persistOrder();
    setSaving(false);
    if (!ok) return;
    openWhatsApp();
  };

  const placeOrder = async () => {
    if (!form.name || !form.phone || !form.address) {
      toast.error("Please fill in name, phone & address");
      return;
    }
    setSaving(true);
    const ok = await persistOrder();
    setSaving(false);
    if (!ok) return;
    openWhatsApp();
    setStage("success");
    setTimeout(() => { clear(); setForm({ name: "", phone: "", address: "" }); }, 400);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="ovl"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={close}
            className="fixed inset-0 z-[60] bg-maroon-deep/40 backdrop-blur-sm"
          />
          <motion.aside
            key="drawer"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 280 }}
            className="fixed top-0 right-0 bottom-0 z-[70] w-full sm:max-w-md bg-ivory shadow-2xl flex flex-col"
            role="dialog" aria-label="Shopping cart"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-gold/30 flex items-center justify-between bg-gradient-to-br from-cream to-ivory">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full gold-border grid place-items-center">
                  <ShoppingBag className="w-4 h-4 text-maroon-deep" />
                </div>
                <div>
                  <div className="font-display text-xl text-maroon-deep leading-none">
                    {stage === "checkout" ? "Checkout" : stage === "success" ? "Order Sent" : "Your Cart"}
                  </div>
                  <div className="text-[0.65rem] uppercase tracking-[0.2em] text-gold mt-1">
                    {stage === "cart" ? `${count} item${count === 1 ? "" : "s"}` : stage === "checkout" ? "Complete your details" : "Thank you"}
                  </div>
                </div>
              </div>
              <button onClick={close} aria-label="Close" className="w-9 h-9 rounded-full hover:bg-maroon-deep/5 grid place-items-center">
                <X className="w-4 h-4 text-maroon-deep" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {stage === "success" ? (
                <div className="h-full flex flex-col items-center justify-center text-center gap-4 py-10">
                  <CheckCircle2 className="w-16 h-16 text-gold" />
                  <h3 className="font-display text-2xl text-maroon-deep">Order placed on WhatsApp</h3>
                  <p className="text-sm text-maroon-deep/70 max-w-xs">
                    We've opened WhatsApp with your order. Our team will confirm shortly.
                  </p>
                  <button onClick={close} className="mt-4 rounded-full px-6 py-3 bg-maroon-deep text-ivory text-sm">
                    Continue shopping
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-10">
                  <div className="w-20 h-20 rounded-full bg-gold/15 grid place-items-center">
                    <ShoppingBag className="w-8 h-8 text-maroon-deep/50" />
                  </div>
                  <h3 className="font-display text-xl text-maroon-deep">Your cart is empty</h3>
                  <p className="text-sm text-maroon-deep/60">Add a jar or sweet to begin.</p>
                  <button onClick={close} className="mt-3 rounded-full px-5 py-2.5 gold-border text-maroon-deep text-sm">
                    Browse catalog
                  </button>
                </div>
              ) : stage === "cart" ? (
                <ul className="space-y-3">
                  <AnimatePresence initial={false}>
                    {items.map((i) => (
                      <motion.li
                        key={i.id}
                        layout
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 40 }}
                        transition={{ duration: 0.25 }}
                        className="glass-card rounded-2xl p-3 flex gap-3"
                      >
                        <img src={i.image} alt={i.name} className="w-20 h-20 rounded-xl object-cover" />
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between gap-2">
                            <div className="min-w-0">
                              <div className="font-display text-base text-maroon-deep truncate">{i.name}</div>
                              <div className="text-[0.7rem] uppercase tracking-[0.18em] text-gold">{i.size}</div>
                            </div>
                            <button onClick={() => remove(i.id)} aria-label="Remove" className="text-maroon-deep/50 hover:text-maroon">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <div className="flex items-center rounded-full border border-gold/40 bg-ivory">
                              <button onClick={() => dec(i.id)} aria-label={`Decrease quantity of ${i.name}`} className="w-7 h-7 grid place-items-center text-maroon-deep hover:bg-gold/15 rounded-l-full">
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-7 text-center font-price font-semibold text-sm text-maroon-deep">{i.qty}</span>
                              <button onClick={() => inc(i.id)} aria-label={`Increase quantity of ${i.name}`} className="w-7 h-7 grid place-items-center text-maroon-deep hover:bg-gold/15 rounded-r-full">
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="font-price font-semibold text-maroon-deep text-lg">₹{i.price * i.qty}</div>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>

                  <div className="mt-4 rounded-2xl bg-gold/10 border border-gold/30 p-3 flex items-center gap-2 text-xs text-maroon-deep">
                    <Truck className="w-4 h-4 text-gold" />
                    {subtotal >= FREE_DELIVERY_OVER ? (
                      <span>You've unlocked <b>FREE delivery</b>.</span>
                    ) : (
                      <span>Add <b>₹{FREE_DELIVERY_OVER - subtotal}</b> more for FREE delivery.</span>
                    )}
                  </div>
                </ul>
              ) : (
                /* checkout */
                <div className="space-y-4">
                  <Field label="Customer Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="Your full name" />
                  <Field label="Phone Number" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} placeholder="+91 …" type="tel" />
                  <Field label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} placeholder="House, street, city, pincode" multiline />

                  <div className="glass-card rounded-2xl p-4">
                    <div className="text-[0.65rem] uppercase tracking-[0.22em] text-gold mb-3">Order Summary</div>
                    <ul className="space-y-1.5 text-sm text-maroon-deep">
                      {items.map((i) => (
                        <li key={i.id} className="flex justify-between gap-3">
                          <span className="truncate">{i.name} <span className="text-maroon-deep/50">({i.size}) × {i.qty}</span></span>
                          <span className="font-price font-semibold">₹{i.price * i.qty}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {/* Footer / totals */}
            {stage !== "success" && items.length > 0 && (
              <div className="border-t border-gold/30 bg-cream/60 px-5 py-4 space-y-3">
                <Row label="Subtotal" value={`₹${subtotal}`} />
                <Row label="Delivery" value={delivery === 0 ? "FREE" : `₹${delivery}`} muted={delivery === 0} />
                <div className="flex items-baseline justify-between pt-2 border-t border-gold/30">
                  <span className="font-display text-lg text-maroon-deep">Total</span>
                  <span className="font-price text-2xl font-semibold text-maroon-deep">₹{total}</span>
                </div>

                {stage === "cart" ? (
                  <button
                    onClick={() => setStage("checkout")}
                    className="w-full rounded-2xl py-3.5 bg-gradient-to-r from-maroon-deep to-maroon text-ivory font-medium shadow-luxe hover:shadow-gold transition-all hover:-translate-y-0.5"
                  >
                    Proceed to Checkout
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={orderViaWhatsApp}
                      disabled={saving}
                      className="rounded-2xl py-3 bg-[#25D366] text-white font-medium flex items-center justify-center gap-2 hover:opacity-90 transition disabled:opacity-60"
                    >
                      <WhatsAppIcon className="w-4 h-4" /> WhatsApp
                    </button>
                    <button
                      onClick={placeOrder}
                      disabled={saving}
                      className="rounded-2xl py-3 bg-gradient-to-r from-maroon-deep to-maroon text-ivory font-medium shadow-luxe disabled:opacity-60"
                    >
                      {saving ? "Saving…" : "Place Order"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-maroon-deep/70">{label}</span>
      <span className={`font-price font-semibold ${muted ? "text-gold" : "text-maroon-deep"}`}>{value}</span>
    </div>
  );
}

function Field({
  label, value, onChange, placeholder, type = "text", multiline,
}: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string; multiline?: boolean }) {
  const common = "w-full rounded-2xl border border-gold/40 bg-ivory px-4 py-3 text-sm text-maroon-deep placeholder:text-maroon-deep/40 focus:outline-none focus:border-maroon-deep transition";
  return (
    <label className="block">
      <span className="text-[0.65rem] uppercase tracking-[0.22em] text-gold">{label}</span>
      {multiline ? (
        <textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${common} mt-1.5 resize-none`} />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${common} mt-1.5`} />
      )}
    </label>
  );
}
