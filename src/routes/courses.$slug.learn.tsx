import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { CheckCircle2, Circle, ChevronLeft, Award, Star, Lock } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

export const Route = createFileRoute("/courses/$slug/learn")({ component: LearnPage });

function LearnPage() {
  const { slug } = Route.useParams();
  const { user, loading } = useAuth();
  const nav = useNavigate();
  const qc = useQueryClient();
  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => { if (!loading && !user) nav({ to: "/auth" }); }, [user, loading, nav]);

  const { data } = useQuery({
    enabled: !!user,
    queryKey: ["learn", slug, user?.id],
    queryFn: async () => {
      const { data: course } = await supabase
        .from("courses")
        .select("*, categories(id, name, slug), lessons(*)")
        .eq("slug", slug)
        .maybeSingle();
      if (!course) return null;
      (course.lessons as any[]).sort((a: any, b: any) => a.position - b.position);

      // Check category-level enrollment
      const { data: enrollment } = await supabase
        .from("enrollments")
        .select("*")
        .eq("user_id", user!.id)
        .eq("category_id", course.categories.id)
        .maybeSingle();

      const { data: progress } = await supabase
        .from("lesson_progress")
        .select("*")
        .eq("user_id", user!.id)
        .eq("course_id", course.id);

      return { course, enrollment, progress: progress ?? [] };
    },
  });

  const markDone = useMutation({
    mutationFn: async (lessonId: string) => {
      const { error } = await supabase.from("lesson_progress").upsert({
        user_id: user!.id,
        lesson_id: lessonId,
        course_id: data!.course.id,
        completed: true,
        completed_at: new Date().toISOString(),
      }, { onConflict: "user_id,lesson_id" });
      if (error) throw error;

      const total = (data!.course.lessons as any[]).length;
      const { data: p } = await supabase
        .from("lesson_progress")
        .select("id")
        .eq("user_id", user!.id)
        .eq("course_id", data!.course.id)
        .eq("completed", true);

      if ((p?.length ?? 0) >= total) {
        await supabase.from("enrollments")
          .update({ completed_at: new Date().toISOString() })
          .eq("user_id", user!.id)
          .eq("category_id", data!.course.categories.id);
        await supabase.from("certificates").upsert(
          { user_id: user!.id, course_id: data!.course.id },
          { onConflict: "user_id,course_id" }
        );
        toast.success("Course completed! Certificate unlocked 🎉");
      } else {
        toast.success("Lesson marked complete");
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["learn"] }),
    onError: (e: any) => toast.error(e.message),
  });

  if (!data) return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-4 py-20 text-center text-muted-foreground">Loading…</div>
    </div>
  );

  // Gate: must have paid for the category
  if (!data.enrollment?.paid_at) {
    return (
      <div className="min-h-screen">
        <SiteHeader />
        <div className="mx-auto grid max-w-md place-items-center px-4 py-24 text-center">
          <Lock className="h-10 w-10 text-muted-foreground" />
          <h1 className="mt-6 font-display text-2xl font-bold">Access locked</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Purchase the <span className="font-semibold text-foreground">{data.course.categories?.name}</span> category to unlock all courses inside it.
          </p>
          <Button asChild className="mt-6">
            <Link to="/courses/$slug" params={{ slug }}>View course & payment</Link>
          </Button>
        </div>
      </div>
    );
  }

  const lessons = data.course.lessons as any[];
  const current = lessons[currentIdx];
  const done = (id: string) => data.progress.find((p: any) => p.lesson_id === id)?.completed;
  const completedCount = data.progress.filter((p: any) => p.completed).length;
  const pct = Math.round((completedCount / lessons.length) * 100);
  const isDone = done(current?.id);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_340px]">
        <div>
          <Link to="/courses/$slug" params={{ slug }}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft className="h-4 w-4" /> Back to course
          </Link>
          <h1 className="mt-3 font-display text-2xl font-bold sm:text-3xl">{current.title}</h1>

          <div className="mt-4 aspect-video overflow-hidden rounded-xl border border-border bg-card">
            <iframe
              key={current.id}
              className="h-full w-full"
              src={`https://www.youtube.com/embed/${current.youtube_id}?rel=0`}
              title={current.title}
              allowFullScreen
            />
          </div>

          {current.description && (
            <p className="mt-4 text-muted-foreground">{current.description}</p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              onClick={() => markDone.mutate(current.id)}
              disabled={markDone.isPending || isDone}
            >
              {isDone
                ? <><CheckCircle2 className="mr-2 h-4 w-4" /> Completed</>
                : "Mark as complete"
              }
            </Button>
            <Button variant="outline" disabled={currentIdx === 0} onClick={() => setCurrentIdx((i) => i - 1)}>
              Previous
            </Button>
            <Button variant="outline" disabled={currentIdx === lessons.length - 1} onClick={() => setCurrentIdx((i) => i + 1)}>
              Next lesson
            </Button>
            {pct === 100 && (
              <Button asChild variant="default" className="bg-primary text-primary-foreground">
                <Link to="/courses/$slug/certificate" params={{ slug }}>
                  <Award className="mr-2 h-4 w-4" /> Get certificate
                </Link>
              </Button>
            )}
          </div>

          <LessonReviews
            lessonId={current.id}
            courseId={data.course.id}
            userId={user!.id}
          />
        </div>

        {/* Sidebar */}
        <aside>
          <div className="sticky top-20 rounded-xl border border-border bg-card p-4">
            <div className="text-sm font-medium text-muted-foreground">Progress</div>
            <div className="mt-1 font-display text-xl font-bold">{completedCount}/{lessons.length}</div>
            <Progress value={pct} className="mt-2" />
            <ul className="mt-4 max-h-[60vh] space-y-1 overflow-auto">
              {lessons.map((l: any, i: number) => (
                <li key={l.id}>
                  <button
                    onClick={() => setCurrentIdx(i)}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${
                      i === currentIdx
                        ? "bg-primary/15 font-medium text-foreground"
                        : "text-muted-foreground hover:bg-secondary/60"
                    }`}
                  >
                    {done(l.id)
                      ? <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                      : <Circle className="h-4 w-4 shrink-0" />
                    }
                    <span className="line-clamp-2">{i + 1}. {l.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function LessonReviews({ lessonId, courseId, userId }: {
  lessonId: string; courseId: string; userId: string;
}) {
  const qc = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const { data: comments = [] } = useQuery({
    queryKey: ["lesson-comments", lessonId],
    queryFn: async () => {
      const { data } = await supabase
        .from("lesson_comments")
        .select("*, profiles(full_name, avatar_url)")
        .eq("lesson_id", lessonId)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const mine = comments.find((c: any) => c.user_id === userId);

  useEffect(() => {
    if (mine) { setRating(mine.rating); setComment(mine.comment ?? ""); }
    else { setRating(5); setComment(""); }
  }, [lessonId, mine?.id]);

  const submit = useMutation({
    mutationFn: async () => {
      const parsed = z.string().trim().max(1000).safeParse(comment);
      if (!parsed.success) throw new Error("Comment too long");
      const { error } = await supabase.from("lesson_comments").upsert({
        user_id: userId,
        lesson_id: lessonId,
        course_id: courseId,
        rating,
        comment: parsed.data || null,
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id,lesson_id" });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(mine ? "Review updated" : "Review posted");
      qc.invalidateQueries({ queryKey: ["lesson-comments", lessonId] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const avg = comments.length
    ? comments.reduce((s: number, r: any) => s + r.rating, 0) / comments.length
    : 0;

  return (
    <div className="mt-10">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold">Lesson reviews</h2>
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <Star className="h-4 w-4 fill-primary text-primary" />
          {avg.toFixed(1)} · {comments.length}
        </div>
      </div>

      <Card className="mt-4 p-4">
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => setRating(n)} aria-label={`Rate ${n}`}>
              <Star className={`h-5 w-5 ${n <= rating ? "fill-primary text-primary" : "text-muted-foreground"}`} />
            </button>
          ))}
        </div>
        <Textarea
          placeholder={mine ? "Update your review of this lesson…" : "What did you think of this lesson?"}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={1000}
          className="mt-3"
        />
        <Button onClick={() => submit.mutate()} disabled={submit.isPending} className="mt-3">
          {mine ? "Update review" : "Post review"}
        </Button>
      </Card>

      <div className="mt-6 space-y-3">
        {comments.map((c: any) => (
          <Card key={c.id} className="p-4">
            <div className="flex items-center justify-between">
              <div className="font-medium">{c.profiles?.full_name ?? "Student"}</div>
              <div className="flex">
                {Array.from({ length: c.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                ))}
              </div>
            </div>
            {c.comment && <p className="mt-2 text-sm text-muted-foreground whitespace-pre-line">{c.comment}</p>}
          </Card>
        ))}
        {comments.length === 0 && (
          <p className="text-sm text-muted-foreground">Be the first to review this lesson.</p>
        )}
      </div>
    </div>
  );
}