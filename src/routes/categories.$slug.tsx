import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import {
  Lock, PlayCircle, CheckCircle2, Zap, Clock,
  ChevronDown, ChevronUp, Award,
} from "lucide-react";
import { initializePayment } from "@/lib/payments.functions";

export const Route = createFileRoute("/categories/$slug")({ component: CategoryPage });

const CATEGORY_IMAGES: Record<string, string> = {
  "frontend-development": "https://images.unsplash.com/photo-1547658719-da2b51169166?w=800&q=80",
  "backend-development":  "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80",
  "data-analysis":        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
  "ui-ux-design":         "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80",
  "ai-machine-learning":  "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&q=80",
  "video-editing":        "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&q=80",
  "graphics-design":      "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=800&q=80",
};

// ── Learning outcomes per category slug ──────────────────
const CATEGORY_OUTCOMES: Record<string, string[]> = {
  "frontend-development": [
    "Build responsive websites from scratch with HTML5 & CSS3",
    "Master modern JavaScript including ES6+ features",
    "Create dynamic UIs with React and Tailwind CSS",
    "Work with APIs and handle async data fetching",
    "Deploy production-ready web applications",
    "Understand component-based architecture",
  ],
  "backend-development": [
    "Build REST APIs with Node.js, Express, and Python",
    "Design and query PostgreSQL and NoSQL databases",
    "Implement secure JWT authentication and authorization",
    "Handle file uploads, middleware, and error handling",
    "Deploy backend apps to cloud platforms",
    "Integrate third-party APIs and webhooks",
  ],
  "data-analysis": [
    "Analyse data using Excel, SQL, and Power BI",
    "Write advanced SQL queries for real-world datasets",
    "Build interactive dashboards and reports",
    "Use Python (Pandas, NumPy) for data manipulation",
    "Visualise insights with Matplotlib and Seaborn",
    "Present data findings clearly to stakeholders",
  ],
  "ui-ux-design": [
    "Apply design principles: typography, colour, layout",
    "Create wireframes and prototypes in Figma",
    "Build reusable UI component libraries",
    "Conduct user research and usability testing",
    "Design for mobile and responsive breakpoints",
    "Build a professional design portfolio",
  ],
  "ai-machine-learning": [
    "Understand how AI and neural networks work",
    "Use Python, NumPy and Pandas for AI workflows",
    "Build and evaluate machine learning models",
    "Work with supervised and unsupervised learning",
    "Integrate ChatGPT and modern AI APIs into apps",
    "Deploy AI-powered applications to production",
  ],
  "video-editing": [
    "Edit professional videos with DaVinci Resolve and Premiere",
    "Master cuts, transitions, and pacing techniques",
    "Apply colour grading and audio mixing",
    "Add text, motion graphics, and visual effects",
    "Export videos optimised for YouTube and social media",
    "Complete full video projects from start to finish",
  ],
  "graphics-design": [
    "Apply core design principles (CRAP, colour, typography)",
    "Create logos and brand identities from scratch",
    "Design social media graphics with Canva and Photoshop",
    "Build and present a professional design portfolio",
    "Deliver print-ready and digital design assets",
    "Use Adobe Illustrator for vector illustration",
  ],
};

const DEFAULT_OUTCOMES = [
  "Understand core concepts from the ground up",
  "Build real-world projects for your portfolio",
  "Get hands-on with industry-standard tools",
  "Learn from structured, step-by-step video lessons",
  "Track your progress and earn verifiable certificates",
  "Join a community of learners building real skills",
];

const CATEGORY_FAQS = [
  {
    q: "Do I need prior experience to start?",
    a: "No prior experience is needed for beginner-level courses. Some courses are intermediate — check the course level badge before starting. Our learning paths are designed to take you from zero to job-ready.",
  },
  {
    q: "What do I get with category access?",
    a: "One payment unlocks every course in the category — current and future. You also get all video lessons, downloadable resources, and a certificate for each course you complete.",
  },
  {
    q: "Will I get a certificate for each course?",
    a: "Yes. A verifiable PDF certificate is issued automatically when you complete all lessons in a course. You can download and share it directly on LinkedIn or your CV.",
  },
  {
    q: "How long do I have access?",
    a: "Lifetime access. Pay once and revisit any course, any time — no subscriptions, no renewals, no hidden fees.",
  },
  {
    q: "How is payment processed?",
    a: "Payments are processed securely via Paystack. We accept Nigerian debit cards, USSD, and bank transfers. Your access is activated immediately after payment confirmation.",
  },
];

// ── FAQ item ──────────────────────────────────────────────
function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-4 text-left text-sm font-semibold hover:text-primary transition-colors"
      >
        {q}
        {open
          ? <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" />
          : <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />}
      </button>
      {open && <p className="pb-4 text-sm text-muted-foreground leading-relaxed">{a}</p>}
    </div>
  );
}

// ── Certificate preview ───────────────────────────────────
function CertificatePreview({ categoryName }: { categoryName: string }) {
  return (
    <div className="relative overflow-hidden rounded-xl border-2 border-primary/20 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 p-8 text-center shadow-inner">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-4 rounded-lg border-4 border-amber-800" />
        <div className="absolute inset-6 rounded-lg border border-amber-800" />
      </div>
      <div className="relative">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary-foreground">
          TechBridge
        </div>
        <div className="mt-3 text-xs font-semibold uppercase tracking-[0.3em] text-amber-800 dark:text-amber-400">
          Certificate of Completion
        </div>
        <div className="mt-2 text-sm text-muted-foreground">This is proudly presented to</div>
        <div className="mt-2 font-script text-3xl text-foreground">Your Name</div>
        <div className="mx-auto mt-1 h-px w-48 bg-amber-800/30" />
        <div className="mt-3 text-xs text-muted-foreground">In recognition of completing a course in</div>
        <div className="mt-1 text-sm font-bold text-foreground">{categoryName}</div>
        <div className="mt-4 flex items-center justify-center gap-6 text-[10px] text-muted-foreground">
          <div>
            <div className="font-semibold">Date</div>
            <div>Upon completion</div>
          </div>
          <Award className="h-8 w-8 text-amber-600 dark:text-amber-400" />
          <div>
            <div className="font-semibold">Verified by</div>
            <div>TechBridge</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────
function CategoryPage() {
  const { slug } = Route.useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const qc = useQueryClient();

  const { data } = useQuery({
    queryKey: ["category", slug, user?.id],
    queryFn: async () => {
      const { data: cat } = await supabase
        .from("categories")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (!cat) return { cat: null, courses: [], enrollment: null };

      const { data: courses } = await supabase
        .from("courses")
        .select("*, lessons(id)")
        .eq("category_id", cat.id)
        .eq("published", true)
        .order("sort_order");

      let enrollment = null;
      if (user) {
        const { data: e } = await supabase
          .from("enrollments")
          .select("*")
          .eq("user_id", user.id)
          .eq("category_id", cat.id)
          .maybeSingle();
        enrollment = e;
      }

      return { cat, courses: courses ?? [], enrollment };
    },
  });

  const initPay = useServerFn(initializePayment);

  const enroll = useMutation({
    mutationFn: async () => {
      if (!user) { nav({ to: "/auth" }); throw new Error("auth"); }
      const firstCourse = data?.courses?.[0];
      if (!firstCourse) throw new Error("No courses available");
      const callbackUrl = `${window.location.origin}/payment/callback`;
      const res = await initPay({ data: { courseSlug: firstCourse.slug, callbackUrl } });
      if (res.alreadyEnrolled) {
        qc.invalidateQueries({ queryKey: ["category", slug] });
        toast.success("You already have access!");
        return;
      }
      if (res.authorizationUrl) window.location.href = res.authorizationUrl;
    },
    onError: (e: any) => { if (e.message !== "auth") toast.error(e.message ?? "Payment failed"); },
  });

  if (!data?.cat) return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-4 py-20 text-center text-muted-foreground">Loading…</div>
    </div>
  );

  const { cat, courses, enrollment } = data;
  const hasAccess = !!enrollment?.paid_at;
  const img = CATEGORY_IMAGES[cat.slug];
  const price = cat.price ?? 5000;
  const totalLessons = courses.reduce((acc: number, c: any) => acc + (c.lessons?.length ?? 0), 0);
  const outcomes = CATEGORY_OUTCOMES[slug] ?? DEFAULT_OUTCOMES;

  return (
    <div className="min-h-screen">
      <SiteHeader />

      {/* ── Category hero ── */}
      <div className="relative border-b border-border">
        {img && (
          <div className="absolute inset-0 overflow-hidden">
            <img src={img} alt={cat.name} className="h-full w-full object-cover opacity-10" />
          </div>
        )}
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Link to="/categories" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                ← All categories
              </Link>
              <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">{cat.name}</h1>
              <p className="mt-3 max-w-xl text-muted-foreground">{cat.description}</p>
              <div className="mt-4 flex flex-wrap gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <PlayCircle className="h-4 w-4" /> {courses.length} courses
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" /> {totalLessons} lessons
                </span>
              </div>
            </div>

            {/* Purchase card */}
            <div className="shrink-0 rounded-2xl border border-border bg-card p-6 shadow-lg sm:w-72">
              {hasAccess ? (
                <div className="text-center">
                  <div className="inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700 dark:bg-green-950/40 dark:text-green-400">
                    <CheckCircle2 className="h-4 w-4" /> Full access
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">
                    You have access to all {courses.length} courses in this category.
                  </p>
                  <Button asChild className="mt-4 w-full">
                    <Link to="/courses/$slug/learn" params={{ slug: courses[0]?.slug }}>
                      Continue learning →
                    </Link>
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <Zap className="h-3.5 w-3.5 text-primary" /> Full category access
                  </div>
                  <div className="mt-2 text-3xl font-black">
                    ₦{Number(price).toLocaleString("en-NG")}
                  </div>
                  <div className="text-xs text-muted-foreground">One-time · Lifetime access</div>
                  <Button className="mt-4 w-full" onClick={() => enroll.mutate()} disabled={enroll.isPending}>
                    {!user
                      ? "Sign in to get access"
                      : enroll.isPending
                        ? "Redirecting…"
                        : `Get all ${courses.length} courses`
                    }
                  </Button>
                  <ul className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                    <li className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" /> All {courses.length} courses unlocked</li>
                    <li className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" /> {totalLessons} video lessons</li>
                    <li className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" /> Certificate per course</li>
                    <li className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" /> Lifetime access</li>
                    <li className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" /> Secure payment via Paystack</li>
                  </ul>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Main content ── */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[1fr_360px]">

          {/* ── Left column ── */}
          <div>

            {/* What you'll learn */}
            <div className="rounded-xl border border-border bg-secondary/30 p-6">
              <h2 className="font-display text-2xl font-semibold">What you'll learn</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Skills you'll gain across all courses in {cat.name}
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {outcomes.map((o) => (
                  <div key={o} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{o}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Courses grid */}
            <div className="mt-10">
              <h2 className="text-2xl font-bold">
                {courses.length} courses in {cat.name}
              </h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {courses.map((c: any) => {
                  const thumb = c.thumbnail_url ?? (c.lessons?.[0]?.youtube_id
                    ? `https://i.ytimg.com/vi/${c.lessons[0].youtube_id}/hqdefault.jpg`
                    : null);
                  return (
                    <Link
                      key={c.id}
                      to="/courses/$slug"
                      params={{ slug: c.slug }}
                      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition hover:border-primary/40 hover:shadow-md"
                    >
                      <div className="aspect-video overflow-hidden bg-secondary relative">
                        {thumb ? (
                          <img src={thumb} alt={c.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" loading="lazy" />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <PlayCircle className="h-10 w-10 text-muted-foreground" />
                          </div>
                        )}
                        {!hasAccess && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                            <Lock className="h-8 w-8 text-white" />
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="rounded-full text-xs">{c.level}</Badge>
                          <span className="text-xs text-muted-foreground">{c.lessons?.length ?? 0} lessons</span>
                        </div>
                        <h3 className="mt-2 font-bold leading-snug group-hover:text-primary transition-colors">
                          {c.title}
                        </h3>
                        {c.subtitle && (
                          <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{c.subtitle}</p>
                        )}
                        <div className="mt-4 pt-3 border-t border-border">
                          {hasAccess ? (
                            <span className="text-sm font-semibold text-primary">Start learning →</span>
                          ) : (
                            <span className="text-sm text-muted-foreground flex items-center gap-1">
                              <Lock className="h-3.5 w-3.5" /> Included in category access
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Certificate preview */}
            <div className="mt-12">
              <h2 className="font-display text-2xl font-semibold">Certificate of completion</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Finish any course in this category and earn a verifiable certificate you can share on LinkedIn and your CV.
              </p>
              <div className="mt-4">
                <CertificatePreview categoryName={cat.name} />
              </div>
            </div>

            {/* FAQ */}
            <div className="mt-12">
              <h2 className="font-display text-2xl font-semibold">Frequently asked questions</h2>
              <div className="mt-4 rounded-xl border border-border bg-card px-6">
                {CATEGORY_FAQS.map((f) => (
                  <FaqItem key={f.q} q={f.q} a={f.a} />
                ))}
              </div>
            </div>
          </div>

          {/* ── Right sticky sidebar (desktop only, mirrors the purchase card for scrolled state) ── */}
          <aside className="hidden lg:block">
            <Card className="sticky top-20 border-border bg-card p-6">
              {hasAccess ? (
                <div className="text-center">
                  <div className="inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700 dark:bg-green-950/40 dark:text-green-400">
                    <CheckCircle2 className="h-4 w-4" /> Full access
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">
                    You have access to all {courses.length} courses in this category.
                  </p>
                  <Button asChild className="mt-4 w-full">
                    <Link to="/courses/$slug/learn" params={{ slug: courses[0]?.slug }}>
                      Continue learning →
                    </Link>
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex items-baseline gap-2">
                    <div className="text-3xl font-black">
                      ₦{Number(price).toLocaleString("en-NG")}
                    </div>
                    <div className="text-base font-medium text-muted-foreground line-through">
                      ₦{Number(price * 1.6).toLocaleString("en-NG")}
                    </div>
                  </div>
                  <div className="mt-0.5 text-xs text-muted-foreground">
                    One-time · Unlocks <span className="font-semibold text-foreground">all {courses.length} courses</span>
                  </div>
                  <Button className="mt-4 w-full" onClick={() => enroll.mutate()} disabled={enroll.isPending}>
                    {!user
                      ? "Sign in to get access"
                      : enroll.isPending
                        ? "Redirecting…"
                        : `Get all ${courses.length} courses`
                    }
                  </Button>
                  <div className="mt-2 text-center text-[11px] text-muted-foreground">
                    Secure payment via Paystack
                  </div>
                </>
              )}

              {/* What's included */}
              <div className="mt-6 space-y-3 border-t border-border pt-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">What's included</div>
                <div className="flex items-center gap-2 text-sm">
                  <PlayCircle className="h-4 w-4 shrink-0 text-primary" />
                  <span>{courses.length} full courses</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 shrink-0 text-primary" />
                  <span>{totalLessons} video lessons</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Award className="h-4 w-4 shrink-0 text-primary" />
                  <span>Certificate per course</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                  <span>Lifetime access</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Zap className="h-4 w-4 shrink-0 text-primary" />
                  <span>Instant access after payment</span>
                </div>
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}