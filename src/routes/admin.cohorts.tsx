import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, X, Loader2, Users } from "lucide-react";
import { formatNaira } from "@/lib/format";

export const Route = createFileRoute("/admin/cohorts")({ component: AdminCohorts });

const STATUSES = ["upcoming", "live", "completed", "cancelled"];
const EMPTY = {
  title: "", description: "", instructor: "", instructor_bio: "",
  cover_url: "", price: 0, currency: "NGN", max_seats: 30,
  starts_at: "", ends_at: "", schedule: "", meeting_url: "",
  status: "upcoming", published: false,
};

function AdminCohorts() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState({ ...EMPTY });

  const { data: cohorts, isLoading } = useQuery({
    queryKey: ["admin-cohorts"],
    queryFn: async () => {
      const { data } = await (supabase as any)
        .from("cohorts")
        .select("id,title,instructor,price,max_seats,seats_taken,starts_at,status,published")
        .order("starts_at", { ascending: false });
      return data ?? [];
    },
  });

  const openNew = () => { setForm({ ...EMPTY }); setEditing({}); };
  const openEdit = (c: any) => {
    setForm({
      title: c.title ?? "", description: c.description ?? "",
      instructor: c.instructor ?? "", instructor_bio: c.instructor_bio ?? "",
      cover_url: c.cover_url ?? "", price: c.price ?? 0,
      currency: c.currency ?? "NGN", max_seats: c.max_seats ?? 30,
      starts_at: c.starts_at ? c.starts_at.slice(0, 16) : "",
      ends_at: c.ends_at ? c.ends_at.slice(0, 16) : "",
      schedule: c.schedule ?? "", meeting_url: c.meeting_url ?? "",
      status: c.status ?? "upcoming", published: c.published ?? false,
    });
    setEditing(c);
  };

  const save = useMutation({
    mutationFn: async () => {
      const payload = {
        ...form,
        price: Number(form.price),
        max_seats: Number(form.max_seats),
        starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null,
        ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
      };
      if (editing?.id) {
        const { error } = await (supabase as any).from("cohorts").update(payload).eq("id", editing.id);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await (supabase as any).from("cohorts").insert(payload);
        if (error) throw new Error(error.message);
      }
    },
    onSuccess: () => {
      toast.success(editing?.id ? "Cohort updated" : "Cohort created");
      qc.invalidateQueries({ queryKey: ["admin-cohorts"] });
      setEditing(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      if (!confirm("Delete this cohort? This will also remove all members.")) throw new Error("cancelled");
      const { error } = await (supabase as any).from("cohorts").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Cohort deleted");
      qc.invalidateQueries({ queryKey: ["admin-cohorts"] });
    },
    onError: (e: any) => { if (e.message !== "cancelled") toast.error(e.message); },
  });

  const f = (k: string) => (e: any) =>
    setForm((p) => ({ ...p, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const STATUS_CLS: Record<string, string> = {
    upcoming: "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400",
    live: "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400",
    completed: "bg-secondary text-muted-foreground",
    cancelled: "bg-red-100 text-red-700",
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Cohorts</h2>
        <Button size="sm" onClick={openNew}>
          <Plus className="mr-1.5 h-4 w-4" /> New cohort
        </Button>
      </div>

      {/* Modal */}
      {editing !== null && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-10">
          <div className="w-full max-w-2xl rounded-2xl border border-border bg-background p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">{editing?.id ? "Edit cohort" : "New cohort"}</h3>
              <button onClick={() => setEditing(null)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="label">Title</label>
                <input className="input" value={form.title} onChange={f("title")} placeholder="Frontend Bootcamp – Cohort 4" />
              </div>

              <div>
                <label className="label">Description</label>
                <textarea className="input min-h-[80px] resize-none" value={form.description} onChange={f("description")} placeholder="What will students learn?" />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Instructor name</label>
                  <input className="input" value={form.instructor} onChange={f("instructor")} placeholder="Tolu Adeyemi" />
                </div>
                <div>
                  <label className="label">Instructor bio (optional)</label>
                  <input className="input" value={form.instructor_bio} onChange={f("instructor_bio")} placeholder="Senior developer at…" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="label">Price (₦)</label>
                  <input className="input" type="number" min="0" value={form.price} onChange={f("price")} />
                </div>
                <div>
                  <label className="label">Max seats</label>
                  <input className="input" type="number" min="1" value={form.max_seats} onChange={f("max_seats")} />
                </div>
                <div>
                  <label className="label">Status</label>
                  <select className="input" value={form.status} onChange={f("status")}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Start date & time</label>
                  <input className="input" type="datetime-local" value={form.starts_at} onChange={f("starts_at")} />
                </div>
                <div>
                  <label className="label">End date & time (optional)</label>
                  <input className="input" type="datetime-local" value={form.ends_at} onChange={f("ends_at")} />
                </div>
              </div>

              <div>
                <label className="label">Schedule description</label>
                <input className="input" value={form.schedule} onChange={f("schedule")} placeholder="Tuesdays & Thursdays 7pm–9pm WAT" />
              </div>

              <div>
                <label className="label">Meeting URL (Zoom / Google Meet)</label>
                <input className="input" value={form.meeting_url} onChange={f("meeting_url")} placeholder="https://zoom.us/j/..." />
                <p className="mt-1 text-[11px] text-muted-foreground">Only visible to enrolled members</p>
              </div>

              <div>
                <label className="label">Cover image URL (optional)</label>
                <input className="input" value={form.cover_url} onChange={f("cover_url")} placeholder="https://..." />
              </div>

              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox" id="pub" checked={form.published} onChange={f("published")}
                  className="h-4 w-4 rounded border-border accent-primary"
                />
                <label htmlFor="pub" className="text-sm font-medium cursor-pointer">
                  Published (visible on the cohorts page)
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button onClick={() => save.mutate()} disabled={save.isPending}>
                {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save cohort"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      {isLoading ? (
        <div className="mt-10 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-secondary/50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold">Title</th>
                <th className="px-4 py-3 text-left font-semibold hidden sm:table-cell">Instructor</th>
                <th className="px-4 py-3 text-left font-semibold hidden md:table-cell">Price</th>
                <th className="px-4 py-3 text-left font-semibold hidden md:table-cell">Seats</th>
                <th className="px-4 py-3 text-left font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {cohorts?.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">No cohorts yet. Create the first one!</td></tr>
              )}
              {cohorts?.map((c: any) => (
                <tr key={c.id} className="hover:bg-secondary/30 transition">
                  <td className="px-4 py-3">
                    <div className="font-medium max-w-[180px] truncate">{c.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(c.starts_at).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">{c.instructor}</td>
                  <td className="px-4 py-3 hidden md:table-cell font-medium">{formatNaira(c.price)}</td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Users className="h-3.5 w-3.5" />
                      {c.seats_taken}/{c.max_seats}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      <span className={`w-fit rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${STATUS_CLS[c.status] ?? ""}`}>
                        {c.status}
                      </span>
                      {!c.published && (
                        <span className="text-[10px] text-muted-foreground">Draft</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(c)}
                        className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button onClick={() => remove.mutate(c.id)}
                        className="rounded p-1.5 text-muted-foreground hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-950/40 transition">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <style>{`
        .label { display: block; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted-foreground); margin-bottom: 0.375rem; }
        .input { display: block; width: 100%; border-radius: 0.5rem; border: 1px solid var(--border); background: var(--card); padding: 0.5rem 0.75rem; font-size: 0.875rem; outline: none; color: var(--foreground); }
        .input:focus { border-color: var(--primary); }
      `}</style>
    </div>
  );
}
