import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import jsPDF from "jspdf";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Award, Download } from "lucide-react";

export const Route = createFileRoute("/courses/$slug/certificate")({ component: CertificatePage });

function CertificatePage() {
  const { slug } = Route.useParams();
  const { user, loading } = useAuth();
  const nav = useNavigate();
  useEffect(() => { if (!loading && !user) nav({ to: "/auth" }); }, [user, loading, nav]);

  const { data } = useQuery({
    enabled: !!user,
    queryKey: ["cert", slug, user?.id],
    queryFn: async () => {
      const { data: course } = await supabase.from("courses").select("id,title,instructor").eq("slug", slug).maybeSingle();
      if (!course) return null;
      const { data: cert } = await supabase.from("certificates").select("*").eq("user_id", user!.id).eq("course_id", course.id).maybeSingle();
      const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user!.id).maybeSingle();
      return { course, cert, profile };
    },
  });

  if (!data) return <div className="min-h-screen"><SiteHeader /></div>;
  if (!data.cert) return <div className="min-h-screen"><SiteHeader /><div className="mx-auto max-w-md py-20 text-center text-muted-foreground">Complete all lessons to unlock your certificate.</div></div>;

  const name = data.profile?.full_name ?? "Student";
  const date = new Date(data.cert.issued_at).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  const certId = data.cert.id.slice(0, 8).toUpperCase();

  function download() {
    const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
    const w = doc.internal.pageSize.getWidth();
    const h = doc.internal.pageSize.getHeight();

    // bg
    doc.setFillColor(15, 14, 30); doc.rect(0, 0, w, h, "F");
    // inner border
    doc.setDrawColor(167, 139, 250); doc.setLineWidth(2);
    doc.rect(30, 30, w - 60, h - 60);
    doc.setLineWidth(0.5); doc.rect(40, 40, w - 80, h - 80);

    doc.setTextColor(167, 139, 250);
    doc.setFont("helvetica", "bold"); doc.setFontSize(14);
    doc.text("LEARNHUB", w / 2, 90, { align: "center" });

    doc.setTextColor(255, 255, 255); doc.setFontSize(36);
    doc.text("Certificate of Completion", w / 2, 150, { align: "center" });

    doc.setFont("helvetica", "normal"); doc.setFontSize(14); doc.setTextColor(200, 200, 220);
    doc.text("This certifies that", w / 2, 200, { align: "center" });

    doc.setFont("helvetica", "bold"); doc.setFontSize(34); doc.setTextColor(255, 255, 255);
    doc.text(name, w / 2, 250, { align: "center" });

    doc.setFont("helvetica", "normal"); doc.setFontSize(14); doc.setTextColor(200, 200, 220);
    doc.text("has successfully completed the course", w / 2, 290, { align: "center" });

    doc.setFont("helvetica", "bold"); doc.setFontSize(22); doc.setTextColor(167, 139, 250);
    doc.text(data!.course.title, w / 2, 335, { align: "center", maxWidth: w - 200 });

    doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.setTextColor(180, 180, 200);
    doc.text(`Issued ${date}`, w / 2, h - 110, { align: "center" });
    doc.text(`Certificate ID: ${certId}`, w / 2, h - 90, { align: "center" });

    doc.save(`certificate-${slug}.pdf`);
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <Award className="mx-auto h-16 w-16 text-accent" />
        <h1 className="mt-4 font-display text-4xl font-bold">Congratulations, {name}!</h1>
        <p className="mt-3 text-muted-foreground">You've completed <span className="text-foreground">{data.course.title}</span>.</p>
        <div className="mt-8 rounded-2xl border border-border bg-card p-10 glow">
          <div className="text-xs uppercase tracking-widest text-accent">TechBridge</div>
          <div className="mt-2 font-display text-2xl">Certificate of Completion</div>
          <div className="mt-6 text-sm text-muted-foreground">Awarded to</div>
          <div className="mt-1 font-display text-3xl font-bold">{name}</div>
          <div className="mt-4 text-sm text-muted-foreground">for completing</div>
          <div className="mt-1 font-display text-xl text-accent">{data.course.title}</div>
          <div className="mt-6 text-xs text-muted-foreground">Issued {date} · ID {certId}</div>
        </div>
        <Button onClick={download} size="lg" className="mt-8"><Download className="h-4 w-4" /> Download PDF</Button>
      </div>
    </div>
  );
}
