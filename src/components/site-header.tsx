import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, LayoutDashboard, LogOut, Search, Shield } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

const EXPLORE_LINKS = [
  { label: "Courses", to: "/courses" },
  { label: "Live Cohorts", to: "/cohorts", icon: "⚡" },
  { label: "Blog", to: "/blogs" },
  { label: "Categories", to: "/categories" },
  { label: "About us", to: "/about" },
  { label: "Contact us", to: "/contact" },
  { label: "Support us", to: "/support" },
  { label: "Premium", to: "/premium" },
];

export function SiteHeader() {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    navigate({ to: "/courses", search: { q } as any });
  };

  return (
    <>
      {/* Demo disclaimer */}
      <div className="border-b border-yellow-200 bg-yellow-50 dark:border-yellow-900/50 dark:bg-yellow-950/20 py-2 px-4 text-center text-xs text-yellow-800 dark:text-yellow-400">
        🚧 This is a demo project — payments are in test mode and no real charges will be made.
      </div>

      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight shrink-0">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-primary text-primary-foreground text-sm">
              Tb
            </span>
            <span className="text-foreground">TechBridge</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 text-sm font-medium text-foreground/70 md:flex">
            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex items-center gap-1 rounded-md px-3 py-2 hover:bg-secondary hover:text-foreground transition-colors outline-none">
                Explore <ChevronDown className="h-3.5 w-3.5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                {EXPLORE_LINKS.map((l, i) => (
                  <>
                    {i === 2 && <DropdownMenuSeparator key="sep1" />}
                    {i === 4 && <DropdownMenuSeparator key="sep2" />}
                    <DropdownMenuItem key={l.to} asChild>
                      <Link to={l.to as any} className="flex items-center gap-2">
                        {l.icon && <span className="text-xs">{l.icon}</span>}
                        {l.label}
                      </Link>
                    </DropdownMenuItem>
                  </>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Link
              to="/blogs"
              className="rounded-md px-3 py-2 hover:bg-secondary hover:text-foreground transition-colors"
            >
              Blog
            </Link>

            {user && (
              <Link
                to="/dashboard"
                className="rounded-md px-3 py-2 hover:bg-secondary hover:text-foreground transition-colors"
              >
                Dashboard
              </Link>
            )}
          </nav>

          {/* Search */}
          <form
            onSubmit={onSearch}
            className="hidden flex-1 max-w-xs items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1.5 md:flex"
          >
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search courses..."
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </form>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {isAdmin && (
              <Button asChild variant="ghost" size="sm">
                <Link to="/admin">
                  <Shield className="h-4 w-4" /> Admin
                </Link>
              </Button>
            )}
            {user ? (
              <>
                <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                  <Link to="/dashboard">
                    <LayoutDashboard className="h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" onClick={signOut}>
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/auth">Sign in</Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90 font-semibold px-5"
                >
                  <Link to="/auth">Get started →</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>
    </>
  );
}