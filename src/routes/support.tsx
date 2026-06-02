import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { Heart, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/support")({ component: SupportPage });

function SupportPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Support TechBridge</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Help us keep quality tech education accessible and affordable for everyone. Your support powers free content, scholarships, and community programs.
          </p>
        </div>

        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { title: "Scholarship Fund", body: "Sponsor a learner who can't afford a course. We match your donation to students in underserved communities." },
            { title: "Content Sponsorship", body: "Fund the creation of a new course track. Get your brand featured on the course landing page." },
            { title: "Mentorship Program", body: "Volunteer as a mentor or donate to expand our peer mentorship matching platform." },
          ].map((item) => (
            <div key={item.title} className="rounded-lg border border-border bg-card p-7 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-primary/10 text-primary">
                <Heart className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
              <Button asChild variant="outline" className="mt-5">
                <Link to="/contact">Get in touch <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
