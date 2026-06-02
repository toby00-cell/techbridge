import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { Shield } from "lucide-react";

export const Route = createFileRoute("/admin")({ component: AdminLayout });

const TABS = [
  { to: "/admin",            label: "Overview",   exact: true },
  { to: "/admin/categories", label: "Categories", exact: false },
  { to: "/admin/courses",    label: "Courses",    exact: false },
  { to: "/admin/blogs",      label: "Blog",       exact: false },
  { to: "/admin/cohorts",    label: "Cohorts",    exact: false },
];

function AdminLayout() {
  const { user, isAdmin, loading } = useAuth();
  const nav = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!user) nav({ to: "/auth" });
    else if (!isAdmin) nav({ to: "/" });
  }, [user, isAdmin, loading, nav]);

  if (!isAdmin) return <div className="min-h-screen"><SiteHeader /></div>;

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-accent">
          <Shield className="h-4 w-4" /> Admin
        </div>
        <h1 className="mt-2 font-display text-4xl font-bold">Control center</h1>

        <nav className="mt-6 flex gap-1 overflow-x-auto border-b border-border">
          {TABS.map((t) => (
            <Link
              key={t.to}
              to={t.to as any}
              activeOptions={{ exact: t.exact }}
              className="shrink-0 border-b-2 border-transparent px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors [&.active]:border-primary [&.active]:text-foreground"
              activeProps={{ className: "active" }}
            >
              {t.label}
            </Link>
          ))}
        </nav>

        <div className="mt-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}