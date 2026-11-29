import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { PixelPlaceholder } from "@/components/minifigs/pixel-placeholder";
import { ThemeToggle } from "@/components/theme-toggle";
import { PHOTO_BUCKET } from "@/lib/minifigs/photos";
import { createClient } from "@/lib/supabase/server";
import { STATUS_LABELS, type MinifigStatus } from "@/lib/types";

type Params = { params: Promise<{ username: string }> };

async function loadProfile(username: string) {
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_public_profile", { p_username: username });
  return { supabase, profile: data?.[0] ?? null };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { username } = await params;
  const { profile } = await loadProfile(username);
  if (!profile) return { title: "Not found", robots: { index: false } };
  const name = profile.display_name || profile.username;
  return {
    title: `${name}'s collection`,
    description: profile.bio || `Minifigure collection of ${name} on MiniVerse.`,
    openGraph: { title: `${name}'s collection`, description: profile.bio || undefined },
  };
}

interface PublicFigure {
  id: string;
  name: string;
  series_name: string | null;
  year: number | null;
  status: MinifigStatus;
  photo_path: string | null;
}

export default async function PublicProfilePage({ params }: Params) {
  const { username } = await params;
  const { supabase, profile } = await loadProfile(username);
  if (!profile) notFound();

  const { data } = await supabase.rpc("get_public_figures", { p_username: username });
  const figures = (data ?? []) as PublicFigure[];

  const paths = figures.map((f) => f.photo_path).filter((p): p is string => Boolean(p));
  const urlByPath = new Map<string, string>();
  if (paths.length > 0) {
    const { data: signed } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrls(paths, 3600);
    for (const s of signed ?? []) if (s.path && s.signedUrl) urlByPath.set(s.path, s.signedUrl);
  }

  const owned = figures.filter((f) => f.status === "owned").length;
  const wishlist = figures.filter((f) => f.status === "wishlist").length;

  return (
    <div className="min-h-dvh">
      <header className="flex h-14 items-center justify-between border-b px-6">
        <Logo />
        <ThemeToggle />
      </header>
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-8">
        <h1 className="font-pixel text-4xl tracking-tight">{profile.display_name || profile.username}</h1>
        <p className="mt-1 font-mono text-sm text-muted-foreground">@{profile.username}</p>
        {profile.bio && <p className="mt-4 max-w-xl text-sm">{profile.bio}</p>}
        <p className="mt-4 text-sm text-muted-foreground">
          <span className="font-mono text-foreground">{owned}</span> owned,{" "}
          <span className="font-mono text-foreground">{wishlist}</span> on the wishlist
        </p>

        {figures.length === 0 ? (
          <p className="mt-10 rounded-[10px] border p-8 text-sm text-muted-foreground">Nothing shared yet.</p>
        ) : (
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {figures.map((f) => {
              const url = f.photo_path ? urlByPath.get(f.photo_path) : undefined;
              return (
                <li key={f.id} className="rounded-[10px] border bg-card">
                  <div className="aspect-square overflow-hidden rounded-t-[10px] bg-muted">
                    {url ? (
                      // eslint-disable-next-line @next/next/no-img-element -- signed URL
                      <img src={url} alt={f.name} className="size-full object-cover" />
                    ) : (
                      <PixelPlaceholder seed={f.id} />
                    )}
                  </div>
                  <div className="space-y-1 p-3">
                    <p className="truncate text-sm font-medium">{f.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{f.series_name ?? ""}</p>
                    <span className="inline-block rounded-full border px-2 py-0.5 text-xs">{STATUS_LABELS[f.status]}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <p className="mt-12 text-xs text-muted-foreground">
          Made with <Link href="/" className="text-brand-text underline-offset-4 hover:underline">MiniVerse</Link>
        </p>
      </main>
    </div>
  );
}
