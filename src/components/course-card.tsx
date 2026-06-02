import { Link } from "@tanstack/react-router";
import { Clock, PlayCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function CourseCard({ course }: { course: any }) {
  const thumb = course.thumbnail_url ?? (course.lessons?.[0]?.youtube_id
    ? `https://i.ytimg.com/vi/${course.lessons[0].youtube_id}/hqdefault.jpg`
    : null);

  const price = course.price ?? 0;
  const currency = course.currency ?? "NGN";
  const formattedPrice = price === 0
    ? "Free"
    : new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(price);

  return (
    <Link
      to="/courses/$slug" params={{ slug: course.slug }}
      className="group relative overflow-hidden rounded-xl border border-border bg-card transition hover:border-primary/50 hover:glow"
    >
      <div className="aspect-video w-full overflow-hidden bg-secondary">
        {thumb ? (
          <img src={thumb} alt={course.title} className="h-full w-full object-cover transition group-hover:scale-105" loading="lazy" />
        ) : (
          <div className="grid h-full place-items-center text-muted-foreground"><PlayCircle className="h-10 w-10" /></div>
        )}
      </div>
      <div className="space-y-2 p-4">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary" className="rounded-full">{course.level}</Badge>
          {course.duration_minutes ? (
            <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {Math.round(course.duration_minutes / 60)}h</span>
          ) : null}
        </div>
        <h3 className="line-clamp-2 font-display text-base font-semibold">{course.title}</h3>
        {course.subtitle && <p className="line-clamp-2 text-sm text-muted-foreground">{course.subtitle}</p>}
        {course.instructor && <p className="text-xs text-muted-foreground">By {course.instructor}</p>}
        <div className="flex items-center justify-between border-t border-border pt-3">
          <span className="text-lg font-black text-foreground">{formattedPrice}</span>
          <span className="text-xs font-semibold text-primary">Enroll →</span>
        </div>
      </div>
    </Link>
  );
}
