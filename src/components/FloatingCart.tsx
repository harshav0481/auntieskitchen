import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";

export function FloatingCart() {
  const { count, open, lastAddedAt, isOpen } = useCart();
  const [shake, setShake] = useState(0);

  useEffect(() => {
    if (lastAddedAt) setShake((s) => s + 1);
  }, [lastAddedAt]);

  if (isOpen) return null;

  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.button
          key="fc"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: "spring", damping: 18, stiffness: 280 }}
          onClick={open}
          aria-label={`Open cart (${count} items)`}
          className="fixed bottom-24 right-6 z-50 group"
        >
          <motion.div
            key={shake}
            animate={{ rotate: [0, -10, 10, -6, 6, 0] }}
            transition={{ duration: 0.5 }}
            className="relative w-16 h-16 rounded-full bg-gradient-to-br from-maroon-deep to-maroon text-ivory grid place-items-center shadow-luxe group-hover:scale-110 transition-transform"
          >
            <ShoppingBag className="w-6 h-6" />
            <span className="absolute -top-1.5 -right-1.5 min-w-[24px] h-6 px-1.5 rounded-full bg-gold text-maroon-deep text-xs font-price font-bold grid place-items-center shadow-md border-2 border-ivory">
              {count}
            </span>
            <span className="absolute inset-0 rounded-full ring-2 ring-gold/50 animate-ping" />
          </motion.div>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
