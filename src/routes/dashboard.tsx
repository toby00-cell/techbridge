import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Award, BookOpen, Flame, Trophy, Calendar, Zap } from "lucide-react";


export const Route = createFileRoute("/dashboard")({ component: Dashboard });

// ─── Streak card ────────────────────────────────────────────
function StreakCard({ streak }: { streak: any }) {
  const today = new Date().toISOString().split("T")[0];
  const activeToday = streak?.last_activity === today;
  const current = streak?.current_streak ?? 0;
  const longest = streak?.longest_streak ?? 0;
  const totalDays = streak?.total_days ?? 0;

  // Build last-7-days activity dots
  const dots = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split("T")[0];
    const last = streak?.last_activity;
    const start = streak?.streak_start;
    const active =
      last && start && dateStr >= start && dateStr <= last;
    return { dateStr, active, isToday: dateStr === today };
  });

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
        <Flame className="h-4 w-4 text-orange-500" /> Learning Streak
      </div>

      <div className="mt-4 flex items-end gap-4">
        <div>
          <div className="flex items-end gap-1 leading-none">
            <span className="text-5xl font-black text-foreground">{current}</span>
            <span className="mb-1 text-lg font-semibold text-muted-foreground">days</span>
          </div>
          <div className="mt-1 text-xs text-muted-foreground">current streak</div>
        </div>
        {!activeToday && current > 0 && (
          <div className="mb-1 rounded-full bg-orange-50 dark:bg-orange-950/40 px-3 py-1 text-xs font-semibold text-orange-600 dark:text-orange-400">
            Complete a lesson to keep it going!
          </div>
        )}
        {activeToday && (
          <div className="mb-1 rounded-full bg-green-50 dark:bg-green-950/40 px-3 py-1 text-xs font-semibold text-green-600 dark:text-green-400">
            ✓ Active today
          </div>
        )}
      </div>

      {/* 7-day dots */}
      <div className="mt-5 flex items-center gap-1.5">
        {dots.map((d) => (
          <div key={d.dateStr} className="flex flex-col items-center gap-1">
            <div
              className={`h-3 w-3 rounded-full transition-colors ${
                d.active
                  ? "bg-orange-500"
                  : "bg-secondary border border-border"
              } ${d.isToday ? "ring-2 ring-orange-400 ring-offset-1 ring-offset-card" : ""}`}
            />
          </div>
        ))}
        <span className="ml-2 text-xs text-muted-foreground">last 7 days</span>
      </div>

      {/* Stats row */}
      <div className="mt-5 grid grid-cols-3 divide-x divide-border border-t border-border pt-4 text-center">
        <div>
          <div className="text-lg font-bold text-foreground">{current}</div>
          <div className="text-[11px] text-muted-foreground">Current</div>
        </div>
        <div>
          <div className="text-lg font-bold text-foreground">{longest}</div>
          <div className="text-[11px] text-muted-foreground">Longest</div>
        </div>
        <div>
          <div className="text-lg font-bold text-foreground">{totalDays}</div>
          <div className="text-[11px] text-muted-foreground">Total days</div>
        </div>
      </div>
    </div>
  );
}

// ─── Progress ring (SVG) ────────────────────────────────────
function ProgressRing({ pct }: { pct: number }) {
  const r = 20;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg width="52" height="52" viewBox="0 0 52 52" className="shrink-0">
      <circle cx="26" cy="26" r={r} fill="none" stroke="currentColor" strokeWidth="4"
        className="text-secondary" />
      <circle cx="26" cy="26" r={r} fill="none" stroke="currentColor" strokeWidth="4"
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        className="text-primary transition-all duration-500"
        transform="rotate(-90 26 26)" />
      <text x="26" y="31" textAnchor="middle" fontSize="11" fontWeight="700"
        className="fill-foreground">{pct}%</text>
    </svg>
  );
}

// ─── Main dashboard ─────────────────────────────────────────
function Dashboard() {
  const { user, loading } = useAuth();
  const nav = useNavigate();
  useEffect(() => { if (!loading && !user) nav({ to: "/auth" }); }, [user, loading, nav]);

  const { data } = useQuery({
    enabled: !!user,
    queryKey: ["dashboard", user?.id],
    queryFn: async () => {
      const [
        { data: enrollments },
        { data: progress },
        { data: certs },
        { data: profile },
        { data: streak },
        { data: cohortMemberships },
      ] = await Promise.all([
        supabase
          .from("enrollments")
          .select("*, courses(id,slug,title,subtitle,thumbnail_url,lessons(id,youtube_id))")
          .eq("user_id", user!.id)
          .order("enrolled_at", { ascending: false }),
        supabase.from("lesson_progress").select("course_id,lesson_id,completed").eq("user_id", user!.id),
        supabase.from("certificates").select("*, courses(slug,title)").eq("user_id", user!.id),
        supabase.from("profiles").select("full_name").eq("id", user!.id).maybeSingle(),
        supabase.from("learning_streaks").select("*").eq("user_id", user!.id).maybeSingle(),
        supabase
          .from("cohort_members")
          .select("*, cohorts(id,title,starts_at,ends_at,schedule,status,instructor)")
          .eq("user_id", user!.id),
      ]);
      return {
        enrollments: enrollments ?? [],
        progress: progress ?? [],
        certs: certs ?? [],
        profile,
        streak,
        cohortMemberships: cohortMemberships ?? [],
      };
    },
  });

  if (!data) return <div className="min-h-screen"><SiteHeader /></div>;

  const totalEnrolled = data.enrollments.length;
  const totalCompleted = data.enrollments.filter((e: any) => e.completed_at).length;
  const overallPct = totalEnrolled
    ? Math.round(
        data.enrollments.reduce((acc: number, e: any) => {
          const total = e.courses?.lessons?.length ?? 0;
          const done = data.progress.filter(
            (p: any) => p.course_id === e.course_id && p.completed
          ).length;
          return acc + (total ? done / total : 0);
        }, 0) / totalEnrolled * 100
      )
    : 0;

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">

        {/* Header row */}
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-4xl font-bold">
              Hi, {data.profile?.full_name ?? "learner"} 👋
            </h1>
            <p className="mt-1 text-muted-foreground">Pick up where you left off.</p>
          </div>
          <div className="flex gap-4 text-center">
            <div className="rounded-lg border border-border bg-card px-5 py-3">
              <div className="text-2xl font-black text-foreground">{totalEnrolled}</div>
              <div className="text-xs text-muted-foreground">Enrolled</div>
            </div>
            <div className="rounded-lg border border-border bg-card px-5 py-3">
              <div className="text-2xl font-black text-foreground">{totalCompleted}</div>
              <div className="text-xs text-muted-foreground">Completed</div>
            </div>
            <div className="rounded-lg border border-border bg-card px-5 py-3">
              <div className="text-2xl font-black text-foreground">{overallPct}%</div>
              <div className="text-xs text-muted-foreground">Overall</div>
            </div>
          </div>
        </div>

        {/* Streak + Milestones grid */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <StreakCard streak={data.streak} />
          </div>

          {/* Milestones */}
          <div className="rounded-xl border border-border bg-card p-6 sm:col-span-1 lg:col-span-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              <Trophy className="h-4 w-4 text-yellow-500" /> Milestones
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "First lesson", achieved: data.progress.length > 0, icon: BookOpen, color: "text-blue-500" },
                { label: "3-day streak", achieved: (data.streak?.longest_streak ?? 0) >= 3, icon: Flame, color: "text-orange-500" },
                { label: "First course done", achieved: totalCompleted >= 1, icon: Trophy, color: "text-yellow-500" },
                { label: "7-day streak", achieved: (data.streak?.longest_streak ?? 0) >= 7, icon: Zap, color: "text-purple-500" },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <div
                    key={m.label}
                    className={`flex flex-col items-center rounded-lg border p-3 text-center transition ${
                      m.achieved
                        ? "border-primary/30 bg-primary/5"
                        : "border-dashed border-border opacity-40"
                    }`}
                  >
                    <Icon className={`h-6 w-6 ${m.achieved ? m.color : "text-muted-foreground"}`} />
                    <span className="mt-2 text-[11px] font-semibold leading-tight">{m.label}</span>
                    {m.achieved && (
                      <span className="mt-1 text-[10px] font-bold text-primary uppercase tracking-wide">Unlocked</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div> {/* ← closes streak + milestones grid */}

        {/* My courses */}
        <h2 className="mt-12 font-display text-2xl font-semibold">My courses</h2>
        {data.enrollments.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
            You haven't enrolled in any courses yet.
            <div className="mt-4">
              <Button asChild><Link to="/courses">Browse courses</Link></Button>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.enrollments.map((e: any) => {
              const total = e.courses?.lessons?.length ?? 0;
              const done = data.progress.filter(
                (p: any) => p.course_id === e.course_id && p.completed
              ).length;
              const pct = total ? Math.round((done / total) * 100) : 0;
              const thumb =
                e.courses?.thumbnail_url ??
                (e.courses?.lessons?.[0]?.youtube_id
                  ? `https://i.ytimg.com/vi/${e.courses.lessons[0].youtube_id}/hqdefault.jpg`
                  : null);
              return (
                <Link
                  key={e.id}
                  to="/courses/$slug/learn"
                  params={{ slug: e.courses.slug }}
                  className="group rounded-xl border border-border bg-card overflow-hidden hover:border-primary/50 transition"
                >
                  {thumb && (
                    <div className="relative aspect-video overflow-hidden">
                      <img src={thumb} alt="" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      {pct === 100 && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                          <span className="rounded-full bg-green-500 px-3 py-1 text-xs font-bold text-white">
                            ✓ Complete
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="font-display font-semibold leading-snug group-hover:text-primary transition-colors">
                        {e.courses.title}
                      </div>
                      <ProgressRing pct={pct} />
                    </div>
                    <Progress value={pct} className="mt-3 h-1.5" />
                    <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                      <span>{done}/{total} lessons</span>
                      <span className={pct === 100 ? "font-semibold text-green-600" : ""}>
                        {pct}% complete
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Live cohorts */}
        {data.cohortMemberships.length > 0 && (
          <>
            <h2 className="mt-12 font-display text-2xl font-semibold flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" /> My Cohorts
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {data.cohortMemberships.map((m: any) => {
                const c = m.cohorts;
                const isLive = c.status === "live";
                const start = new Date(c.starts_at).toLocaleDateString("en-NG", {
                  day: "numeric", month: "short", year: "numeric",
                });
                return (
                  <div key={m.id} className="rounded-xl border border-border bg-card p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-semibold">{c.title}</div>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          {c.instructor} · {c.schedule}
                        </div>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${
                        isLive
                          ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400"
                          : "bg-secondary text-muted-foreground"
                      }`}>
                        {c.status}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      Starts {start}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Certificates */}
        <h2 className="mt-12 font-display text-2xl font-semibold flex items-center gap-2">
          <Award className="h-5 w-5 text-yellow-500" /> Certificates
        </h2>
        {data.certs.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Complete a course to earn your first certificate.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {data.certs.map((c: any) => (
              <Link
                key={c.id}
                to="/courses/$slug/certificate"
                params={{ slug: c.courses.slug }}
                className="flex items-center justify-between rounded-xl border border-border bg-card p-4 hover:border-primary/50 transition"
              >
                <div>
                  <div className="font-medium">{c.courses.title}</div>
                  <div className="text-xs text-muted-foreground">
                    Issued {new Date(c.issued_at).toLocaleDateString()}
                  </div>
                </div>
                <BookOpen className="h-5 w-5 text-primary" />
              </Link>
            ))}
          </div>
        )}

      </div> 
    </div>
  );
}