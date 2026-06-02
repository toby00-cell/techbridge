import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Users, Zap, CheckCircle2, ArrowRight } from "lucide-react";
import { formatNaira } from "@/lib/format";

export const Route = createFileRoute("/cohorts/")({ component: CohortsPage });

const STATUS_CONFIG: Record<string, { label: string; cls: string }> = {
  upcoming:  { label: "Upcoming",  cls: "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400" },
  live:      { label: "Live Now",  cls: "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400 animate-pulse" },
  completed: { label: "Completed", cls: "bg-secondary text-muted-foreground" },
  cancelled: { label: "Cancelled", cls: "bg-red-100 text-red-700" },
};

function CohortsPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<string>("all");

  const { data: cohorts, isLoading } = useQuery({
    queryKey: ["cohorts"],
    queryFn: async () => {
      const { data } = await supabase
        .from("cohorts")
        .select("*")
        .eq("published", true)
        .order("starts_at", { ascending: true });
      return data ?? [];
    },
  });

  const { data: memberships } = useQuery({
    enabled: !!user,
    queryKey: ["cohort_memberships", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("cohort_members")
        .select("cohort_id")
        .eq("user_id", user!.id);
      return new Set((data ?? []).map((m: any) => m.cohort_id));
    },
  });

  const filtered = (cohorts ?? []).filter((c: any) =>
    filter === "all" ? true : c.status === filter
  );

  return (
    <div className="min-h-screen">
      <SiteHeader />

      {/* Hero */}
      <section className="border-b border-border bg-secondary/30">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            <Zap className="h-3.5 w-3.5 text-primary" /> Live Cohorts
          </div>
          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
            Learn live, together.
          </h1>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Structured programs with expert instructors, live sessions, and a community of learners.
            Real accountability. Real results.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm text-muted-foreground">
            {[
              "Live Zoom sessions",
              "Expert instructors",
              "Community Discord",
              "Certificate on completion",
              "Recorded replays",
            ].map((f) => (
              <span key={f} className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" /> {f}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">

        {/* Filter tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { key: "all",      label: "All" },
            { key: "upcoming", label: "Upcoming" },
            { key: "live",     label: "Live Now" },
            { key: "completed",label: "Completed" },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setFilter(t.key)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                filter === t.key
                  ? "bg-foreground text-background"
                  : "bg-secondary text-muted-foreground hover:bg-secondary/80"
              }`}
            >
              {t.label}
              {t.key !== "all" && (
                <span className="ml-1.5 text-[11px] opacity-60">
                  {(cohorts ?? []).filter((c: any) => c.status === t.key).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {isLoading && (
          <div className="mt-16 text-center text-muted-foreground">Loading cohorts…</div>
        )}

        {!isLoading && filtered.length === 0 && (
          <div className="mt-16 text-center text-muted-foreground">
            No cohorts in this category right now. Check back soon!
          </div>
        )}

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((cohort: any) => {
            const sc = STATUS_CONFIG[cohort.status] ?? STATUS_CONFIG.upcoming;
            const seatsLeft = cohort.max_seats - cohort.seats_taken;
            const soldOut = seatsLeft <= 0;
            const enrolled = memberships?.has(cohort.id);
            const startDate = new Date(cohort.starts_at).toLocaleDateString("en-NG", {
              day: "numeric", month: "short", year: "numeric",
            });

            return (
              <div
                key={cohort.id}
                className="flex flex-col rounded-xl border border-border bg-card overflow-hidden"
              >
                {/* Cover / gradient */}
                <div className="relative flex h-32 items-center justify-center bg-gradient-to-br from-primary/20 via-secondary to-primary/5 px-6">
                  <span className="text-4xl">
                    {cohort.status === "live" ? "🔴" : cohort.status === "completed" ? "🎓" : "📅"}
                  </span>
                  <span className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${sc.cls}`}>
                    {sc.label}
                  </span>
                  {enrolled && (
                    <span className="absolute left-3 top-3 rounded-full bg-green-500 px-2.5 py-1 text-[11px] font-bold text-white uppercase tracking-wide">
                      Enrolled
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-bold leading-snug text-lg">{cohort.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground font-medium">
                    with {cohort.instructor}
                  </p>
                  <p className="mt-3 flex-1 text-sm text-muted-foreground line-clamp-3">
                    {cohort.description}
                  </p>

                  <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 shrink-0" />
                      Starts {startDate}
                    </div>
                    {cohort.schedule && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                        {cohort.schedule}
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Users className="h-3.5 w-3.5 shrink-0" />
                      {soldOut
                        ? "Fully booked"
                        : `${seatsLeft} of ${cohort.max_seats} seats left`}
                    </div>
                  </div>

                  {/* Seats bar */}
                  <div className="mt-3">
                    <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          soldOut ? "bg-red-400" : "bg-primary"
                        }`}
                        style={{ width: `${Math.min((cohort.seats_taken / cohort.max_seats) * 100, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Price + CTA */}
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                    <div>
                      <div className="text-xl font-black text-foreground">
                        {formatNaira(cohort.price)}
                      </div>
                      <div className="text-[11px] text-muted-foreground">one-time · includes replays</div>
                    </div>
                    {enrolled ? (
                      <Button size="sm" variant="outline" disabled>
                        Enrolled
                      </Button>
                    ) : soldOut ? (
                      <Button size="sm" variant="outline" disabled>
                        Sold out
                      </Button>
                    ) : cohort.status === "completed" ? (
                      <Button size="sm" variant="outline" disabled>
                        Ended
                      </Button>
                    ) : (
                        <Button size="sm">
                        Enroll now <ArrowRight className="ml-1 h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* FAQ strip */}
        <div className="mt-20 rounded-2xl border border-border bg-secondary/30 p-8">
          <h2 className="text-2xl font-bold">Cohort FAQs</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {[
              {
                q: "How are sessions delivered?",
                a: "All sessions are live on Zoom. Recordings are available within 24 hours for enrolled members.",
              },
              {
                q: "What if I miss a session?",
                a: "Every session is recorded and shared. You can watch replays at your own pace.",
              },
              {
                q: "Do I get a certificate?",
                a: "Yes — a verifiable PDF certificate is issued upon completion of the cohort requirements.",
              },
              {
                q: "How do I pay?",
                a: "Payments are processed via Paystack. You can pay with any Nigerian debit/credit card or bank transfer.",
              },
            ].map((item) => (
              <div key={item.q}>
                <div className="font-semibold">{item.q}</div>
                <div className="mt-1 text-sm text-muted-foreground">{item.a}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}