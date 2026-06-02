import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/site-header";
import { Check } from "lucide-react";

export const Route = createFileRoute("/categories/")({ component: CategoriesIndex });

const POP_BG = ["bg-pop-pink", "bg-pop-mint", "bg-pop-peach", "bg-pop-sky", "bg-pop-cream"];

const CATEGORY_IMAGES: Record<string, string> = {
  "frontend-development": "https://images.unsplash.com/photo-1547658719-da2b51169166?w=400&q=80",
  "backend-development":  "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400&q=80",
  "data-analysis":        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&q=80",
  "ui-ux-design":         "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&q=80",
  "ai-machine-learning":  "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=400&q=80",
  "video-editing":        "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=400&q=80",
  "graphics-design":      "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=400&q=80",
};

function CategoriesIndex() {
  const { data } = useQuery({
    queryKey: ["categories-full"],
    queryFn: async () =>
      (await supabase.from("categories").select("*, courses(id, price)").order("sort_order")).data ?? [],
  });

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <h1 className="text-5xl font-black tracking-tight">
            Categories & <span className="font-script text-[1.1em] text-[oklch(0.65_0.22_25)]">Pricing</span>
          </h1>
          <p className="mt-3 text-muted-foreground">
            Choose a learning track. Each course gives you lifetime access and a certificate on completion.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(data ?? []).map((c: any, i: number) => {
            const coursePrice = c.courses?.[0]?.price ?? 5000;
            const courseCount = c.courses?.length ?? 0;
            const img = CATEGORY_IMAGES[c.slug];

            return (
              <div key={c.id} className={`flex flex-col rounded-3xl ${POP_BG[i % POP_BG.length]} overflow-hidden`}>
                {/* Image */}
                <div className="h-40 w-full overflow-hidden">
                  {img ? (
                    <img
                      src={img}
                      alt={c.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-black/10 text-5xl">
                      {c.icon ?? "📘"}
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-7">
                  <h3 className="text-xl font-bold">{c.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-foreground/70">{c.description}</p>

                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="text-4xl font-black">
                      ₦{Number(coursePrice).toLocaleString("en-NG")}
                    </span>
                    <span className="text-sm text-foreground/60">per course</span>
                  </div>
                  <div className="text-xs text-foreground/60">Lifetime access · pay once</div>

                  <ul className="mt-5 space-y-2 text-sm">
                    <li className="flex gap-2">
                      <Check className="h-4 w-4 mt-0.5 text-[oklch(0.55_0.18_150)]" />
                      {courseCount} hands-on {courseCount === 1 ? "course" : "courses"}
                    </li>
                    <li className="flex gap-2">
                      <Check className="h-4 w-4 mt-0.5 text-[oklch(0.55_0.18_150)]" />
                      Step-by-step progress tracking
                    </li>
                    <li className="flex gap-2">
                      <Check className="h-4 w-4 mt-0.5 text-[oklch(0.55_0.18_150)]" />
                      Downloadable PDF certificate
                    </li>
                    <li className="flex gap-2">
                      <Check className="h-4 w-4 mt-0.5 text-[oklch(0.55_0.18_150)]" />
                      Community reviews & ratings
                    </li>
                  </ul>

                  <Link
                    to="/categories/$slug"
                    params={{ slug: c.slug }}
                    className="mt-7 inline-flex items-center justify-center rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background transition hover:opacity-90"
                  >
                    Explore {c.name} →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}