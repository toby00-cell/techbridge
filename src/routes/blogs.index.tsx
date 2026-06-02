import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/site-header";
import { Calendar, Clock, Eye, ArrowRight, BookOpen } from "lucide-react";

export const Route = createFileRoute("/blogs/")({ component: BlogsPage });

const TAG_COLORS: Record<string, string> = {
  Career:    "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400",
  Skills:    "bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400",
  Education: "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400",
  Projects:  "bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400",
  Backend:   "bg-yellow-100 text-yellow-700 dark:bg-yellow-950/40 dark:text-yellow-400",
  Frontend:  "bg-pink-100 text-pink-700 dark:bg-pink-950/40 dark:text-pink-400",
  General:   "bg-secondary text-muted-foreground",
};

function tagClass(tag: string) {
  return TAG_COLORS[tag] ?? TAG_COLORS.General;
}

function BlogsPage() {
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const { data: posts, isLoading } = useQuery({
    queryKey: ["blog_posts"],
    queryFn: async () => {
      const { data } = await supabase
        .from("blog_posts")
        .select("id,slug,title,excerpt,tag,published_at,read_time,views,cover_url")
        .eq("published", true)
        .order("published_at", { ascending: false });
      return data ?? [];
    },
  });

  const allTags = Array.from(new Set((posts ?? []).map((p: any) => p.tag))).sort();
  const filtered = activeTag ? (posts ?? []).filter((p: any) => p.tag === activeTag) : (posts ?? []);
  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="min-h-screen">
      <SiteHeader />

      {/* Hero banner */}
      <section className="border-b border-border bg-secondary/30">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            <BookOpen className="h-3.5 w-3.5" /> TechBridge Blog
          </div>
          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
            Learn. Grow. Build.
          </h1>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Practical guides, career tips, and tech deep-dives for Nigerian and African developers.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">

        {/* Tag filter pills */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTag(null)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              !activeTag
                ? "bg-foreground text-background"
                : "bg-secondary text-muted-foreground hover:bg-secondary/80"
            }`}
          >
            All
          </button>
          {allTags.map((tag: string) => (
            <button
              key={tag}
              onClick={() => setActiveTag(tag === activeTag ? null : tag)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                activeTag === tag
                  ? "bg-foreground text-background"
                  : "bg-secondary text-muted-foreground hover:bg-secondary/80"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {isLoading && (
          <div className="mt-16 text-center text-muted-foreground">Loading posts…</div>
        )}

        {!isLoading && filtered.length === 0 && (
          <div className="mt-16 text-center text-muted-foreground">No posts yet. Check back soon!</div>
        )}

        {/* Featured post */}
        {featured && (
          <div className="mt-8">
            <Link
              to="/blogs/$slug"
              params={{ slug: featured.slug }}
              className="group grid gap-0 overflow-hidden rounded-2xl border border-border bg-card transition hover:border-primary/40 hover:shadow-lg sm:grid-cols-2"
            >
              {/* Cover image or placeholder */}
              <div className="aspect-video sm:aspect-auto overflow-hidden bg-secondary">
                {featured.cover_url ? (
                  <img
                    src={featured.cover_url}
                    alt={featured.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full min-h-[200px] items-center justify-center bg-gradient-to-br from-primary/10 to-secondary text-6xl">
                    ✍️
                  </div>
                )}
              </div>
              <div className="flex flex-col justify-center p-8">
                <span className={`w-fit rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${tagClass(featured.tag)}`}>
                  {featured.tag}
                </span>
                <h2 className="mt-3 text-2xl font-bold leading-snug group-hover:text-primary transition-colors sm:text-3xl">
                  {featured.title}
                </h2>
                <p className="mt-3 text-sm text-muted-foreground line-clamp-3">
                  {featured.excerpt}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  {featured.published_at && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(featured.published_at).toLocaleDateString("en-NG", {
                        day: "numeric", month: "short", year: "numeric",
                      })}
                    </span>
                  )}
                  {featured.read_time && (
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {featured.read_time}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" /> {featured.views?.toLocaleString()} views
                  </span>
                </div>
                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                  Read article <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          </div>
        )}

        {/* Rest of posts grid */}
        {rest.length > 0 && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((post: any) => (
              <Link
                key={post.id}
                to="/blogs/$slug"
                params={{ slug: post.slug }}
                className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition hover:border-primary/40 hover:shadow-md"
              >
                {/* Cover */}
                <div className="aspect-video overflow-hidden bg-secondary">
                  {post.cover_url ? (
                    <img
                      src={post.cover_url}
                      alt={post.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/10 to-secondary text-4xl">
                      ✍️
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <span className={`w-fit rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${tagClass(post.tag)}`}>
                    {post.tag}
                  </span>
                  <h3 className="mt-3 font-bold leading-snug group-hover:text-primary transition-colors">
                    {post.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm text-muted-foreground line-clamp-2">
                    {post.excerpt}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground border-t border-border pt-3">
                    {post.published_at && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(post.published_at).toLocaleDateString("en-NG", {
                          day: "numeric", month: "short",
                        })}
                      </span>
                    )}
                    {post.read_time && (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {post.read_time}
                      </span>
                    )}
                    <span className="flex items-center gap-1 ml-auto">
                      <Eye className="h-3 w-3" /> {post.views?.toLocaleString()}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}