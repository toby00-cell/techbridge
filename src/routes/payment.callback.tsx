import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { verifyPayment } from "@/lib/payments.functions";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { toast } from "sonner";

type Search = { reference?: string; trxref?: string };

export const Route = createFileRoute("/payment/callback")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    reference: typeof s.reference === "string" ? s.reference : undefined,
    trxref: typeof s.trxref === "string" ? s.trxref : undefined,
  }),
  component: PaymentCallback,
});

function PaymentCallback() {
  const { reference, trxref } = Route.useSearch();
  const ref = reference ?? trxref;
  const verify = useServerFn(verifyPayment);
  const nav = useNavigate();
  const [status, setStatus] = useState<"verifying" | "success" | "error">("verifying");
  const [message, setMessage] = useState("");
  const [slug, setSlug] = useState<string | null>(null);

  useEffect(() => {
    if (!ref) { setStatus("error"); setMessage("Missing payment reference"); return; }
    let cancelled = false;
    (async () => {
      try {
        const res = await verify({ data: { reference: ref } });
        if (cancelled) return;
        setSlug(res.courseSlug);
        setStatus("success");
        toast.success("Payment confirmed — you now have full access!");
        // Redirect to the course learn page after 2s
        setTimeout(() => nav({ to: "/courses/$slug/learn", params: { slug: res.courseSlug } }), 2000);
      } catch (e: any) {
        if (cancelled) return;
        setStatus("error");
        setMessage(e?.message ?? "Payment verification failed");
      }
    })();
    return () => { cancelled = true; };
  }, [ref]);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto grid max-w-md place-items-center px-4 py-24 text-center">

        {status === "verifying" && (
          <>
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <h1 className="mt-6 font-display text-2xl font-bold">Verifying payment…</h1>
            <p className="mt-2 text-sm text-muted-foreground">Hold on while we confirm your transaction with Paystack.</p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-950/40">
              <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
            </div>
            <h1 className="mt-6 font-display text-2xl font-bold">Payment successful! 🎉</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              You now have full access to all courses in this category. Redirecting you now…
            </p>
            {slug && (
              <Button
                className="mt-6"
                onClick={() => nav({ to: "/courses/$slug/learn", params: { slug } })}
              >
                Start learning →
              </Button>
            )}
          </>
        )}

        {status === "error" && (
          <>
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-100 dark:bg-red-950/40">
              <XCircle className="h-10 w-10 text-red-600 dark:text-red-400" />
            </div>
            <h1 className="mt-6 font-display text-2xl font-bold">Payment failed</h1>
            <p className="mt-2 text-sm text-muted-foreground">{message}</p>
            <div className="mt-6 flex gap-3">
              <Button variant="outline" onClick={() => nav({ to: "/courses" })}>
                Browse courses
              </Button>
              <Button onClick={() => nav({ to: "/dashboard" })}>
                Go to dashboard
              </Button>
            </div>
          </>
        )}

      </div>
    </div>
  );
}