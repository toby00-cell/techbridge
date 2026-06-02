import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Check, Sparkles } from "lucide-react";

export const Route = createFileRoute("/premium")({ component: PremiumPage });

function PremiumPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" /> Premium Access
          </div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
            Unlock everything with Premium
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Get unlimited access to every course, exclusive projects, live sessions, and priority certificate issuance.
          </p>
        </div>

        <div className="mt-14 mx-auto max-w-md rounded-2xl border border-border bg-card p-8 shadow-lg">
          <div className="text-center">
            <h3 className="text-2xl font-bold">Premium Plan</h3>
            <div className="mt-4 flex items-baseline justify-center gap-1">
              <span className="text-5xl font-extrabold">₦25,000</span>
              <span className="text-muted-foreground">/year</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">Billed annually. Cancel anytime.</p>
          </div>

          <ul className="mt-8 space-y-3">
            {[
              "Unlimited access to all courses",
              "Exclusive premium-only tracks",
              "Live Q&A sessions with instructors",
              "Priority certificate processing",
              "Downloadable resources & source code",
              "Community Discord access",
              "1-on-1 resume review",
            ].map((feature) => (
              <li key={feature} className="flex items-start gap-3 text-sm">
                <Check className="h-5 w-5 shrink-0 text-[oklch(0.65_0.18_150)]" />
                {feature}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-3">
            <Button asChild size="lg" className="w-full">
              <Link to="/auth">Get Premium →</Link>
            </Button>
            <Button asChild variant="ghost" size="lg" className="w-full">
              <Link to="/courses">Browse courses first</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
