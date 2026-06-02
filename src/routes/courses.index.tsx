import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/site-header";
import { CourseCard } from "@/components/course-card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/courses/")({ component: CoursesIndex });

function CoursesIndex() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string | null>(null);

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await supabase.from("categories").select("*").order("sort_order")).data ?? [],
  });
  const { data: courses } = useQuery({
    queryKey: ["courses", cat],
    queryFn: async () => {
      let qb = supabase.from("courses").select("*, lessons(youtube_id), categories(name,slug)").eq("published", true);
      if (cat) qb = qb.eq("category_id", cat);
      return (await qb.order("created_at", { ascending: false })).data ?? [];
    },
  });

  const filtered = (courses ?? []).filter((c: any) =>
    !q || c.title.toLowerCase().includes(q.toLowerCase()) || c.subtitle?.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h1 className="font-display text-4xl font-bold">All courses</h1>
        <p className="mt-2 text-muted-foreground">Browse {courses?.length ?? 0} curated tech courses.</p>

        <div className="mt-6 flex flex-col gap-4">
          <Input placeholder="Search courses…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-md" />
          <div className="flex flex-wrap gap-2">
            <Badge variant={cat === null ? "default" : "secondary"} onClick={() => setCat(null)} className="cursor-pointer rounded-full px-3 py-1">All</Badge>
            {(categories ?? []).map((c: any) => (
              <Badge key={c.id} variant={cat === c.id ? "default" : "secondary"} onClick={() => setCat(c.id)} className="cursor-pointer rounded-full px-3 py-1">
                {c.icon} {c.name}
              </Badge>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c: any) => <CourseCard key={c.id} course={c} />)}
          {filtered.length === 0 && <p className="col-span-full py-12 text-center text-muted-foreground">No courses found.</p>}
        </div>
      </div>
    </div>
  );
}
