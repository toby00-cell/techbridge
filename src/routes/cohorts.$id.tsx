import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Calendar, Clock, Users, CheckCircle2, ArrowLeft,
  Zap, Lock, Loader2,
} from "lucide-react";
import { formatNaira } from "@/lib/format";

export const Route = createFileRoute("/cohorts/$id")({ component: CohortDetail });

const STATUS_CONFIG: Record<string, { label: string; cls: string }> = {
  upcoming:  { label: "Upcoming",  cls: "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400" },
  live:      { label: "Live Now",  cls: "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400" },
  completed: { label: "Completed", cls: "bg-secondary text-muted-foreground" },
  cancelled: { label: "Cancelled", cls: "bg-red-100 text-red-700" },
};

function CohortDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["cohort", id, user?.id],
    queryFn: async () => {
      const { data: cohort } = await (supabase as any)
        .from("cohorts")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (!cohort) return null;

      let membership = null;
      if (user) {
        const { data: m } = await (supabase as any)
          .from("cohort_members")
          .select("*")
          .eq("cohort_id", id)
          .eq("user_id", user.id)
          .maybeSingle();
        membership = m;
      }
      return { cohort, membership };
    },
  });

  const enroll = useMutation({
    mutationFn: async () => {
      if (!user) { nav({ to: "/auth" }); throw new Error("auth"); }
      const cohort = data!.cohort;

      // Free cohort — enroll directly
      if (Number(cohort.price) === 0) {
        const { error } = await (supabase as any).from("cohort_members").insert({
          cohort_id: cohort.id,
          user_id: user.id,
          amount: 0,
          paid_at: new Date().toISOString(),
        });
        if (error) throw new Error(error.message);
        toast.success("Enrolled! Check your dashboard.");
        qc.invalidateQueries({ queryKey: ["cohort", id] });
        return;
      }

      // Paid cohort — Paystack inline
      const PaystackPop = (window as any).PaystackPop;
      if (!PaystackPop) {
        toast.error("Payment library not loaded. Please refresh.");
        return;
      }

      const paystackKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;
      if (!paystackKey) {
        toast.error("Paystack key not configured.");
        return;
      }

      await new Promise<void>((resolve, reject) => {
        const handler = PaystackPop.setup({
          key: paystackKey,
          email: user.email,
          amount: Number(cohort.price) * 100, // kobo
          currency: cohort.currency ?? "NGN",
          metadata: {
            cohort_id: cohort.id,
            user_id: user.id,
            type: "cohort",
          },
          callback: async (response: any) => {
            try {
              const { error } = await (supabase as any).from("cohort_members").insert({
                cohort_id: cohort.id,
                user_id: user.id,
                payment_reference: response.reference,
                amount: Number(cohort.price),
                paid_at: new Date().toISOString(),
              });
              if (error) throw new Error(error.message);
              toast.success("Payment confirmed! You're enrolled.");
              qc.invalidateQueries({ queryKey: ["cohort", id] });
              qc.invalidateQueries({ queryKey: ["cohort_memberships"] });
              resolve();
            } catch (e: any) {
              reject(e);
            }
          },
          onClose: () => reject(new Error("cancelled")),
        });
        handler.openIframe();
      });
    },
    onError: (e: any) => {
      if (e.message !== "auth" && e.message !== "cancelled") {
        toast.error(e.message ?? "Enrollment failed");
      }
    },
  });

  if (isLoading) return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    </div>
  );

  if (!data?.cohort) return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-4 py-24 text-center text-muted-foreground">
        Cohort not found. <Link to="/cohorts" className="text-primary underline">Browse cohorts</Link>
      </div>
    </div>
  );

  const { cohort, membership } = data;
  const sc = STATUS_CONFIG[cohort.status] ?? STATUS_CONFIG.upcoming;
  const seatsLeft = cohort.max_seats - cohort.seats_taken;
  const soldOut = seatsLeft <= 0;
  const isClosed = cohort.status === "completed" || cohort.status === "cancelled";
  const startDate = new Date(cohort.starts_at).toLocaleDateString("en-NG", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
  const endDate = cohort.ends_at
    ? new Date(cohort.ends_at).toLocaleDateString("en-NG", {
        day: "numeric", month: "long", year: "numeric",
      })
    : null;

  return (
    <div className="min-h-screen">
      {/* Paystack inline script */}
      <script src="https://js.paystack.co/v1/inline.js" async />

      <SiteHeader />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Back */}
        <Link to="/cohorts" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
          <ArrowLeft className="h-4 w-4" /> All cohorts
        </Link>

        <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
          {/* Left — details */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${sc.cls}`}>
                {sc.label}
              </span>
              {cohort.course_id && (
                <span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-semibold text-muted-foreground">
                  Includes course access
                </span>
              )}
            </div>

            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">{cohort.title}</h1>
            <p className="mt-2 text-muted-foreground font-medium">
              Taught by <span className="text-foreground">{cohort.instructor}</span>
            </p>

            {cohort.instructor_bio && (
              <p className="mt-1 text-sm text-muted-foreground">{cohort.instructor_bio}</p>
            )}

            <p className="mt-5 text-muted-foreground leading-relaxed">{cohort.description}</p>

            {/* Schedule info */}
            <div className="mt-8 grid gap-3 rounded-xl border border-border bg-card p-5 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Start date</div>
                  <div className="mt-0.5 font-semibold">{startDate}</div>
                </div>
              </div>
              {endDate && (
                <div className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">End date</div>
                    <div className="mt-0.5 font-semibold">{endDate}</div>
                  </div>
                </div>
              )}
              {cohort.schedule && (
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Schedule</div>
                    <div className="mt-0.5 font-semibold">{cohort.schedule}</div>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Seats</div>
                  <div className="mt-0.5 font-semibold">
                    {soldOut ? "Fully booked" : `${seatsLeft} of ${cohort.max_seats} remaining`}
                  </div>
                </div>
              </div>
            </div>

            {/* Meeting link — only for enrolled */}
            {membership && cohort.meeting_url && (
              <div className="mt-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/30 p-5">
                <Zap className="h-5 w-5 shrink-0 text-green-600 dark:text-green-400" />
                <div>
                  <div className="font-semibold text-green-800 dark:text-green-300">You're enrolled!</div>
                  <a
                    href={cohort.meeting_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 text-sm text-green-700 underline dark:text-green-400"
                  >
                    Join live session →
                  </a>
                </div>
              </div>
            )}

            {/* What's included */}
            <div className="mt-10">
              <h2 className="text-xl font-bold">What's included</h2>
              <ul className="mt-4 space-y-2">
                {[
                  "Live interactive sessions via Zoom",
                  "Session recordings shared within 24 hours",
                  "Private community Discord access",
                  "Real-world projects and assignments",
                  "Direct instructor feedback",
                  "Completion certificate",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right — enrollment card (sticky) */}
          <div className="lg:sticky lg:top-24 h-fit">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="text-3xl font-black text-foreground">
                {Number(cohort.price) === 0 ? "Free" : formatNaira(cohort.price)}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">one-time payment · includes replays</div>

              {/* Seat bar */}
              <div className="mt-5">
                <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                  <span>{cohort.seats_taken} enrolled</span>
                  <span>{seatsLeft > 0 ? `${seatsLeft} left` : "Full"}</span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${soldOut ? "bg-red-400" : "bg-primary"}`}
                    style={{ width: `${Math.min((cohort.seats_taken / cohort.max_seats) * 100, 100)}%` }}
                  />
                </div>
              </div>

              <div className="mt-6">
                {membership ? (
                  <Button className="w-full" disabled>
                    <CheckCircle2 className="mr-2 h-4 w-4" /> Already enrolled
                  </Button>
                ) : isClosed ? (
                  <Button className="w-full" disabled variant="outline">
                    {cohort.status === "cancelled" ? "Cancelled" : "Cohort ended"}
                  </Button>
                ) : soldOut ? (
                  <Button className="w-full" disabled variant="outline">
                    <Lock className="mr-2 h-4 w-4" /> Fully booked
                  </Button>
                ) : !user ? (
                  <Button className="w-full" asChild>
                    <Link to="/auth">Sign in to enroll</Link>
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    onClick={() => enroll.mutate()}
                    disabled={enroll.isPending}
                  >
                    {enroll.isPending ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing…</>
                    ) : (
                      <>Enroll now — {Number(cohort.price) === 0 ? "Free" : formatNaira(cohort.price)}</>
                    )}
                  </Button>
                )}
              </div>

              <ul className="mt-5 space-y-2 text-xs text-muted-foreground">
                {[
                  "Secure payment via Paystack",
                  "Instant enrollment confirmation",
                  "Access to session recordings",
                  "Certificate on completion",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" /> {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}