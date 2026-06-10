import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type CartItem = {
  id: string; // `${name}__${size}`
  name: string;
  size: string;
  price: number;
  qty: number;
  image: string;
};

type CartCtx = {
  items: CartItem[];
  count: number;
  subtotal: number;
  delivery: number;
  total: number;
  isOpen: boolean;
  lastAddedAt: number;
  open: () => void;
  close: () => void;
  toggle: () => void;
  addItem: (i: Omit<CartItem, "qty" | "id"> & { qty?: number }) => void;
  inc: (id: string) => void;
  dec: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const STORAGE_KEY = "ak-cart-v1";
const FREE_DELIVERY_OVER = 999;
const DELIVERY_FEE = 80;

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [lastAddedAt, setLastAddedAt] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch {}
  }, [items, hydrated]);

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
  const total = subtotal + delivery;

  const value = useMemo<CartCtx>(() => ({
    items, count, subtotal, delivery, total, isOpen, lastAddedAt,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    toggle: () => setIsOpen((v) => !v),
    addItem: ({ name, size, price, image, qty = 1 }) => {
      const id = `${name}__${size}`;
      setItems((prev) => {
        const existing = prev.find((p) => p.id === id);
        if (existing) return prev.map((p) => p.id === id ? { ...p, qty: p.qty + qty } : p);
        return [...prev, { id, name, size, price, image, qty }];
      });
      setLastAddedAt(Date.now());
    },
    inc: (id) => setItems((prev) => prev.map((p) => p.id === id ? { ...p, qty: p.qty + 1 } : p)),
    dec: (id) => setItems((prev) => prev.flatMap((p) => p.id === id ? (p.qty <= 1 ? [] : [{ ...p, qty: p.qty - 1 }]) : [p])),
    remove: (id) => setItems((prev) => prev.filter((p) => p.id !== id)),
    clear: () => setItems([]),
  }), [items, count, subtotal, delivery, total, isOpen, lastAddedAt]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCart must be used within CartProvider");
  return v;
}

export { FREE_DELIVERY_OVER, DELIVERY_FEE };
