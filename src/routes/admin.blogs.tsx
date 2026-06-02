import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { BookOpen, GraduationCap, Users, Award, FileText, Zap } from "lucide-react";

export const Route = createFileRoute("/admin/blogs")({ component: AdminOverview });

function AdminOverview() {
  const { data } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [
        { count: courses },
        { count: cats },
        { count: enrolls },
        { count: certs },
        { count: blogs },
        { count: cohorts },
        { count: cohortMembers },
      ] = await Promise.all([
        supabase.from("courses").select("*", { count: "exact", head: true }),
        supabase.from("categories").select("*", { count: "exact", head: true }),
        supabase.from("enrollments").select("*", { count: "exact", head: true }),
        supabase.from("certificates").select("*", { count: "exact", head: true }),
        (supabase as any).from("blog_posts").select("*", { count: "exact", head: true }),
        (supabase as any).from("cohorts").select("*", { count: "exact", head: true }),
        (supabase as any).from("cohort_members").select("*", { count: "exact", head: true }),
      ]);
      return { courses, cats, enrolls, certs, blogs, cohorts, cohortMembers };
    },
  });

  const stats = [
    { label: "Categories",       value: data?.cats          ?? "—", icon: BookOpen,     to: "/admin/categories", color: "text-blue-500" },
    { label: "Courses",          value: data?.courses       ?? "—", icon: GraduationCap, to: "/admin/courses",    color: "text-purple-500" },
    { label: "Enrollments",      value: data?.enrolls       ?? "—", icon: Users,         to: "/admin/courses",    color: "text-green-500" },
    { label: "Certificates",     value: data?.certs         ?? "—", icon: Award,         to: "/admin/courses",    color: "text-yellow-500" },
    { label: "Blog posts",       value: data?.blogs         ?? "—", icon: FileText,      to: "/admin/blogs",      color: "text-pink-500" },
    { label: "Cohorts",          value: data?.cohorts       ?? "—", icon: Zap,           to: "/admin/cohorts",    color: "text-orange-500" },
    { label: "Cohort members",   value: data?.cohortMembers ?? "—", icon: Users,         to: "/admin/cohorts",    color: "text-teal-500" },
  ];

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.label} to={s.to as any}>
              <Card className="p-6 hover:border-primary/40 transition cursor-pointer">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">{s.label}</div>
                  <Icon className={`h-4 w-4 ${s.color}`} />
                </div>
                <div className="mt-2 font-display text-3xl font-bold">{s.value}</div>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Quick links */}
      <div className="mt-10">
        <h2 className="text-lg font-semibold">Quick actions</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {[
            { label: "Add category",  to: "/admin/categories" },
            { label: "Add course",    to: "/admin/courses" },
            { label: "New blog post", to: "/admin/blogs" },
            { label: "New cohort",    to: "/admin/cohorts" },
          ].map((a) => (
            <Link
              key={a.label}
              to={a.to as any}
              className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold hover:border-primary/50 hover:bg-secondary transition"
            >
              + {a.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}