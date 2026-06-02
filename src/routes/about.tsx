import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { Award, Users, Globe, Target } from "lucide-react";

export const Route = createFileRoute("/about")({ component: AboutPage });

function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">About TechBridge</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Bridging the gap between ambition and skill. We are on a mission to make quality tech education accessible, affordable, and actionable for learners across Nigeria and Africa.
          </p>
        </div>

        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Target, title: "Our Mission", body: "Democratize tech education by providing curated, practical courses that lead to real job outcomes." },
            { icon: Users, title: "Our Community", body: "A growing network of 50,000+ learners supporting each other through study groups, projects, and mentorship." },
            { icon: Award, title: "Our Standards", body: "Every course is reviewed for quality. We only publish content that is up-to-date and industry-relevant." },
            { icon: Globe, title: "Our Reach", body: "From Lagos to Nairobi, Accra to Kigali — learners across Africa trust TechBridge to level up their skills." },
          ].map((f) => (
            <div key={f.title} className="rounded-lg border border-border bg-card p-6">
              <div className="grid h-10 w-10 place-items-center rounded-md bg-primary/10 text-primary">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
