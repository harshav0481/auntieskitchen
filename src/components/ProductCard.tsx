import { motion } from "framer-motion";
import { Heart, Minus, Plus, ShoppingBag, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Product } from "@/lib/catalog";
import { useCart } from "@/lib/cart";

const badgeStyles: Record<string, string> = {
  "Best Seller": "bg-maroon text-ivory",
  "Trending": "bg-gold text-maroon-deep",
  "Chef Recommended": "bg-maroon-deep text-gold",
  "New": "bg-ivory text-maroon-deep",
};

const WISH_KEY = "ak-wishlist-v1";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { addItem, items, inc, dec, open } = useCart();
  const [size, setSize] = useState(product.prices[0].label);
  const [qty, setQty] = useState(1);
  const [wished, setWished] = useState(false);

  useEffect(() => {
    try {
      const list: string[] = JSON.parse(sessionStorage.getItem(WISH_KEY) || "[]");
      setWished(list.includes(product.name));
    } catch {}
  }, [product.name]);

  const toggleWish = () => {
    try {
      const list: string[] = JSON.parse(sessionStorage.getItem(WISH_KEY) || "[]");
      const next = list.includes(product.name)
        ? list.filter((n) => n !== product.name)
        : [...list, product.name];
      sessionStorage.setItem(WISH_KEY, JSON.stringify(next));
      setWished(next.includes(product.name));
      toast(next.includes(product.name) ? "Saved to wishlist" : "Removed from wishlist");
    } catch {}
  };

  const selected = product.prices.find((p) => p.label === size)!;
  const id = `${product.name}__${size}`;
  const inCart = items.find((i) => i.id === id);

  const handleAdd = () => {
    addItem({ name: product.name, size: selected.label, price: selected.price, image: product.image, qty });
    toast.success("Added to Cart Successfully", {
      description: `${product.name} · ${selected.label} × ${qty}`,
      action: { label: "View", onClick: () => open() },
    });
    setQty(1);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.55, delay: (index % 4) * 0.05, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
      className="group relative glass-card rounded-[30px] overflow-hidden flex flex-col"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full grid place-items-center bg-gradient-to-br from-amber-50 to-amber-100">
            <span className="font-serif text-amber-700/60 text-sm tracking-wide px-4 text-center">{product.name}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep/45 via-transparent to-transparent" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.badge && (
            <span className={`chip ${badgeStyles[product.badge]} border-transparent shadow-sm`}>
              <Sparkles className="w-3 h-3" /> {product.badge}
            </span>
          )}
        </div>
        <button
          aria-label="Add to wishlist"
          onClick={toggleWish}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-ivory/90 backdrop-blur grid place-items-center shadow-sm hover:scale-110 transition-transform"
        >
          <Heart className={`w-4 h-4 transition-all ${wished ? "fill-maroon text-maroon" : "text-maroon-deep"}`} />
        </button>
      </div>

      <div className="p-5 flex flex-col gap-4 flex-1">
        <div>
          <h3 className="font-display text-xl text-maroon-deep leading-tight">{product.name}</h3>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed line-clamp-2">{product.description}</p>
        </div>

        {/* Size + price list */}
        <div className="space-y-1.5">
          {product.prices.map((p) => {
            const active = p.label === size;
            return (
              <button
                key={p.label}
                onClick={() => setSize(p.label)}
                className={`w-full flex items-center justify-between rounded-2xl px-4 py-2.5 border transition-all ${
                  active
                    ? "border-maroon-deep bg-maroon-deep/5"
                    : "border-gold/30 bg-ivory/50 hover:border-gold/60"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className={`w-3.5 h-3.5 rounded-full border-2 ${active ? "border-maroon-deep bg-maroon-deep" : "border-gold/50"}`} />
                  <span className="text-sm font-medium text-maroon-deep font-price">{p.label}</span>
                </span>
                <span className="font-price text-[1.25rem] font-semibold text-maroon-deep tracking-tight">
                  ₹{p.price}
                </span>
              </button>
            );
          })}
        </div>

        {/* Quantity + add to cart */}
        <div className="flex items-stretch gap-2 mt-auto">
          <div className="flex items-center rounded-2xl border border-gold/50 bg-ivory/60 overflow-hidden">
            <button
              aria-label="Decrease quantity"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="w-9 h-full grid place-items-center text-maroon-deep hover:bg-gold/15 transition"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-8 text-center font-price font-semibold text-maroon-deep">{qty}</span>
            <button
              aria-label="Increase quantity"
              onClick={() => setQty((q) => q + 1)}
              className="w-9 h-full grid place-items-center text-maroon-deep hover:bg-gold/15 transition"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={handleAdd}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl py-2.5 bg-gradient-to-r from-maroon-deep to-maroon text-ivory text-sm font-medium tracking-wide shadow-luxe hover:shadow-gold hover:-translate-y-0.5 transition-all"
          >
            <ShoppingBag className="w-4 h-4" />
            Add to Cart
          </motion.button>
        </div>

        {inCart && (
          <div className="flex items-center justify-between rounded-2xl bg-gold/15 px-3 py-2 text-xs text-maroon-deep">
            <span>In cart · {inCart.qty} × {inCart.size}</span>
            <div className="flex items-center gap-1.5">
              <button onClick={() => dec(inCart.id)} className="w-6 h-6 rounded-full bg-ivory grid place-items-center hover:bg-gold/30">
                <Minus className="w-3 h-3" />
              </button>
              <button onClick={() => inc(inCart.id)} className="w-6 h-6 rounded-full bg-ivory grid place-items-center hover:bg-gold/30">
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="pointer-events-none absolute inset-0 rounded-[30px] ring-1 ring-inset ring-gold/0 group-hover:ring-gold/60 transition-all duration-500" />
    </motion.article>
  );
}

export function WhatsAppIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M19.05 4.91A10 10 0 0 0 4.5 18.36L3 22l3.74-1.47A10 10 0 1 0 19.05 4.91Zm-7.05 15.3a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-2.22.87.88-2.16-.2-.32a8.22 8.22 0 1 1 6.04 2.94Zm4.5-6.16c-.25-.13-1.46-.72-1.69-.8-.23-.08-.39-.13-.56.13-.16.25-.64.8-.79.96-.14.17-.29.19-.54.06-.25-.13-1.05-.39-2-1.23a7.4 7.4 0 0 1-1.37-1.69c-.14-.25 0-.38.11-.5.11-.11.25-.29.37-.43.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.44-.06-.13-.56-1.35-.77-1.85-.2-.48-.41-.41-.56-.42h-.48a.92.92 0 0 0-.67.31 2.8 2.8 0 0 0-.88 2.09c0 1.23.9 2.42 1.02 2.59.13.17 1.77 2.7 4.29 3.78.6.26 1.07.42 1.43.53.6.19 1.15.16 1.58.1.48-.07 1.46-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.23-.17-.48-.3Z" />
    </svg>
  );
}
