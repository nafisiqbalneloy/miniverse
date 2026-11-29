import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicFigureCard } from "@/components/public/figure-card";
import { PublicHeader } from "@/components/public/public-header";
import { getPublicProfile, signPhotoUrls, type PublicFigure, type PublicSeries } from "@/lib/public";
import { createClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ username: string; id: string }> };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function load(username: string, id: string) {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const [profile, seriesRes] = await Promise.all([
    getPublicProfile(supabase, username),
    supabase.rpc("get_public_series", { p_username: username }),
  ]);
  const series = ((seriesRes.data ?? []) as PublicSeries[]).find((s) => s.id === id);
  if (!profile || !series) return null;
  return { supabase, profile, series: { ...series, owned_count: Number(series.owned_count) } };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { username, id } = await params;
  const data = await load(username, id);
  if (!data) return { title: "Not found", robots: { index: false } };
  return { title: `${data.series.name} by @${data.profile.username}` };
}

export default async function PublicSeriesPage({ params }: Params) {
  const { username, id } = await params;
  const data = await load(username, id);
  if (!data) notFound();
  const { supabase, profile, series } = data;

  const [{ data: auth }, figuresRes] = await Promise.all([
    supabase.auth.getUser(),
    supabase.rpc("get_public_series_figures", { p_username: username, p_series_id: id }),
  ]);
  const figures = (figuresRes.data ?? []) as PublicFigure[];
  const photos = await signPhotoUrls(supabase, figures.map((f) => f.photo_path));

  return (
    <div className="min-h-dvh">
      <PublicHeader signedIn={Boolean(auth.user)} />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-8">
        <Link href={`/u/${profile.username}`} className="text-sm text-brand-text underline-offset-4 hover:underline">
          @{profile.username}
        </Link>
        <h1 className="mt-2 font-pixel text-4xl tracking-tight">{series.name}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {series.owned_count} owned, {Math.max(0, series.total_count - series.owned_count)} to find
        </p>
        <div className="mt-4 h-2.5 max-w-md overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary"
            style={{ width: `${Math.min(100, (series.owned_count / series.total_count) * 100)}%` }}
          />
        </div>

        {figures.length === 0 ? (
          <p className="mt-10 rounded-[10px] border p-8 text-sm text-muted-foreground">No figures in this series yet.</p>
        ) : (
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {figures.map((f) => (
              <PublicFigureCard
                key={f.id}
                id={f.id}
                name={f.name}
                status={f.status}
                rating={f.rating}
                review={f.review}
                photoUrl={f.photo_path ? photos.get(f.photo_path) : undefined}
              />
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
