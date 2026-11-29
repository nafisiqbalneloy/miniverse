import { Search, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PixelPlaceholder } from "@/components/minifigs/pixel-placeholder";
import { Stars } from "@/components/minifigs/star-rating";
import { StatusBadge } from "@/components/minifigs/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signPhotoUrls, type Collector, type FeedItem } from "@/lib/public";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Explore" };

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim().slice(0, 60);
  const supabase = await createClient();

  const [collectorsRes, feedRes] = await Promise.all([
    supabase.rpc("list_public_profiles", { p_query: query, p_limit: 24 }),
    query ? Promise.resolve({ data: [] }) : supabase.rpc("get_feed", { p_limit: 12 }),
  ]);
  const collectors = (collectorsRes.data ?? []) as Collector[];
  const feed = (feedRes.data ?? []) as FeedItem[];
  const photos = await signPhotoUrls(supabase, feed.map((f) => f.photo_path));

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <div>
        <h1 className="font-pixel text-3xl tracking-tight">Explore</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          See other collectors&apos; shelves. Follow people to see what they add.
        </p>
      </div>

      <form role="search" className="flex max-w-md gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" aria-hidden />
          <Input name="q" defaultValue={query} aria-label="Search collectors" placeholder="Search collectors" className="h-9 pl-8" />
        </div>
        <Button type="submit" variant="outline" className="h-9">
          Search
        </Button>
      </form>

      {!query && (
        <section>
          <h2 className="mb-3 font-pixel text-xl">From people you follow</h2>
          {feed.length === 0 ? (
            <p className="rounded-[10px] border p-6 text-sm text-muted-foreground">
              Nothing here yet. Follow a collector below and their new figures will show up here.
            </p>
          ) : (
            <ul className="divide-y overflow-hidden rounded-[10px] border bg-card">
              {feed.map((f) => {
                const url = f.photo_path ? photos.get(f.photo_path) : undefined;
                return (
                  <li key={f.id} className="flex items-center gap-3 px-3 py-2.5">
                    <div className="size-10 shrink-0 overflow-hidden rounded-md border">
                      {url ? (
                        // eslint-disable-next-line @next/next/no-img-element -- signed URL
                        <img src={url} alt="" className="size-full object-cover" />
                      ) : (
                        <PixelPlaceholder seed={f.id} name={f.name} />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{f.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        <Link href={`/u/${f.username}`} className="text-brand-text underline-offset-4 hover:underline">
                          @{f.username}
                        </Link>
                        {f.review ? ` · ${f.review}` : ""}
                      </p>
                    </div>
                    <Stars value={f.rating} className="hidden sm:inline-flex" />
                    <StatusBadge status={f.status} />
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      <section>
        <h2 className="mb-3 font-pixel text-xl">{query ? `Collectors matching "${query}"` : "Collectors"}</h2>
        {collectors.length === 0 ? (
          <p className="rounded-[10px] border p-6 text-sm text-muted-foreground">
            {query
              ? "No public collectors match that."
              : "No one has made their profile public yet. Turn yours on in Settings to be the first."}
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {collectors.map((c) => (
              <li key={c.username}>
                <Link
                  href={`/u/${c.username}`}
                  className="block rounded-[10px] border bg-card p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/60"
                >
                  <p className="truncate font-medium">{c.display_name || c.username}</p>
                  <p className="truncate font-mono text-xs text-muted-foreground">@{c.username}</p>
                  {c.bio && <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{c.bio}</p>}
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Users className="size-3.5" aria-hidden />
                    <span className="font-mono text-foreground">{Number(c.figure_count)}</span> figures,{" "}
                    <span className="font-mono text-foreground">{Number(c.follower_count)}</span> followers
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
