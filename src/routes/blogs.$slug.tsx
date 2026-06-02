import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/site-header";
import { Calendar, Clock, Eye, ArrowLeft, ArrowRight, Loader2 } from "lucide-react";

export const Route = createFileRoute("/blogs/$slug")({ component: BlogPost });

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

function BlogPost() {
  const { slug } = Route.useParams();

  const { data: post, isLoading } = useQuery({
    queryKey: ["blog_post", slug],
    staleTime: 0,
    queryFn: async () => {
      const res = await (supabase as any)
        .from("blog_posts")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      console.log("blog post result:", res);
      return res.data ?? null;
    },
  });

  useEffect(() => {
    if (!post?.id) return;
    (supabase as any).rpc("increment_blog_views", { post_id: post.id });
  }, [post?.id]);

  const { data: related } = useQuery({
    enabled: !!post,
    queryKey: ["blog_related", post?.id, post?.tag],
    queryFn: async () => {
      const { data } = await (supabase as any)
        .from("blog_posts")
        .select("id,slug,title,excerpt,tag,published_at,read_time")
        .eq("published", true)
        .eq("tag", post!.tag)
        .neq("id", post!.id)
        .order("published_at", { ascending: false })
        .limit(3);
      return data ?? [];
    },
  });

  if (isLoading) return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    </div>
  );

  if (!post) return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-2xl px-4 py-24 text-center text-muted-foreground">
        Post not found.{" "}
        <Link to="/blogs" className="text-primary underline">Back to blog</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <div className="border-b border-border bg-secondary/20">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <Link to="/blogs" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-4 w-4" /> Blog
          </Link>
          <div className="mt-5">
            <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${tagClass(post.tag)}`}>
              {post.tag}
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-black tracking-tight leading-tight sm:text-4xl">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="mt-4 text-lg text-muted-foreground leading-relaxed">{post.excerpt}</p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-5 text-sm text-muted-foreground">
            {post.published_at && (
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                {new Date(post.published_at).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })}
              </span>
            )}
            {post.read_time && (
              <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {post.read_time}</span>
            )}
            <span className="flex items-center gap-1.5">
              <Eye className="h-4 w-4" /> {(post.views + 1).toLocaleString()} views
            </span>
          </div>
        </div>
      </div>

      {post.cover_url && (
        <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6">
          <div className="overflow-hidden rounded-xl border border-border">
            <img src={post.cover_url} alt={post.title} className="w-full object-cover max-h-[400px]" />
          </div>
        </div>
      )}

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {post.content ? (
          <div
            className="prose prose-neutral dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        ) : (
          <div className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
            Full article content coming soon.
          </div>
        )}

        <div className="mt-16 border-t border-border pt-8 flex items-center justify-between">
          <Link to="/blogs" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            <ArrowLeft className="h-4 w-4" /> All articles
          </Link>
          <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${tagClass(post.tag)}`}>
            {post.tag}
          </span>
        </div>
      </div>

      {related && related.length > 0 && (
        <div className="border-t border-border bg-secondary/20">
          <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
            <h2 className="text-xl font-bold">More in {post.tag}</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {related.map((r: any) => (
                <Link key={r.id} to="/blogs/$slug" params={{ slug: r.slug }}
                  className="group rounded-xl border border-border bg-card p-4 hover:border-primary/40 transition">
                  <span className={`text-[10px] font-bold uppercase tracking-wider rounded-full px-2 py-0.5 ${tagClass(r.tag)}`}>
                    {r.tag}
                  </span>
                  <h3 className="mt-2 text-sm font-bold leading-snug group-hover:text-primary transition-colors line-clamp-2">
                    {r.title}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{r.excerpt}</p>
                  <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                    Read <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}