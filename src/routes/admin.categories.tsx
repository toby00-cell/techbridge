import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/categories")({ component: AdminCategories });

function AdminCategories() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<any>(null);
  const empty = { name: "", slug: "", description: "", icon: "📘", sort_order: 0 };

  const { data: cats } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => (await supabase.from("categories").select("*").order("sort_order")).data ?? [],
  });

  const save = useMutation({
    mutationFn: async (v: any) => {
      const payload = { ...v, sort_order: Number(v.sort_order) || 0 };
      if (editing?.id) {
        const { error } = await supabase.from("categories").update(payload).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("categories").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => { toast.success("Saved"); setEditing(null); qc.invalidateQueries({ queryKey: ["admin-categories"] }); },
    onError: (e: any) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("categories").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["admin-categories"] }); },
    onError: (e: any) => toast.error(e.message),
  });

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget).entries());
    save.mutate(fd);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">All categories</h2>
          <Button size="sm" onClick={() => setEditing(empty)}><Plus className="h-4 w-4" /> New</Button>
        </div>
        <div className="divide-y divide-border">
          {(cats ?? []).map((c: any) => (
            <div key={c.id} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{c.icon}</span>
                <div>
                  <div className="font-medium">{c.name}</div>
                  <div className="text-xs text-muted-foreground">/{c.slug}</div>
                </div>
              </div>
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" onClick={() => setEditing(c)}><Pencil className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" onClick={() => confirm("Delete?") && del.mutate(c.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {editing && (
        <Card className="p-6">
          <h3 className="font-display text-lg font-semibold">{editing.id ? "Edit" : "New"} category</h3>
          <form onSubmit={onSubmit} className="mt-4 space-y-3">
            <div><Label>Name</Label><Input name="name" defaultValue={editing.name} required maxLength={100} /></div>
            <div><Label>Slug</Label><Input name="slug" defaultValue={editing.slug} required pattern="[a-z0-9-]+" maxLength={50} /></div>
            <div><Label>Icon (emoji)</Label><Input name="icon" defaultValue={editing.icon} maxLength={4} /></div>
            <div><Label>Description</Label><Textarea name="description" defaultValue={editing.description} maxLength={500} /></div>
            <div><Label>Sort order</Label><Input type="number" name="sort_order" defaultValue={editing.sort_order} /></div>
            <div className="flex gap-2">
              <Button type="submit" disabled={save.isPending}>Save</Button>
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
