import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { PlayCircle, CheckCircle2, Star, Lock, ChevronDown, ChevronUp, Award, Clock, BookOpen, BarChart3 } from "lucide-react";
import { initializePayment } from "@/lib/payments.functions";
import { z } from "zod";

export const Route = createFileRoute("/courses/$slug")({ component: CourseDetail });

// ── Learning outcomes per course slug ──────────────────────
const LEARNING_OUTCOMES: Record<string, string[]> = {
  "frontend-development": [
    "Build responsive websites with HTML5 and CSS3",
    "Master modern JavaScript including ES6+ features",
    "Create dynamic UIs with React and Tailwind CSS",
    "Work with APIs and handle async data fetching",
    "Deploy web applications to production",
    "Understand component-based architecture",
  ],
  "backend-development": [
    "Build REST APIs with Node.js and Express",
    "Design and query PostgreSQL databases",
    "Implement JWT authentication and authorization",
    "Handle file uploads, middleware, and error handling",
    "Deploy Node.js apps to cloud platforms",
    "Integrate third-party APIs and webhooks",
  ],
  "data-analysis": [
    "Analyse data using Microsoft Excel and pivot tables",
    "Write SQL queries for real-world datasets",
    "Build interactive dashboards with Power BI",
    "Use Python (Pandas, NumPy) for data manipulation",
    "Visualise insights with Matplotlib and Seaborn",
    "Present data findings to stakeholders",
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
    "Integrate ChatGPT and modern AI APIs",
    "Deploy AI-powered applications",
  ],
  "video-editing": [
    "Edit professional videos with DaVinci Resolve",
    "Master cuts, transitions, and pacing",
    "Apply colour grading and audio mixing",
    "Add text, motion graphics, and effects",
    "Export videos optimised for YouTube and social media",
    "Complete a full video project from start to finish",
  ],
  "graphics-design": [
    "Apply core design principles (CRAP, colour, type)",
    "Create logos and brand identities",
    "Design social media graphics with Canva",
    "Edit and manipulate images in Photoshop",
    "Build a professional design portfolio",
    "Deliver print and digital design assets",
  ],
  "javascript-mastery": [
    "Master closures, scope, and the prototype chain",
    "Use Promises, async/await, and the Fetch API",
    "Apply object-oriented programming in JavaScript",
    "Handle errors and debug effectively",
    "Build 3 real-world projects from scratch",
    "Understand modern JavaScript tooling and bundlers",
  ],
  "nextjs-fullstack": [
    "Build full-stack apps with Next.js App Router",
    "Implement server-side rendering and static generation",
    "Create API routes and server actions",
    "Integrate Supabase for auth and database",
    "Style apps with Tailwind CSS",
    "Deploy production apps to Vercel",
  ],
  "python-backend": [
    "Build fast REST APIs with FastAPI",
    "Work with PostgreSQL using SQLAlchemy",
    "Implement authentication with JWT",
    "Handle file uploads and background tasks",
    "Write tests for your API endpoints",
    "Deploy Python apps with Docker",
  ],
  "database-design-sql": [
    "Design normalised relational database schemas",
    "Write advanced SQL queries and joins",
    "Optimise queries with indexes",
    "Use stored procedures and transactions",
    "Understand ACID properties and database security",
    "Apply PostgreSQL advanced features",
  ],
  "python-data-science": [
    "Use NumPy for numerical computing",
    "Manipulate data with Pandas",
    "Visualise data with Matplotlib and Seaborn",
    "Clean and prepare real-world datasets",
    "Build machine learning pipelines with Scikit-learn",
    "Complete a capstone data science project",
  ],
  "business-intelligence": [
    "Build advanced Power BI dashboards",
    "Write DAX formulas and calculations",
    "Use Google Looker Studio for reporting",
    "Design KPI frameworks and metrics",
    "Tell compelling stories with data",
    "Present reports to executive stakeholders",
  ],
  "advanced-figma-design-systems": [
    "Build scalable component libraries in Figma",
    "Use auto-layout and variables for responsive design",
    "Create and publish design systems",
    "Implement design tokens and theming",
    "Hand off designs to developers effectively",
    "Master advanced prototyping and interactions",
  ],
  "mobile-app-ui-design": [
    "Apply iOS and Android design guidelines",
    "Design mobile navigation patterns",
    "Create mobile prototypes in Figma",
    "Design for touch interactions and accessibility",
    "Build a complete mobile app UI project",
    "Design dark mode variants",
  ],
  "prompt-engineering": [
    "Write effective prompts for ChatGPT and Claude",
    "Apply advanced prompting techniques",
    "Use AI tools to 10x your productivity",
    "Generate images with Midjourney",
    "Build AI-powered workflows and automations",
    "Use AI for coding, writing, and business tasks",
  ],
  "deep-learning-neural-networks": [
    "Build neural networks with TensorFlow and PyTorch",
    "Understand CNNs for image classification",
    "Work with RNNs and transformers for NLP",
    "Apply transfer learning to real problems",
    "Build and deploy generative AI models",
    "Understand the math behind deep learning",
  ],
  "youtube-content-creation": [
    "Develop a content strategy and niche",
    "Film and light videos on any budget",
    "Edit engaging YouTube videos",
    "Design thumbnails that get clicks",
    "Optimise videos for YouTube SEO",
    "Grow your audience and monetise your channel",
  ],
  "adobe-premiere-pro": [
    "Navigate the Premiere Pro interface confidently",
    "Edit and trim footage professionally",
    "Apply colour grading and audio mixing",
    "Create motion graphics and titles",
    "Integrate with After Effects",
    "Export broadcast-quality videos",
  ],
  "brand-identity-design": [
    "Develop brand strategy and positioning",
    "Design logos through a professional process",
    "Build colour systems and typography hierarchies",
    "Create comprehensive brand guidelines",
    "Design business cards, stationery, and social kits",
    "Present brand identities to clients",
  ],
  "adobe-illustrator": [
    "Master the Pen tool and vector paths",
    "Create logos and illustrations in Illustrator",
    "Work with typography effects",
    "Design patterns and textures",
    "Prepare files for print and digital",
    "Build a vector illustration portfolio",
  ],
};

const DEFAULT_OUTCOMES = [
  "Understand the core concepts from the ground up",
  "Build real-world projects you can add to your portfolio",
  "Get hands-on practice with industry-standard tools",
  "Learn from structured, step-by-step video lessons",
  "Track your progress and earn a verifiable certificate",
  "Join a community of learners building real skills",
];

const FAQS = [
  {
    q: "Do I need any prior experience?",
    a: "No prior experience is required for beginner courses. Intermediate courses assume basic familiarity with the subject — check the course level badge before enrolling.",
  },
  {
    q: "How do I access the videos?",
    a: "Once you complete payment, all videos in the course unlock immediately. You can watch them at your own pace directly on TechBridge.",
  },
  {
    q: "Will I get a certificate?",
    a: "Yes — a verifiable PDF certificate is issued automatically when you complete all lessons in a course. You can download and share it on LinkedIn.",
  },
  {
    q: "What if I have questions during the course?",
    a: "You can leave reviews and questions on individual lessons. Our community and instructors are active and will respond.",
  },
  {
    q: "Is this a one-time payment?",
    a: "Yes. You pay once for access to all courses in the category — no subscriptions, no hidden fees. Lifetime access included.",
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
        {open ? <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />}
      </button>
      {open && <p className="pb-4 text-sm text-muted-foreground leading-relaxed">{a}</p>}
    </div>
  );
}

// ── Certificate preview ───────────────────────────────────
function CertificatePreview({ courseTitle }: { courseTitle: string }) {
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
        <div className="mt-3 text-xs text-muted-foreground">In recognition of completing</div>
        <div className="mt-1 text-sm font-bold text-foreground">{courseTitle}</div>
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
function CourseDetail() {
  const { slug } = Route.useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const qc = useQueryClient();

  const { data } = useQuery({
    queryKey: ["course", slug, user?.id],
    queryFn: async () => {
      const { data: course } = await supabase
        .from("courses")
        .select("*, categories(id, name, slug, price, currency), lessons(*)")
        .eq("slug", slug)
        .maybeSingle();
      if (!course) return null;
      (course.lessons as any[])?.sort((a: any, b: any) => a.position - b.position);

      const { data: reviews } = await supabase
        .from("reviews")
        .select("*, profiles(full_name, avatar_url)")
        .eq("course_id", course.id)
        .order("created_at", { ascending: false });

      let enrollment = null;
      let progress: any[] = [];

      if (user) {
        const { data: e } = await supabase
          .from("enrollments")
          .select("*")
          .eq("user_id", user.id)
          .eq("category_id", course.categories.id)
          .maybeSingle();
        enrollment = e;

        if (enrollment) {
          const { data: p } = await supabase
            .from("lesson_progress")
            .select("*")
            .eq("user_id", user.id)
            .eq("course_id", course.id);
          progress = p ?? [];
        }
      }
      return { course, reviews: reviews ?? [], enrollment, progress };
    },
  });

  const initPay = useServerFn(initializePayment);

  const enroll = useMutation({
    mutationFn: async () => {
      if (!user) { nav({ to: "/auth" }); throw new Error("auth"); }
      const callbackUrl = `${window.location.origin}/payment/callback`;
      const res = await initPay({ data: { courseSlug: slug, callbackUrl } });
      if (res.alreadyEnrolled) {
        qc.invalidateQueries({ queryKey: ["course", slug] });
        toast.success("You already have access!");
        return;
      }
      if (res.authorizationUrl) window.location.href = res.authorizationUrl;
    },
    onError: (e: any) => { if (e.message !== "auth") toast.error(e.message ?? "Payment failed"); },
  });

  if (!data) return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-4 py-20 text-center text-muted-foreground">Loading…</div>
    </div>
  );

  const { course, reviews, enrollment, progress } = data;
  const hasAccess = !!enrollment?.paid_at;
  const completed = progress.filter((p: any) => p.completed).length;
  const total = (course.lessons as any[]).length;
  const pct = total ? Math.round((completed / total) * 100) : 0;
  const categoryPrice = course.categories?.price ?? 5000;
  const categoryName = course.categories?.name ?? "this category";
  const outcomes = LEARNING_OUTCOMES[slug] ?? DEFAULT_OUTCOMES;
  const avg = reviews.length ? reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length : 0;

  // Estimate duration in hours
  const totalSeconds = (course.lessons as any[]).reduce((acc: number, l: any) => acc + (l.duration_seconds ?? 0), 0);
  const hours = Math.round(totalSeconds / 3600) || Math.round(total * 12 / 60);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
          {/* ── Left column ── */}
          <div>
            <Link to="/categories/$slug" params={{ slug: course.categories.slug }}
              className="text-xs font-semibold text-primary hover:underline">
              ← {categoryName}
            </Link>
            <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">{course.title}</h1>
            {course.subtitle && <p className="mt-3 text-lg text-muted-foreground">{course.subtitle}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <Badge variant="secondary">{course.level}</Badge>
              <span className="flex items-center gap-1"><BookOpen className="h-4 w-4" /> {total} lessons</span>
              <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> ~{hours}h</span>
              {avg > 0 && <span className="flex items-center gap-1"><Star className="h-4 w-4 fill-primary text-primary" /> {avg.toFixed(1)}</span>}
              {course.instructor && <span>· {course.instructor}</span>}
            </div>

            {/* Video preview */}
            <div className="mt-8 aspect-video overflow-hidden rounded-xl border border-border bg-card">
              {hasAccess && course.lessons[0] ? (
                <iframe
                  className="h-full w-full"
                  src={`https://www.youtube.com/embed/${course.lessons[0].youtube_id}`}
                  title={course.title}
                  allowFullScreen
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-secondary/40 to-card text-center px-6">
                  <Lock className="h-12 w-12 text-muted-foreground" />
                  <div>
                    <div className="font-semibold">Videos locked</div>
                    <div className="mt-1 text-sm text-muted-foreground">
                      Pay once for <span className="font-semibold text-foreground">{categoryName}</span> to unlock all {total} lessons — and every other course in the category.
                    </div>
                  </div>
                  <Button onClick={() => enroll.mutate()} disabled={enroll.isPending}>
                    {enroll.isPending ? "Redirecting…" : `Unlock all for ₦${Number(categoryPrice).toLocaleString("en-NG")}`}
                  </Button>
                </div>
              )}
            </div>

            {/* What you'll learn */}
            <div className="mt-10 rounded-xl border border-border bg-secondary/30 p-6">
              <h2 className="font-display text-2xl font-semibold">What you'll learn</h2>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {outcomes.map((o) => (
                  <div key={o} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{o}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* About */}
            {course.description && (
              <div className="mt-8">
                <h2 className="font-display text-2xl font-semibold">About this course</h2>
                <p className="mt-3 whitespace-pre-line text-muted-foreground">{course.description}</p>
              </div>
            )}

            {/* Curriculum */}
            <div className="mt-10">
              <h2 className="font-display text-2xl font-semibold">Curriculum</h2>
              <ul className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
                {(course.lessons as any[]).map((l: any, i: number) => {
                  const done = progress.find((p: any) => p.lesson_id === l.id)?.completed;
                  const mins = l.duration_seconds ? Math.round(l.duration_seconds / 60) : null;
                  return (
                    <li key={l.id} className="flex items-center gap-3 p-4">
                      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold">
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{l.title}</div>
                        {mins && <div className="text-xs text-muted-foreground">{mins} min</div>}
                      </div>
                      {done
                        ? <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
                        : hasAccess
                          ? <PlayCircle className="h-5 w-5 shrink-0 text-muted-foreground" />
                          : <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />
                      }
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Certificate preview */}
            <div className="mt-10">
              <h2 className="font-display text-2xl font-semibold">Certificate of completion</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Finish all lessons and earn a verifiable certificate you can share on LinkedIn and your CV.
              </p>
              <div className="mt-4">
                <CertificatePreview courseTitle={course.title} />
              </div>
            </div>

            {/* FAQ */}
            <div className="mt-10">
              <h2 className="font-display text-2xl font-semibold">Frequently asked questions</h2>
              <div className="mt-4 rounded-xl border border-border bg-card px-6">
                {FAQS.map((f) => <FaqItem key={f.q} q={f.q} a={f.a} />)}
              </div>
            </div>

            <ReviewsSection
              courseId={course.id}
              userId={user?.id}
              reviews={reviews}
              canReview={hasAccess}
            />
          </div>

          {/* ── Sidebar ── */}
          <aside>
            <Card className="sticky top-20 border-border bg-card p-6">
              {hasAccess ? (
                <>
                  <div className="text-sm text-muted-foreground">Your progress</div>
                  <div className="mt-1 font-display text-2xl font-bold">{completed}/{total} lessons</div>
                  <Progress value={pct} className="mt-3" />
                  <Button asChild className="mt-5 w-full">
                    <Link to="/courses/$slug/learn" params={{ slug }}>
                      {completed > 0 ? "Continue learning" : "Start learning"}
                    </Link>
                  </Button>
                  {pct === 100 && (
                    <Button asChild variant="outline" className="mt-2 w-full">
                      <Link to="/courses/$slug/certificate" params={{ slug }}>Get certificate</Link>
                    </Button>
                  )}
                </>
              ) : (
                <>
                  <div className="flex items-baseline gap-2">
                    <div className="text-3xl font-black">
                      ₦{Number(categoryPrice).toLocaleString("en-NG")}
                    </div>
                    <div className="text-base font-medium text-muted-foreground line-through">
                      ₦{Number(categoryPrice * 1.6).toLocaleString("en-NG")}
                    </div>
                  </div>
                  <div className="mt-0.5 text-xs text-muted-foreground">
                    One-time · Unlocks <span className="font-semibold text-foreground">all courses</span> in {categoryName}
                  </div>
                  <Button className="mt-4 w-full" onClick={() => enroll.mutate()} disabled={enroll.isPending}>
                    {!user
                      ? "Sign in to enroll"
                      : enroll.isPending
                        ? "Redirecting…"
                        : `Pay ₦${Number(categoryPrice).toLocaleString("en-NG")} to unlock`
                    }
                  </Button>
                  <div className="mt-2 text-center text-[11px] text-muted-foreground">
                    Secure payment via Paystack
                  </div>
                </>
              )}

              {/* Course features */}
              <div className="mt-6 space-y-3 border-t border-border pt-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Course features</div>
                <div className="flex items-center gap-2 text-sm">
                  <BookOpen className="h-4 w-4 shrink-0 text-primary" />
                  <span>{total} video lessons</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 shrink-0 text-primary" />
                  <span>~{hours} hours of content</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <BarChart3 className="h-4 w-4 shrink-0 text-primary" />
                  <span>Skill level: {course.level}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Award className="h-4 w-4 shrink-0 text-primary" />
                  <span>Certificate: Yes</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                  <span>All courses in {categoryName}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <PlayCircle className="h-4 w-4 shrink-0 text-primary" />
                  <span>Lifetime access</span>
                </div>
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}

function ReviewsSection({ courseId, userId, reviews, canReview }: {
  courseId: string; userId?: string; reviews: any[]; canReview: boolean;
}) {
  const qc = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const existing = reviews.find((r: any) => r.user_id === userId);
  const avg = reviews.length ? reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length : 0;

  const submit = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("Sign in required");
      const parsed = z.string().trim().max(1000).safeParse(comment);
      if (!parsed.success) throw new Error("Comment too long");
      const { error } = await supabase.from("reviews").upsert(
        { user_id: userId, course_id: courseId, rating, comment: parsed.data || null },
        { onConflict: "user_id,course_id" }
      );
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Review saved"); qc.invalidateQueries({ queryKey: ["course"] }); },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="mt-10">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-semibold">Reviews</h2>
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <Star className="h-4 w-4 fill-primary text-primary" />
          {avg.toFixed(1)} · {reviews.length} reviews
        </div>
      </div>

      {canReview && userId && (
        <Card className="mt-4 p-4">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setRating(n)}>
                <Star className={`h-5 w-5 ${n <= rating ? "fill-primary text-primary" : "text-muted-foreground"}`} />
              </button>
            ))}
          </div>
          <Textarea
            placeholder={existing ? "Update your review…" : "Share your thoughts…"}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={1000}
            className="mt-3"
          />
          <Button onClick={() => submit.mutate()} disabled={submit.isPending} className="mt-3">
            {existing ? "Update review" : "Post review"}
          </Button>
        </Card>
      )}

      <div className="mt-6 space-y-4">
        {reviews.map((r: any) => (
          <Card key={r.id} className="p-4">
            <div className="flex items-center justify-between">
              <div className="font-medium">{r.profiles?.full_name ?? "Student"}</div>
              <div className="flex">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                ))}
              </div>
            </div>
            {r.comment && <p className="mt-2 text-sm text-muted-foreground">{r.comment}</p>}
          </Card>
        ))}
        {reviews.length === 0 && <p className="text-sm text-muted-foreground">Be the first to review.</p>}
      </div>
    </div>
  );
}