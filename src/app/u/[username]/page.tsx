import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FollowButton } from "@/components/public/follow-button";
import { PublicFigureCard } from "@/components/public/figure-card";
import { PublicHeader } from "@/components/public/public-header";
import { getPublicProfile, signPhotoUrls, type PublicFigure, type PublicSeries } from "@/lib/public";
import { createClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { username } = await params;
  const supabase = await createClient();
  const profile = await getPublicProfile(supabase, username);
  if (!profile) return { title: "Not found", robots: { index: false } };
  const name = profile.display_name || profile.username;
  return {
    title: `${name}'s collection`,
    description: profile.bio || `Minifigure collection of ${name} on MiniVerse.`,
    openGraph: { title: `${name}'s collection`, description: profile.bio || undefined },
  };
}

function Count({ n, label }: { n: number; label: string }) {
  return (
    <span>
      <span className="font-mono text-foreground">{n}</span> {label}
    </span>
  );
}

export default async function PublicProfilePage({ params }: Params) {
  const { username } = await params;
  const supabase = await createClient();
  const [{ data: auth }, profile] = await Promise.all([
    supabase.auth.getUser(),
    getPublicProfile(supabase, username),
  ]);
  if (!profile) notFound();

  const [figuresRes, seriesRes] = await Promise.all([
    supabase.rpc("get_public_figures", { p_username: username }),
    supabase.rpc("get_public_series", { p_username: username }),
  ]);
  const figures = (figuresRes.data ?? []) as PublicFigure[];
  const series = ((seriesRes.data ?? []) as PublicSeries[]).map((s) => ({
    ...s,
    owned_count: Number(s.owned_count),
  }));
  const photos = await signPhotoUrls(supabase, figures.map((f) => f.photo_path));

  const wishlist = figures.filter((f) => f.status === "wishlist").length;
  const isOwnProfile = auth.user?.id === profile.id;

  return (
    <div className="min-h-dvh">
      <PublicHeader signedIn={Boolean(auth.user)} />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-pixel text-4xl tracking-tight">{profile.display_name || profile.username}</h1>
            <p className="mt-1 font-mono text-sm text-muted-foreground">@{profile.username}</p>
            {profile.bio && <p className="mt-4 max-w-xl text-sm">{profile.bio}</p>}
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
              <Count n={profile.figure_count} label="figures" />
              <Count n={wishlist} label="on wishlist" />
              <Count n={profile.follower_count} label="followers" />
              <Count n={profile.following_count} label="following" />
            </p>
          </div>
          {isOwnProfile ? (
            <Link href="/settings" className="text-sm text-brand-text underline-offset-4 hover:underline">
              Edit your profile
            </Link>
          ) : (
            <FollowButton username={profile.username} isFollowing={profile.is_following} signedIn={Boolean(auth.user)} />
          )}
        </div>

        {series.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-3 font-pixel text-xl">Series</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {series.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/u/${profile.username}/series/${s.id}`}
                    className="block rounded-[10px] border bg-card p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/60"
                  >
                    <p className="truncate font-medium">{s.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {s.owned_count} owned, {Math.max(0, s.total_count - s.owned_count)} to find
                    </p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${Math.min(100, (s.owned_count / s.total_count) * 100)}%` }}
                      />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-10">
          <h2 className="mb-3 font-pixel text-xl">Figures</h2>
          {figures.length === 0 ? (
            <p className="rounded-[10px] border p-8 text-sm text-muted-foreground">Nothing shared yet.</p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {figures.map((f) => (
                <PublicFigureCard
                  key={f.id}
                  id={f.id}
                  name={f.name}
                  subtitle={f.series_name}
                  status={f.status}
                  rating={f.rating}
                  review={f.review}
                  photoUrl={f.photo_path ? photos.get(f.photo_path) : undefined}
                />
              ))}
            </ul>
          )}
        </section>

        <p className="mt-12 text-xs text-muted-foreground">
          Made with <Link href="/" className="text-brand-text underline-offset-4 hover:underline">MiniVerse</Link>
        </p>
      </main>
    </div>
  );
}
