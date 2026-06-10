import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMyRole } from "@/lib/catalog.functions";
import { supabase } from "@/integrations/supabase/client";
import { LayoutDashboard, Package, Tag, BadgePercent, Image as ImageIcon, LogOut, Home, ShoppingBag, MessageSquare } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const navigate = useNavigate();
  const fetchRole = useServerFn(getMyRole);
  const { data, isLoading, error } = useQuery({
    queryKey: ["my-role"],
    queryFn: () => fetchRole(),
    retry: false,
  });

  if (isLoading) {
    return <div className="min-h-screen grid place-items-center text-amber-800">Loading admin…</div>;
  }
  if (error || !data?.isAdmin) {
    return (
      <div className="min-h-screen grid place-items-center px-6 text-center">
        <div className="max-w-md">
          <h1 className="text-2xl font-serif text-amber-900">Admin access required</h1>
          <p className="mt-3 text-amber-800/80 text-sm">
            Your account doesn't have admin permissions. The first signed-in user can claim admin via the button below.
          </p>
          <button
            onClick={async () => {
              const { data, error } = await supabase.rpc("claim_admin_if_unowned");
              if (error) {
                alert(error.message);
              } else if (data === true) {
                window.location.reload();
              } else {
                alert("Admin role is already assigned. Ask the existing admin to grant access.");
              }
            }}
            className="mt-5 inline-flex items-center rounded-xl bg-amber-800 text-white px-5 py-2.5"
          >
            Claim admin (first user only)
          </button>
          <div className="mt-4 text-sm">
            <Link to="/" className="text-amber-700 underline">← Back to site</Link>
          </div>
        </div>
      </div>
    );
  }

  const nav = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
    { to: "/admin/feedbacks", label: "Feedback", icon: MessageSquare },
    { to: "/admin/products", label: "Products", icon: Package },
    { to: "/admin/categories", label: "Categories", icon: Tag },
    { to: "/admin/offers", label: "Offers", icon: BadgePercent },
    { to: "/admin/gallery", label: "Gallery", icon: ImageIcon },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdf6ec] to-[#f7e9cf]">
      <header className="bg-white/80 backdrop-blur border-b border-amber-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <h1 className="font-serif text-xl text-amber-900">Aunty's Kitchen — Admin</h1>
          <div className="flex items-center gap-2">
            <Link to="/" className="text-amber-800 hover:text-amber-900 p-2 rounded-lg" title="View site"><Home className="w-4 h-4" /></Link>
            <button
              onClick={async () => { await supabase.auth.signOut(); navigate({ to: "/auth" }); }}
              className="inline-flex items-center gap-1.5 text-sm text-amber-800 hover:text-amber-900 px-3 py-2 rounded-lg hover:bg-amber-100"
            >
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </div>
        </div>
        <nav className="max-w-7xl mx-auto px-4 pb-3 flex gap-2 overflow-x-auto">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.exact }}
              activeProps={{ className: "bg-amber-800 text-white" }}
              inactiveProps={{ className: "bg-white text-amber-900 hover:bg-amber-100" }}
              className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap border border-amber-200"
            >
              <n.icon className="w-4 h-4" /> {n.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
