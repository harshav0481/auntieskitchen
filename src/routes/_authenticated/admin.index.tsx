import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAdminCatalog } from "@/lib/catalog.functions";
import { Package, Tag, BadgePercent, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const fetchAll = useServerFn(getAdminCatalog);
  const { data } = useQuery({ queryKey: ["admin", "catalog"], queryFn: () => fetchAll() });

  const stats = [
    { label: "Products", value: data?.products.length ?? "—", to: "/admin/products", icon: Package },
    { label: "Categories", value: data?.categories.length ?? "—", to: "/admin/categories", icon: Tag },
    { label: "Offers", value: data?.offers.length ?? "—", to: "/admin/offers", icon: BadgePercent },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl text-amber-900">Dashboard</h2>
        <p className="text-amber-800/70 mt-1">Manage your catalog, pricing, and promotions.</p>
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className="rounded-2xl bg-white border border-amber-200 p-5 hover:shadow-lg transition group">
            <s.icon className="w-6 h-6 text-amber-700" />
            <div className="mt-3 text-3xl font-semibold text-amber-900">{s.value}</div>
            <div className="text-sm text-amber-800/70 flex items-center gap-1 mt-1">
              Manage {s.label} <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
            </div>
          </Link>
        ))}
      </div>
      <div className="rounded-2xl bg-white border border-amber-200 p-6">
        <h3 className="font-serif text-xl text-amber-900 mb-3">Quick start</h3>
        <ol className="list-decimal list-inside text-sm text-amber-800/90 space-y-1.5">
          <li>Add categories (Sweets, Pickles…) — already seeded for you.</li>
          <li>Add products with weight-based pricing (250g, 500g, 1kg).</li>
          <li>Upload product images — they'll display on the public site.</li>
          <li>Create offers/discounts that automatically apply on product cards.</li>
        </ol>
      </div>
    </div>
  );
}
