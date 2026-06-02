import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/courses")({ component: AdminCourses });

function AdminCourses() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<any>(null);

  const { data: cats } = useQuery({ queryKey: ["cats"], queryFn: async () => (await supabase.from("categories").select("*").order("sort_order")).data ?? [] });
  const { data: courses } = useQuery({
    queryKey: ["admin-courses"],
    queryFn: async () => (await supabase.from("courses").select("*, categories(name), lessons(id)").order("created_at", { ascending: false })).data ?? [],
  });

  const save = useMutation({
    mutationFn: async (v: any) => {
      const payload = {
        ...v,
        published: v.published === "on" || v.published === true,
        duration_minutes: Number(v.duration_minutes) || 0,
        sort_order: Number(v.sort_order) || 0,
        updated_at: new Date().toISOString(),
      };
      if (editing?.id) {
        const { error } = await supabase.from("courses").update(payload).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("courses").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => { toast.success("Saved"); setEditing(null); qc.invalidateQueries({ queryKey: ["admin-courses"] }); },
    onError: (e: any) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("courses").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["admin-courses"] }); },
    onError: (e: any) => toast.error(e.message),
  });

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v: any = Object.fromEntries(fd.entries());
    v.published = fd.get("published") === "on";
    save.mutate(v);
  }

  const empty = { category_id: cats?.[0]?.id ?? "", title: "", slug: "", subtitle: "", description: "", thumbnail_url: "", level: "Beginner", instructor: "", duration_minutes: 0, published: true, sort_order: 0 };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">All courses</h2>
          <Button size="sm" onClick={() => setEditing(empty)}><Plus className="h-4 w-4" /> New</Button>
        </div>
        <div className="divide-y divide-border">
          {(courses ?? []).map((c: any) => (
            <div key={c.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">{c.title}</div>
                <div className="text-xs text-muted-foreground">{c.categories?.name} · {c.lessons?.length ?? 0} lessons {c.published ? "" : "· draft"}</div>
              </div>
              <div className="flex gap-1">
                <Button asChild size="icon" variant="ghost"><Link to="/admin/courses/$id/lessons" params={{ id: c.id }} title="Lessons"><Plus className="h-4 w-4" /></Link></Button>
                <Button size="icon" variant="ghost" onClick={() => setEditing(c)}><Pencil className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" onClick={() => confirm("Delete this course?") && del.mutate(c.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {editing && (
        <Card className="p-6">
          <h3 className="font-display text-lg font-semibold">{editing.id ? "Edit" : "New"} course</h3>
          <form onSubmit={onSubmit} className="mt-4 space-y-3">
            <div>
              <Label>Category</Label>
              <Select name="category_id" defaultValue={editing.category_id}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{(cats ?? []).map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Title</Label><Input name="title" defaultValue={editing.title} required maxLength={200} /></div>
            <div><Label>Slug</Label><Input name="slug" defaultValue={editing.slug} required pattern="[a-z0-9-]+" maxLength={100} /></div>
            <div><Label>Subtitle</Label><Input name="subtitle" defaultValue={editing.subtitle} maxLength={300} /></div>
            <div><Label>Description</Label><Textarea name="description" defaultValue={editing.description} maxLength={2000} /></div>
            <div><Label>Thumbnail URL</Label><Input name="thumbnail_url" defaultValue={editing.thumbnail_url} /></div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Level</Label>
                <Select name="level" defaultValue={editing.level}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{["Beginner","Intermediate","Advanced"].map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Duration (min)</Label><Input type="number" name="duration_minutes" defaultValue={editing.duration_minutes} /></div>
            </div>
            <div><Label>Instructor</Label><Input name="instructor" defaultValue={editing.instructor} maxLength={100} /></div>
            <div className="flex items-center justify-between"><Label>Published</Label><Switch name="published" defaultChecked={editing.published} /></div>
            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={save.isPending}>Save</Button>
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
