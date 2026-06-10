import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Flame, Leaf, Truck, HandHeart, ChefHat, Star, Phone, MapPin, Mail, ArrowRight, ShoppingBag, Shield,
} from "lucide-react";
import heroImg from "@/assets/hero-spread.jpg";
import spicesImg from "@/assets/spices-flatlay.jpg";
import pickleMango from "@/assets/pickle-mango.jpg";
import pickleGongura from "@/assets/pickle-gongura.jpg";
import sweetLaddu from "@/assets/sweet-laddu.jpg";
import sweetGavvalu from "@/assets/sweet-gavvalu.jpg";
import logoAsset from "@/assets/logo.png.asset.json";
import { ProductCard, WhatsAppIcon } from "@/components/ProductCard";
import { waLink, WHATSAPP_PRIMARY, WHATSAPP_SECONDARY } from "@/lib/whatsapp";
import { FloatingCart } from "@/components/FloatingCart";
import { useCart } from "@/lib/cart";
import { MobileMenu } from "@/components/MobileMenu";
import { getPublicCatalog, getPublicGallery } from "@/lib/catalog.functions";
import { sweets as fallbackSweets, pickles as fallbackPickles, featured as fallbackFeatured, type Product } from "@/lib/catalog";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "80's Aunty's Kitchen — Premium Andhra Pickles & Sweets" },
      { name: "description", content: "Grandma's recipes, gourmet finish. Handcrafted Andhra pickles, traditional sweets and authentic snacks, delivered across India." },
      { property: "og:title", content: "80's Aunty's Kitchen — Premium Andhra Flavours" },
      { property: "og:description", content: "Handcrafted pickles, traditional sweets & authentic snacks delivered across India." },
      { property: "og:url", content: "https://aunty-kitchen-luxury.lovable.app/" },
      { property: "og:image", content: "https://aunty-kitchen-luxury.lovable.app" + heroImg },
      { name: "twitter:image", content: "https://aunty-kitchen-luxury.lovable.app" + heroImg },
    ],
    links: [
      { rel: "canonical", href: "https://aunty-kitchen-luxury.lovable.app/" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Inter:wght@300;400;500;600&family=Manrope:wght@500;600;700;800&family=Italianno&display=swap" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FoodEstablishment",
          name: "80's Aunty's Kitchen",
          description: "Handcrafted Andhra pickles, traditional sweets and authentic snacks.",
          url: "https://aunty-kitchen-luxury.lovable.app/",
          servesCuisine: "Andhra, South Indian",
          address: { "@type": "PostalAddress", addressRegion: "Andhra Pradesh", addressCountry: "IN" },
          telephone: WHATSAPP_PRIMARY,
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "80's Aunty's Kitchen",
          url: "https://aunty-kitchen-luxury.lovable.app/",
        }),
      },
    ],
  }),
  component: Index,
});

const stats = [
  { value: "20+", label: "Signature Products" },
  { value: "100%", label: "Homemade" },
  { value: "Pan India", label: "Delivery" },
  { value: "Heritage", label: "Recipes" },
];

const experiences = [
  { icon: ChefHat, title: "Freshly Prepared", text: "Every batch hand-cooked the day it ships." },
  { icon: HandHeart, title: "Cooked on Demand", text: "Made only after you order — never sits on a shelf." },
  { icon: Leaf, title: "No Preservatives", text: "Just oil, salt, spice — the way amma made it." },
  { icon: Flame, title: "Traditional Andhra Taste", text: "Slow-roasted spices, generations-old technique." },
  { icon: Truck, title: "Pan India Delivery", text: "From Vizag kitchens to your doorstep, sealed in care." },
];

type Feedback = { id: string; name: string; city: string | null; message: string; rating: number; created_at: string };


const fallbackGallery = [
  { src: pickleMango, h: "tall", caption: "" },
  { src: sweetLaddu, h: "short", caption: "" },
  { src: spicesImg, h: "wide", caption: "" },
  { src: pickleGongura, h: "short", caption: "" },
  { src: sweetGavvalu, h: "tall", caption: "" },
];

function useCatalogData() {
  const fetchCatalog = useServerFn(getPublicCatalog);
  const { data } = useQuery({
    queryKey: ["public", "catalog"],
    queryFn: () => fetchCatalog(),
    staleTime: 60_000,
  });

  return useMemo(() => {
    const products = data?.products ?? [];
    if (products.length === 0) {
      return { sweets: fallbackSweets, pickles: fallbackPickles, featured: fallbackFeatured, hasReal: false };
    }
    const cats = data?.categories ?? [];
    const prices = data?.prices ?? [];
    const catName = (id: string | null) => cats.find((c: any) => c.id === id)?.name?.toLowerCase() ?? "";

    const mapped: Product[] = products.map((p: any) => {
      const ps = prices
        .filter((pr: any) => pr.product_id === p.id)
        .sort((a: any, b: any) => a.weight_grams - b.weight_grams)
        .map((pr: any) => ({ label: pr.weight_label, price: Number(pr.price) }));
      const cName = catName(p.category_id);
      const category: "Sweets" | "Pickles" = cName.includes("sweet") ? "Sweets" : "Pickles";
      return {
        name: p.name,
        category,
        badge: (p.badge ?? undefined) as Product["badge"],
        description: p.description ?? "",
        image: p.signed_image_url ?? "",
        prices: ps.length ? ps : [{ label: "1 unit", price: 0 }],
      };
    });

    return {
      sweets: mapped.filter((p) => p.category === "Sweets"),
      pickles: mapped.filter((p) => p.category === "Pickles"),
      featured: mapped.filter((p) => !!p.badge).slice(0, 8),
      hasReal: true,
    };
  }, [data]);
}

function Index() {
  const [tab, setTab] = useState<"Sweets" | "Pickles">("Pickles");
  const { sweets, pickles, featured } = useCatalogData();
  const list = tab === "Sweets" ? sweets : pickles;

  return (
    <div className="min-h-screen overflow-x-hidden">
      <Nav />
      <main id="main">
        <Hero />
        <Stats />
        <Featured items={featured} />
        <Catalog tab={tab} setTab={setTab} list={list} />
        <Experience />
        <FeedbackSection />
        <Gallery />
      </main>
      <Footer />
      <FloatingWA />
      <FloatingCart />
    </div>
  );
}

function Nav() {
  return (
    <header className="fixed top-0 inset-x-0 z-50">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 mt-3 sm:mt-4">
        <div className="glass-card rounded-full px-3 sm:px-6 py-2.5 sm:py-3.5 flex items-center justify-between gap-2">
          <a href="#top" className="group flex items-center gap-2 sm:gap-3.5 relative shrink-0">
            <span className="absolute -inset-3 rounded-full bg-gradient-to-r from-gold/25 via-gold/10 to-maroon/15 blur-xl opacity-70 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            <img
              src={logoAsset.url}
              alt=""
              className="relative h-9 sm:h-12 w-auto object-contain drop-shadow-[0_4px_12px_color-mix(in_oklab,var(--maroon)_25%,transparent)] transition-transform duration-500 group-hover:scale-[1.04]"
            />
            <div className="relative flex flex-col leading-[1.05] sm:leading-[1.1]">
              <span className="font-display text-[1.05rem] sm:text-[1.65rem] md:text-[1.85rem] font-bold text-gradient-gold tracking-tight">
                80's Aunty's
              </span>
              <span className="font-display text-[0.88rem] sm:text-[1.15rem] md:text-[1.3rem] font-semibold text-maroon-deep tracking-wide sm:tracking-wider mt-px sm:mt-0.5">
                Kitchen
              </span>
            </div>
          </a>
          <nav className="hidden md:flex items-center gap-8 text-sm text-maroon-deep/80">
            <a href="#catalog" className="hover:text-maroon-deep transition">Catalog</a>
            <a href="#featured" className="hover:text-maroon-deep transition">Bestsellers</a>
            <a href="#story" className="hover:text-maroon-deep transition">Our Craft</a>
            <a href="#gallery" className="hover:text-maroon-deep transition">Gallery</a>
          </nav>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <MobileMenu />
            <NavCartButton />
            <a
              href={waLink()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-3 sm:px-5 py-2 bg-maroon-deep text-ivory text-xs sm:text-sm hover:bg-maroon transition shadow-luxe whitespace-nowrap"
            >
              <WhatsAppIcon /> <span className="hidden sm:inline">Order Now</span>
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

function NavCartButton() {
  const { count, open } = useCart();
  return (
    <button
      onClick={open}
      aria-label={`Open cart (${count} items)`}
      className="relative inline-flex items-center justify-center w-10 h-10 rounded-full gold-border text-maroon-deep hover:bg-gold/15 transition"
    >
      <ShoppingBag className="w-4 h-4" />
      {count > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-maroon-deep text-ivory text-[0.65rem] font-price font-bold grid place-items-center border-2 border-ivory">
          {count}
        </span>
      )}
    </button>
  );
}

function Hero() {
  const fetchGallery = useServerFn(getPublicGallery);
  const { data } = useQuery({
    queryKey: ["public", "gallery"],
    queryFn: () => fetchGallery(),
    staleTime: 60_000,
  });
  const heroImgs = useMemo(() => {
    const uploaded = (data?.images ?? [])
      .filter((g: any) => g.section === "hero" && g.signed_url)
      .map((g: any) => g.signed_url as string);
    const fallback = [heroImg, pickleMango, sweetLaddu, pickleGongura];
    return [0, 1, 2, 3].map((i) => uploaded[i] ?? fallback[i]);
  }, [data]);
  const [mainImg, float1, float2, float3] = heroImgs;

  return (
    <section id="top" className="relative min-h-screen pt-32 pb-20 flex items-center">
      {/* floating elements */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-24 -left-10 w-44 h-44 rounded-full overflow-hidden opacity-80 animate-float gold-border">
          <img src={float1} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute top-1/2 -right-8 w-52 h-52 rounded-full overflow-hidden opacity-80 animate-float-alt gold-border">
          <img src={float2} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute bottom-16 left-1/4 w-32 h-32 rounded-full overflow-hidden opacity-70 animate-float gold-border" style={{ animationDelay: "1.5s" }}>
          <img src={float3} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute -top-20 right-1/3 w-[420px] h-[420px] rounded-full bg-gold/20 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full bg-maroon/15 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
            className="chip mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-maroon" /> Andhra Heritage · Est. Grandma's Kitchen
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }}
            className="font-display text-5xl sm:text-6xl lg:text-7xl leading-[1.02] text-maroon-deep"
          >
            Grandma's Recipes.{" "}
            <span className="block mt-2">
              <span className="font-script text-gradient-gold text-6xl sm:text-7xl lg:text-8xl">Premium</span>{" "}
              <span className="italic">Andhra Flavours.</span>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-6 text-lg text-maroon-deep/70 max-w-xl leading-relaxed"
          >
            Handcrafted pickles, traditional sweets and authentic snacks — slow-cooked in small batches,
            sealed by hand, and delivered across India.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-9 flex flex-wrap gap-4"
          >
            <a
              href={waLink()}
              target="_blank" rel="noreferrer"
              className="group inline-flex items-center gap-3 rounded-full px-7 py-4 bg-gradient-to-r from-maroon-deep to-maroon text-ivory font-medium shadow-luxe hover:shadow-gold transition-all hover:-translate-y-0.5"
            >
              <WhatsAppIcon className="w-5 h-5" />
              Order on WhatsApp
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="#catalog"
              className="inline-flex items-center gap-3 rounded-full px-7 py-4 gold-border text-maroon-deep font-medium hover:bg-gold/15 transition"
            >
              Explore Collection
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.6 }}
            className="mt-10 flex items-center gap-4 text-sm text-maroon-deep/70"
          >
            <div className="flex -space-x-2">
              {[sweetLaddu, pickleMango, sweetGavvalu].map((s, i) => (
                <div key={i} className="w-9 h-9 rounded-full overflow-hidden border-2 border-ivory">
                  <img src={s} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <div>
              <div className="flex items-center gap-1 text-gold">
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
              </div>
              <div>Loved by 2,400+ families across India</div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: 0.2 }}
          className="lg:col-span-6 relative"
        >
          <div className="relative aspect-[4/5] rounded-[48px] overflow-hidden gold-border shadow-luxe">
            <img src={mainImg} alt="Premium Andhra pickles and sweets spread" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep/40 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 glass-card rounded-3xl p-5 flex items-center justify-between">
              <div>
                <div className="text-[0.6rem] uppercase tracking-[0.25em] text-gold">Today's Batch</div>
                <div className="font-display text-xl text-maroon-deep">Mango Avakaya · Fresh</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-maroon-deep grid place-items-center text-ivory">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </div>
          <div className="absolute -top-6 -left-6 glass-card rounded-2xl px-4 py-3 hidden md:flex items-center gap-2 animate-float">
            <Leaf className="w-4 h-4 text-gold" />
            <span className="text-xs uppercase tracking-[0.2em] text-maroon-deep">No Preservatives</span>
          </div>
          <div className="absolute -bottom-6 -right-6 glass-card rounded-2xl px-4 py-3 hidden md:flex items-center gap-2 animate-float-alt">
            <Truck className="w-4 h-4 text-gold" />
            <span className="text-xs uppercase tracking-[0.2em] text-maroon-deep">Pan India</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Stats() {
  return (
    <section className="py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="glass-card rounded-[36px] p-6 sm:p-10 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
              className="text-center"
            >
              <div className="font-display text-5xl text-gradient-gold">{s.value}</div>
              <div className="mt-2 text-xs uppercase tracking-[0.22em] text-maroon-deep/70">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SectionHeading({ eyebrow, title, accent, subtitle }: { eyebrow: string; title: string; accent?: string; subtitle?: string }) {
  return (
    <div className="text-center max-w-2xl mx-auto mb-14">
      <div className="chip mx-auto mb-5">{eyebrow}</div>
      <h2 className="font-display text-4xl sm:text-5xl text-maroon-deep leading-tight">
        {title} {accent && <span className="font-script text-gradient-gold text-5xl sm:text-6xl">{accent}</span>}
      </h2>
      {subtitle && <p className="mt-4 text-maroon-deep/70 leading-relaxed">{subtitle}</p>}
    </div>
  );
}

function Featured({ items }: { items: Product[] }) {
  return (
    <section id="featured" className="py-20 sm:py-28 relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Featured Collection"
          title="Our most"
          accent="adored"
          subtitle="Hand-picked from thousands of orders — the jars and sweets families ask for, again and again."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((p, i) => <ProductCard key={p.name + i} product={p} index={i} />)}
        </div>
      </div>
    </section>
  );
}

function Catalog({ tab, setTab, list }: { tab: "Sweets" | "Pickles"; setTab: (t: "Sweets" | "Pickles") => void; list: Product[] }) {
  return (
    <section id="catalog" className="py-20 sm:py-28 relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="The Catalog"
          title="A complete"
          accent="heirloom pantry"
          subtitle="Two traditions, one kitchen. Choose your collection — every jar and sweet is cooked to order."
        />

        <div className="flex justify-center mb-12">
          <div className="glass-card rounded-full p-1.5 inline-flex">
            {(["Pickles", "Sweets"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-6 sm:px-8 py-2.5 rounded-full text-sm font-medium tracking-wide transition-all ${
                  tab === t
                    ? "bg-maroon-deep text-ivory shadow-luxe"
                    : "text-maroon-deep/70 hover:text-maroon-deep"
                }`}
              >
                {t === "Pickles" ? "Premium Pickles" : "Traditional Sweets"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {list.map((p, i) => <ProductCard key={p.name} product={p} index={i} />)}
        </div>
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section id="story" className="py-20 sm:py-28 relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="chip mb-5">The Craft</div>
            <h2 className="font-display text-4xl sm:text-5xl text-maroon-deep leading-tight">
              No shortcuts.{" "}
              <span className="font-script text-gradient-gold text-5xl sm:text-6xl">Only patience.</span>
            </h2>
            <p className="mt-5 text-maroon-deep/70 leading-relaxed">
              Every jar begins with hand-picked produce from Andhra farms, slow-roasted spices
              ground that morning, and oil that's been warmed in copper. We don't preserve flavour —
              we protect it.
            </p>
            <div className="mt-8 grid sm:grid-cols-2 gap-3">
              {experiences.map((e, i) => (
                <motion.div
                  key={e.title}
                  initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.06 }}
                  className="glass-card rounded-2xl p-4 flex gap-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold to-gold-soft grid place-items-center flex-shrink-0">
                    <e.icon className="w-5 h-5 text-maroon-deep" />
                  </div>
                  <div>
                    <div className="font-display text-base text-maroon-deep">{e.title}</div>
                    <div className="text-xs text-maroon-deep/70 mt-0.5 leading-relaxed">{e.text}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-7 relative">
            <div className="relative aspect-[4/3] rounded-[40px] overflow-hidden gold-border shadow-luxe">
              <img src={spicesImg} alt="Andhra spices flatlay" loading="lazy" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-tr from-maroon-deep/30 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-6 -left-6 glass-card rounded-3xl p-5 max-w-[260px] hidden md:block">
              <div className="font-script text-3xl text-gradient-gold leading-none">three generations</div>
              <div className="text-xs text-maroon-deep/70 mt-2 leading-relaxed">
                of women in our kitchen, one recipe book stained with turmeric and time.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeedbackSection() {
  const { data, refetch, isLoading } = useQuery({
    queryKey: ["public", "feedbacks"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("feedbacks")
        .select("id,name,city,message,rating,created_at")
        .eq("is_approved", true)
        .order("created_at", { ascending: false })
        .limit(12);
      if (error) throw error;
      return (data ?? []) as Feedback[];
    },
    staleTime: 30_000,
  });

  const [form, setForm] = useState({ name: "", city: "", message: "", rating: 5 });
  const [submitting, setSubmitting] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [sent, setSent] = useState<null | { name: string; message: string; rating: number }>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrMsg(null);
    const name = form.name.trim();
    const city = form.city.trim();
    const message = form.message.trim();
    if (name.length < 1 || name.length > 80) return setErrMsg("Please enter your name (max 80 chars).");
    if (city.length > 80) return setErrMsg("City must be under 80 characters.");
    if (message.length < 3 || message.length > 600) return setErrMsg("Feedback must be 3–600 characters.");
    if (form.rating < 1 || form.rating > 5) return setErrMsg("Pick a rating from 1 to 5.");

    setSubmitting(true);
    const { error } = await supabase.from("feedbacks").insert({
      name, city: city || null, message, rating: form.rating,
    });
    setSubmitting(false);
    if (error) {
      setErrMsg("Could not send feedback. Please try again.");
      return;
    }
    setSent({ name, message, rating: form.rating });
    setForm({ name: "", city: "", message: "", rating: 5 });
    refetch();
  };

  const items = data ?? [];

  const waConfirmText = sent
    ? `Hi! I just left feedback on Aunty's Kitchen — ${sent.rating}/5 stars.\n\n"${sent.message}"\n\n— ${sent.name}`
    : "";

  return (
    <section id="feedback" className="py-20 sm:py-28 relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Customer Feedback"
          title="Voices from"
          accent="our customers"
          subtitle="Ordered with us? Share how it tasted. Your words help other families discover us."
        />

        <div className="grid lg:grid-cols-5 gap-8 lg:gap-10">
          {/* Feedback form or thank-you */}
          {sent ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="glass-card rounded-[30px] p-7 sm:p-9 lg:col-span-2 flex flex-col gap-5 h-fit text-center"
            >
              <div className="mx-auto w-16 h-16 rounded-full bg-gold/20 grid place-items-center">
                <HandHeart className="w-8 h-8 text-maroon-deep" />
              </div>
              <div>
                <h3 className="font-display text-3xl text-maroon-deep">Thank you, {sent.name}!</h3>
                <p className="mt-2 text-maroon-deep/70">
                  Your feedback is in. We've received it and it now appears below for other families to read.
                </p>
              </div>
              <div className="flex gap-1 text-gold justify-center">
                {Array.from({ length: 5 }).map((_, j) => (
                  <Star key={j} className={`w-5 h-5 ${j < sent.rating ? "fill-current" : "opacity-30"}`} />
                ))}
              </div>
              <div className="flex flex-col gap-3">
                <a
                  href={`https://wa.me/${WHATSAPP_PRIMARY}?text=${encodeURIComponent(waConfirmText)}`}
                  target="_blank" rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] text-white px-5 py-3 font-medium hover:opacity-90"
                >
                  <WhatsAppIcon className="w-5 h-5" /> Confirm on WhatsApp
                </a>
                <button
                  onClick={() => setSent(null)}
                  className="text-sm text-maroon-deep/70 hover:text-maroon-deep underline underline-offset-4"
                >
                  Share another feedback
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.form
              onSubmit={submit}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="glass-card rounded-[30px] p-6 sm:p-8 lg:col-span-2 flex flex-col gap-4 h-fit"
            >
              <h3 className="font-display text-2xl text-maroon-deep">Share your feedback</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  required maxLength={80}
                  aria-label="Your name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-gold/40 bg-white/70 px-4 py-3 text-maroon-deep placeholder:text-maroon-deep/40 focus:outline-none focus:border-gold"
                />
                <input
                  maxLength={80}
                  aria-label="Your city (optional)"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="City (optional)"
                  className="w-full rounded-xl border border-gold/40 bg-white/70 px-4 py-3 text-maroon-deep placeholder:text-maroon-deep/40 focus:outline-none focus:border-gold"
                />
              </div>
              <textarea
                required minLength={3} maxLength={600} rows={4}
                aria-label="Your feedback message"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="How was your order? What did you love?"
                className="w-full rounded-xl border border-gold/40 bg-white/70 px-4 py-3 text-maroon-deep placeholder:text-maroon-deep/40 focus:outline-none focus:border-gold resize-none"
              />
              <div className="flex items-center gap-2">
                <span className="text-sm text-maroon-deep/70 mr-1">Rating:</span>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n} type="button"
                    onClick={() => setForm({ ...form, rating: n })}
                    aria-label={`${n} star${n > 1 ? "s" : ""}`}
                    className="p-1"
                  >
                    <Star className={`w-6 h-6 ${n <= form.rating ? "fill-current text-gold" : "text-gold/30"}`} />
                  </button>
                ))}
              </div>
              {errMsg && <p className="text-sm text-red-700">{errMsg}</p>}
              <button
                type="submit" disabled={submitting}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-maroon-deep text-white px-5 py-3 font-medium hover:bg-maroon-deep/90 disabled:opacity-60"
              >
                {submitting ? "Sending…" : "Submit feedback"}
              </button>
            </motion.form>
          )}

          {/* Existing feedback */}
          <div className="lg:col-span-3 grid sm:grid-cols-2 gap-5 content-start">
            {isLoading && (
              <p className="text-maroon-deep/60 col-span-full">Loading feedback…</p>
            )}
            {!isLoading && items.length === 0 && (
              <p className="text-maroon-deep/60 col-span-full">Be the first to share your experience.</p>
            )}
            {items.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ duration: 0.5, delay: Math.min(i * 0.05, 0.4) }}
                className="glass-card rounded-[24px] p-5 flex flex-col gap-3"
              >
                <div className="flex gap-1 text-gold">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} className={`w-4 h-4 ${j < t.rating ? "fill-current" : "opacity-30"}`} />
                  ))}
                </div>
                <p className="font-display italic text-maroon-deep leading-snug">"{t.message}"</p>
                <div className="mt-auto pt-3 border-t border-gold/30">
                  <div className="font-medium text-maroon-deep text-sm">{t.name}</div>
                  {t.city && <div className="text-[11px] uppercase tracking-[0.2em] text-gold mt-1">{t.city}</div>}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

type GalleryItem = { src: string; h: "tall" | "short" | "wide"; caption?: string };

function Gallery() {
  const fetchGallery = useServerFn(getPublicGallery);
  const { data } = useQuery({
    queryKey: ["public", "gallery"],
    queryFn: () => fetchGallery(),
    staleTime: 60_000,
  });

  const items: GalleryItem[] = useMemo(() => {
    const real = (data?.images ?? []).filter((g: any) => g.signed_url);
    if (real.length === 0) return fallbackGallery as GalleryItem[];
    const shapes: GalleryItem["h"][] = ["tall", "short", "wide", "short", "tall"];
    return real.map((g: any, i: number) => ({
      src: g.signed_url as string,
      h: shapes[i % shapes.length],
      caption: g.caption ?? "",
    }));
  }, [data]);

  return (
    <section id="gallery" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="The Gallery"
          title="A feast for"
          accent="the eyes"
        />
        <div className="columns-2 md:columns-3 lg:columns-4 gap-4 [column-fill:_balance]">
          {items.map((g, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ duration: 0.5, delay: (i % 4) * 0.06 }}
              className={`mb-4 break-inside-avoid rounded-[28px] overflow-hidden gold-border group relative ${
                g.h === "tall" ? "aspect-[3/4]" : g.h === "wide" ? "aspect-[4/3]" : "aspect-square"
              }`}
            >
              <img src={g.src} alt={g.caption ?? ""} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              {g.caption && (
                <div className="absolute bottom-0 inset-x-0 p-3 text-ivory text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  {g.caption}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function useIsAdmin() {
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { if (!cancelled) setIsAdmin(false); return; }
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (!cancelled) setIsAdmin(!!data);
    };
    check();
    const { data: sub } = supabase.auth.onAuthStateChange(() => check());
    return () => { cancelled = true; sub.subscription.unsubscribe(); };
  }, []);
  return isAdmin;
}

function Footer() {
  const isAdmin = useIsAdmin();
  return (
    <footer className="relative mt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 pb-10">
        <div className="glass-card rounded-[40px] p-8 sm:p-12 relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-gold/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-maroon/15 blur-3xl pointer-events-none" />

          <div className="relative grid lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <div className="relative inline-flex flex-col items-start">
                <span className="absolute -inset-6 rounded-[40px] bg-gradient-to-br from-gold/20 via-ivory/40 to-maroon/10 blur-2xl pointer-events-none" />
                <div className="relative rounded-[32px] px-6 py-5 bg-gradient-to-br from-ivory/80 to-cream/60 border border-gold/40 shadow-[0_20px_60px_-30px_color-mix(in_oklab,var(--maroon-deep)_50%,transparent)]">
                  <div className="flex items-center gap-3">
                    <span aria-hidden className="text-gold text-2xl leading-none">❦</span>
                    <span className="font-script text-2xl text-maroon-deep/80">Since the 80's</span>
                    <span aria-hidden className="text-gold text-2xl leading-none">❦</span>
                  </div>
                  <img
                    src={logoAsset.url}
                    alt="80's Aunty's Kitchen — Homemade Sweets & Pickles"
                    className="mt-3 h-24 sm:h-28 w-auto object-contain drop-shadow-[0_6px_20px_color-mix(in_oklab,var(--maroon)_25%,transparent)]"
                  />
                </div>
              </div>
              <p className="mt-5 text-maroon-deep/70 max-w-md leading-relaxed">
                A small kitchen, a long memory. We cook the food our mothers cooked, and we ship it
                across India in jars worthy of a gift.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {["Freshly Prepared", "Pan India Delivery", "Traditional Andhra Recipes"].map((t) => (
                  <span key={t} className="chip">{t}</span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3">
              <div className="text-[0.65rem] uppercase tracking-[0.25em] text-gold mb-4">Explore</div>
              <ul className="space-y-3 text-maroon-deep/80">
                <li><a href="#featured" className="hover:text-maroon-deep">Bestsellers</a></li>
                <li><a href="#catalog" className="hover:text-maroon-deep">Full Catalog</a></li>
                <li><a href="#story" className="hover:text-maroon-deep">Our Craft</a></li>
                <li><a href="#gallery" className="hover:text-maroon-deep">Gallery</a></li>
                {isAdmin && (
                  <li>
                    <Link to="/admin" className="inline-flex items-center gap-1.5 text-maroon-deep font-medium hover:text-maroon">
                      <Shield className="w-3.5 h-3.5 text-gold" /> Admin Dashboard
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            <div className="lg:col-span-4">
              <div className="text-[0.65rem] uppercase tracking-[0.25em] text-gold mb-4">Reach Us</div>
              <ul className="space-y-3 text-maroon-deep/80">
                <li className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-gold" />
                  <a href={`tel:+${WHATSAPP_PRIMARY}`} className="hover:text-maroon-deep">+91 90002 56873</a>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-gold" />
                  <a href={`tel:+${WHATSAPP_SECONDARY}`} className="hover:text-maroon-deep">+91 79896 83953</a>
                </li>
                <li className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-gold" />
                  <span>Andhra Pradesh, India</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-gold" />
                  <span>80sauntyskitchen@gmail.com</span>
                </li>
              </ul>
              <a
                href={waLink()}
                target="_blank" rel="noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full px-5 py-3 bg-gradient-to-r from-maroon-deep to-maroon text-ivory text-sm shadow-luxe hover:shadow-gold transition"
              >
                <WhatsAppIcon /> Start your order
              </a>
            </div>
          </div>

          <div className="relative mt-10 pt-6 border-t border-gold/30 flex flex-wrap items-center justify-between gap-3 text-xs text-maroon-deep/60">
            <div>© {new Date().getFullYear()} 80's Aunty's Kitchen. Cooked with care.</div>
            <div className="font-script text-2xl text-gradient-gold leading-none">made with love</div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FloatingWA() {
  return (
    <a
      href={waLink()}
      target="_blank" rel="noreferrer"
      aria-label="Order on WhatsApp"
      className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-gradient-to-br from-maroon to-maroon-deep text-ivory grid place-items-center shadow-luxe hover:scale-110 transition-transform"
    >
      <WhatsAppIcon className="w-6 h-6" />
      <span className="absolute inset-0 rounded-full ring-2 ring-gold/60 animate-ping" />
    </a>
  );
}
