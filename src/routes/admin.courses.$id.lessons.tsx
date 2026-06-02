import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Pencil, ChevronLeft, GripVertical } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/courses/$id/lessons")({ component: AdminLessons });

function extractYoutubeId(input: string) {
  const m = input.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : input.trim();
}

function AdminLessons() {
  const { id } = Route.useParams();
  const { isAdmin, loading } = useAuth();
  const qc = useQueryClient();
  const [editing, setEditing] = useState<any>(null);

  const { data } = useQuery({
    enabled: !loading && isAdmin,
    queryKey: ["admin-course", id],
    queryFn: async () => {
      const { data: course } = await supabase.from("courses").select("id,title,slug").eq("id", id).maybeSingle();
      const { data: lessons } = await supabase.from("lessons").select("*").eq("course_id", id).order("position");
      return { course, lessons: lessons ?? [] };
    },
  });

  const save = useMutation({
    mutationFn: async (v: any) => {
      const youtube_id = extractYoutubeId(v.youtube_id);
      const payload = {
        course_id: id, title: v.title, description: v.description, youtube_id,
        duration_seconds: Number(v.duration_seconds) || 0,
        position: Number(v.position) || 0,
      };
      if (editing?.id) {
        const { error } = await supabase.from("lessons").update(payload).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("lessons").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => { toast.success("Saved"); setEditing(null); qc.invalidateQueries({ queryKey: ["admin-course", id] }); },
    onError: (e: any) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (lid: string) => { const { error } = await supabase.from("lessons").delete().eq("id", lid); if (error) throw error; },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-course", id] }),
  });

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    save.mutate(Object.fromEntries(new FormData(e.currentTarget).entries()));
  }

  const empty = { title: "", description: "", youtube_id: "", duration_seconds: 0, position: (data?.lessons.length ?? 0) + 1 };

  if (!isAdmin) return <div className="min-h-screen"><SiteHeader /></div>;
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Link to="/admin/courses" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft className="h-4 w-4" /> Back to courses</Link>
        <h1 className="mt-2 font-display text-3xl font-bold">Lessons — {data?.course?.title}</h1>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_400px]">
          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">{data?.lessons.length ?? 0} lessons</h2>
              <Button size="sm" onClick={() => setEditing(empty)}><Plus className="h-4 w-4" /> New lesson</Button>
            </div>
            <ul className="divide-y divide-border">
              {(data?.lessons ?? []).map((l: any) => (
                <li key={l.id} className="flex items-center gap-3 py-3">
                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                  <div className="w-8 text-xs text-muted-foreground">{l.position}</div>
                  <div className="flex-1 min-w-0">
                    <div className="truncate font-medium">{l.title}</div>
                    <div className="text-xs text-muted-foreground">YouTube: {l.youtube_id}</div>
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => setEditing(l)}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => confirm("Delete?") && del.mutate(l.id)}><Trash2 className="h-4 w-4" /></Button>
                </li>
              ))}
            </ul>
          </Card>

          {editing && (
            <Card className="p-6">
              <h3 className="font-display text-lg font-semibold">{editing.id ? "Edit" : "New"} lesson</h3>
              <form onSubmit={onSubmit} className="mt-4 space-y-3">
                <div><Label>Title</Label><Input name="title" defaultValue={editing.title} required maxLength={200} /></div>
                <div><Label>YouTube URL or ID</Label><Input name="youtube_id" defaultValue={editing.youtube_id} required placeholder="https://youtu.be/xxxxxxxxxxx" /></div>
                <div><Label>Description</Label><Textarea name="description" defaultValue={editing.description} maxLength={1000} /></div>
                <div className="grid grid-cols-2 gap-2">
                  <div><Label>Position</Label><Input type="number" name="position" defaultValue={editing.position} /></div>
                  <div><Label>Duration (sec)</Label><Input type="number" name="duration_seconds" defaultValue={editing.duration_seconds} /></div>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button type="submit" disabled={save.isPending}>Save</Button>
                  <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
                </div>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
