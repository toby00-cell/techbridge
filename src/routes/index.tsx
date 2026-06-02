import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/site-header";
import { CourseCard } from "@/components/course-card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Award, BarChart3, PlayCircle, Search, Check, Star, Mail, Send } from "lucide-react";

export const Route = createFileRoute("/")({ component: Index });

const CATEGORY_IMAGES: Record<string, string> = {
  "frontend-development": "https://images.unsplash.com/photo-1547658719-da2b51169166?w=400&q=80",
  "backend-development":  "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400&q=80",
  "data-analysis":        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&q=80",
  "ui-ux-design":         "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&q=80",
  "ai-machine-learning":  "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=400&q=80",
  "video-editing":        "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=400&q=80",
  "graphics-design":      "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=400&q=80",
};

function Index() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSent, setNewsletterSent] = useState(false);

  const { data: categories } = useQuery({
    queryKey: ["categories-priced"],
    queryFn: async () =>
      (await supabase.from("categories").select("*, courses(id, price)").order("sort_order")).data ?? [],
  });

  const { data: featured } = useQuery({
    queryKey: ["featured-courses"],
    queryFn: async () =>
      (await supabase.from("courses").select("*, lessons(youtube_id)").eq("published", true).order("created_at", { ascending: false }).limit(6)).data ?? [],
  });

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/courses", search: { q } as any });
  };

  return (
    <div className="min-h-screen">

      {/* Promo banner */}
      <div className="bg-primary text-primary-foreground text-center text-sm font-semibold py-2.5 px-4">
        Limited Time Offer — Enjoy 30% OFF your first course
      </div>

      <SiteHeader />

      {/* ── Hero ── */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-accent/40 px-3 py-1 text-xs font-semibold">
              <span className="h-2 w-2 rounded-full bg-foreground" /> No. 1 modern tech learning hub
            </div>
            <h1 className="mt-5 text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Where learning meets innovation. Unleash your potential with{" "}
              <span className="font-script text-[1.15em] text-[oklch(0.65_0.22_25)]">dynamic Courses</span>
            </h1>
            <p className="mt-6 max-w-xl text-base text-muted-foreground sm:text-lg">
              Expert instructors, flexible content, and real certificates. Ready to build skills that matter?
            </p>

            <form onSubmit={onSearch} className="mt-8 flex max-w-md items-center gap-2 rounded-full border border-border bg-card p-1.5 shadow-sm">
              <span className="pl-3 text-muted-foreground"><Search className="h-4 w-4" /></span>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="What do you want to learn today?"
                className="flex-1 bg-transparent px-1 py-2 text-sm outline-none placeholder:text-muted-foreground"
              />
              <Button type="submit" size="sm" className="rounded-full bg-foreground text-background hover:bg-foreground/90 px-5">
                Search
              </Button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1"><Check className="h-4 w-4 text-[oklch(0.65_0.18_150)]" /> 100+ learners</span>
              <span className="inline-flex items-center gap-1"><Check className="h-4 w-4 text-[oklch(0.65_0.18_150)]" /> 4.8 ★ rating</span>
              <span className="inline-flex items-center gap-1"><Check className="h-4 w-4 text-[oklch(0.65_0.18_150)]" /> Verified certificates</span>
            </div>
          </div>

          {/* Hero collage */}
          <div className="relative mx-auto h-[300px] w-full max-w-lg lg:h-[460px]">
            <div className="absolute left-0 top-6 h-56 w-44 rotate-[-6deg] overflow-hidden rounded-[2rem] bg-pop-peach shadow-xl">
              <div className="h-full w-full bg-[url('https://images.unsplash.com/photo-1573497019418-b400bb3ab074?w=400&q=80')] bg-cover bg-center" />
            </div>
            <div className="absolute right-2 top-0 h-52 w-40 rotate-[5deg] overflow-hidden rounded-[2rem] bg-pop-pink shadow-xl">
              <div className="h-full w-full bg-[url('https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400&q=80')] bg-cover bg-center" />
            </div>
            <div className="absolute bottom-0 left-10 h-56 w-44 rotate-[3deg] overflow-hidden rounded-[2rem] bg-pop-mint shadow-xl">
              <div className="h-full w-full bg-[url('https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&q=80')] bg-cover bg-center" />
            </div>
            <div className="absolute bottom-6 right-0 h-48 w-44 rotate-[-4deg] overflow-hidden rounded-[2rem] bg-pop-sky shadow-xl">
              <div className="h-full w-full bg-[url('https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80')] bg-cover bg-center" />
            </div>
            <div className="absolute left-1/2 top-2 -translate-x-1/2 rounded-xl border border-border bg-card/90 backdrop-blur-sm px-4 py-2.5 shadow-lg">
              <div className="text-xs font-bold text-foreground">20+ Courses</div>
              <div className="text-[10px] text-muted-foreground">across 7 categories</div>
            </div>
            <div className="absolute bottom-2 left-2 rounded-xl border border-border bg-card/90 backdrop-blur-sm px-4 py-2.5 shadow-lg">
              <div className="text-xs font-bold text-foreground">4.8 / 5.0</div>
              <div className="text-[10px] text-muted-foreground">average rating</div>
            </div>
            <div className="absolute right-4 top-1/2 rounded-xl border border-border bg-card/90 backdrop-blur-sm px-4 py-2.5 shadow-lg">
              <div className="text-xs font-bold text-foreground">100+ learners</div>
              <div className="text-[10px] text-muted-foreground">and growing</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trusted by ── */}
      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Trusted by learners and teams across Nigeria & beyond
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-12 gap-y-4 text-base font-bold tracking-tight text-foreground/60">
            {["Andela", "Flutterwave", "Paystack", "Interswitch", "MTN", "Kuda", "GTBank"].map((b) => (
              <span key={b}>{b}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section>
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Explore top categories</h2>
              <p className="mt-3 text-muted-foreground">One fixed price per course. Lifetime access. Real certificate.</p>
            </div>
            <Button asChild variant="ghost" className="font-semibold text-primary hover:text-primary">
              <Link to="/categories">View all <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(categories ?? []).map((c: any) => {
              const img = CATEGORY_IMAGES[c.slug];
              const price = c.courses?.[0]?.price ?? 5000;
              return (
                <Link
                  key={c.id}
                  to="/categories/$slug"
                  params={{ slug: c.slug }}
                  className="group flex flex-col rounded-xl border border-border bg-card overflow-hidden transition hover:border-primary/40 hover:shadow-lg"
                >
                  <div className="h-32 w-full overflow-hidden bg-secondary">
                    {img ? (
                      <img src={img} alt={c.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" loading="lazy" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-4xl">{c.icon ?? "📘"}</div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold leading-tight">{c.name}</h3>
                      <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                        {c.courses?.length ?? 0} courses
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
                    <div className="mt-4 flex items-end justify-between border-t border-border pt-4">
                      <div>
                        <div className="flex items-baseline gap-1.5">
                          <div className="text-xl font-bold leading-none text-foreground">
                            ₦{Number(price).toLocaleString("en-NG")}
                          </div>
                          <div className="text-sm font-medium text-muted-foreground line-through">
                           ₦{Number(price * 1.6).toLocaleString("en-NG")}
                          </div>
                        </div>
                        <div className="text-[11px] font-medium text-muted-foreground">one-time · lifetime</div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-primary transition group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Why TechBridge ── */}
      <section className="border-t border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Why TechBridge</h2>
            <p className="mt-3 text-muted-foreground">A structured, accountable way to actually finish what you start.</p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {[
              { icon: PlayCircle, title: "Curated video lessons", body: "Hand-picked content from the best tech educators in the world." },
              { icon: BarChart3, title: "Step-by-step tracking", body: "Pick up where you left off — every milestone is logged." },
              { icon: Award, title: "Real certificates", body: "Download a verifiable PDF certificate when you finish a course." },
            ].map((f) => (
              <div key={f.title} className="rounded-xl border border-border bg-card p-7">
                <div className="grid h-11 w-11 place-items-center rounded-md bg-primary/10 text-primary">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-bold">{f.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Most popular courses ── */}
      <section>
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Most popular courses</h2>
              <p className="mt-3 text-muted-foreground">Picked by thousands of learners this month.</p>
            </div>
            <Button asChild variant="ghost" className="font-semibold text-primary hover:text-primary">
              <Link to="/courses">View all <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(featured ?? []).map((c: any) => <CourseCard key={c.id} course={c} />)}
          </div>
        </div>
      </section>

      {/* ── Reviews ── */}
      <section className="border-t border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              🇳🇬 Loved by learners across Nigeria
            </div>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Real stories from our community</h2>
            <p className="mt-3 text-muted-foreground">From Lagos to Kano — learners building real skills and shipping real work.</p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { name: "Chinwe Okafor", city: "Lagos", track: "Frontend Development", quote: "I went from copy-pasting tutorials to building real React apps. The step-by-step tracker kept me showing up daily — got my first remote frontend gig in 4 months!" },
              { name: "Ibrahim Musa", city: "Abuja", track: "Data Analysis", quote: "The Power BI and Excel paths are gold. I now build dashboards for my office and even take side gigs. Best one-time payment I ever made." },
              { name: "Adaeze Nwosu", city: "Enugu", track: "Graphics Design", quote: "The Figma and Photoshop classes are practical, not boring. I redesigned my church's brand and people kept asking who did it. Confidence unlocked." },
              { name: "Tunde Bakare", city: "Ibadan", track: "Backend Development", quote: "Node.js + Postgres path is structured the way it should be. I deployed my first real API and the certificate gave my CV serious weight." },
              { name: "Fatima Yusuf", city: "Kano", track: "AI & Machine Learning", quote: "The prompt engineering and Python ML courses changed my career path. I'm now interning at an AI startup in Lagos. Worth every kobo." },
              { name: "Emeka Obi", city: "Port Harcourt", track: "Mobile Development", quote: "Flutter bootcamp was straight to the point. Built and published my first app on Play Store before finishing the path. TechBridge made it feel doable." },
            ].map((r) => (
              <figure key={r.name} className="relative flex flex-col rounded-xl border border-border bg-card p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <div className="flex items-center gap-1 text-[oklch(0.78_0.19_85)]">
                  {[0,1,2,3,4].map((i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                </div>
                <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-foreground/85">
                  "{r.quote}"
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary ring-2 ring-primary/20">
                    {r.name.split(" ").map((n: string) => n[0]).join("")}
                  </div>
                  <div>
                    <div className="text-sm font-bold">{r.name}</div>
                    <div className="text-xs text-muted-foreground">{r.track} • {r.city}</div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative overflow-hidden border-y border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6">
          <h2 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            Start learning the skills that change everything.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground">
            Join thousands of learners building real skills with structured courses and accountable progress.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="rounded-md font-semibold px-7">
              <Link to="/auth">Create free account →</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-md px-7">
              <Link to="/courses">Browse courses</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border bg-secondary/30">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-6">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
                <span className="grid h-9 w-9 place-items-center rounded-md bg-primary text-primary-foreground text-sm">Tb</span>
                TechBridge
              </div>
              <p className="mt-4 max-w-sm text-sm text-muted-foreground">
                Modern, structured tech learning for Nigerians and the world. Build real skills, earn real certificates.
              </p>
              <div className="mt-6">
                <h4 className="text-sm font-bold text-foreground">Subscribe to our newsletter</h4>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newsletterEmail) { setNewsletterSent(true); setNewsletterEmail(""); }
                  }}
                  className="mt-3 flex max-w-sm items-center gap-2 rounded-md border border-border bg-card p-1 shadow-sm"
                >
                  <span className="pl-2 text-muted-foreground"><Mail className="h-4 w-4" /></span>
                  <input
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="flex-1 bg-transparent px-1 py-2 text-sm outline-none placeholder:text-muted-foreground"
                    required
                  />
                  <Button type="submit" size="sm" className="rounded-md px-3"><Send className="h-4 w-4" /></Button>
                </form>
                {newsletterSent && <p className="mt-2 text-xs text-[oklch(0.65_0.18_150)] font-medium">Thanks for subscribing!</p>}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">Courses</h4>
              <ul className="mt-4 space-y-2 text-sm">
                <li><Link to="/courses" className="text-muted-foreground hover:text-primary">All Courses</Link></li>
                <li><Link to="/courses" search={{ q: "Frontend" } as any} className="text-muted-foreground hover:text-primary">Frontend</Link></li>
                <li><Link to="/courses" search={{ q: "Backend" } as any} className="text-muted-foreground hover:text-primary">Backend</Link></li>
                <li><Link to="/courses" search={{ q: "Data" } as any} className="text-muted-foreground hover:text-primary">Data Analysis</Link></li>
                <li><Link to="/courses" search={{ q: "AI" } as any} className="text-muted-foreground hover:text-primary">AI & ML</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">Categories</h4>
              <ul className="mt-4 space-y-2 text-sm">
                <li><Link to="/categories" className="text-muted-foreground hover:text-primary">All Categories</Link></li>
                {(categories ?? []).slice(0, 4).map((c: any) => (
                  <li key={c.id}>
                    <Link to="/categories/$slug" params={{ slug: c.slug }} className="text-muted-foreground hover:text-primary">{c.name}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">Resources</h4>
              <ul className="mt-4 space-y-2 text-sm">
                <li><Link to="/blogs" className="text-muted-foreground hover:text-primary">Blog</Link></li>
                <li><Link to="/cohorts" className="text-muted-foreground hover:text-primary">Live Cohorts</Link></li>
                <li><Link to="/premium" className="text-muted-foreground hover:text-primary">Premium</Link></li>
                <li><Link to="/support" className="text-muted-foreground hover:text-primary">Support Us</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">Company</h4>
              <ul className="mt-4 space-y-2 text-sm">
                <li><Link to="/about" className="text-muted-foreground hover:text-primary">About Us</Link></li>
                <li><Link to="/contact" className="text-muted-foreground hover:text-primary">Contact</Link></li>
                <li><Link to="/auth" className="text-muted-foreground hover:text-primary">Sign In</Link></li>
                <li><Link to="/dashboard" className="text-muted-foreground hover:text-primary">Dashboard</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
            <div>© {new Date().getFullYear()} TechBridge — Learn tech, the modern way.</div>
            <div className="flex gap-5">
              <span>Privacy</span>
              <span>Terms</span>
              <span>Cookies</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}