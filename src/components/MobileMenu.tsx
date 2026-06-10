import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Home, ShoppingBag, Image, MessageSquareQuote, ArrowRight } from "lucide-react";

const links = [
  { label: "Home", href: "#top", icon: Home },
  { label: "Catalog", href: "#catalog", icon: ShoppingBag },
  { label: "Gallery", href: "#gallery", icon: Image },
  { label: "Feedback", href: "#feedback", icon: MessageSquareQuote },
];

export function MobileMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const handleLinkClick = () => setOpen(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className="md:hidden relative inline-flex items-center justify-center w-10 h-10 rounded-full gold-border text-maroon-deep hover:bg-gold/15 transition"
      >
        <Menu className="w-5 h-5" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {/* Backdrop */}
            <motion.div
              className="absolute inset-0 bg-maroon-deep/40 backdrop-blur-sm"
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            {/* Drawer panel */}
            <motion.div
              className="absolute top-0 right-0 bottom-0 w-[min(85vw,360px)] bg-gradient-to-b from-ivory via-cream to-ivory flex flex-col"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
            >
              {/* Decorative top border */}
              <div className="h-1 w-full bg-gradient-to-r from-gold via-gold-soft to-gold shrink-0" />

              {/* Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-gold/30">
                <span className="font-display text-xl text-maroon-deep tracking-tight">
                  Menu
                </span>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="w-10 h-10 rounded-full gold-border text-maroon-deep hover:bg-gold/15 transition grid place-items-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Links */}
              <nav className="flex-1 px-6 py-8 flex flex-col gap-2">
                {links.map((link, i) => (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    onClick={handleLinkClick}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.08 + i * 0.07, duration: 0.35 }}
                    className="group flex items-center gap-4 rounded-2xl px-4 py-4 text-maroon-deep hover:bg-gold/10 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold to-gold-soft grid place-items-center flex-shrink-0 shadow-sm">
                      <link.icon className="w-5 h-5 text-maroon-deep" />
                    </div>
                    <span className="font-display text-lg">{link.label}</span>
                    <ArrowRight className="w-4 h-4 ml-auto text-gold opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </motion.a>
                ))}
              </nav>

              {/* Bottom CTA */}
              <div className="px-6 pb-8 pt-2">
                <motion.a
                  href="#catalog"
                  onClick={handleLinkClick}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.4 }}
                  className="flex items-center justify-center gap-2 rounded-full px-6 py-3.5 bg-gradient-to-r from-maroon-deep to-maroon text-ivory font-medium text-sm shadow-luxe"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Explore Collection
                </motion.a>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.55 }}
                  className="text-center mt-4 text-[0.65rem] uppercase tracking-[0.2em] text-maroon-deep/50"
                >
                  80's Aunty's Kitchen
                </motion.p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
