import { createClient } from "@/lib/supabase/server";
import type { Minifig, Series } from "@/lib/types";
import { PHOTO_BUCKET } from "./photos";

/** Signed URLs last an hour; photos live in a private bucket. */
const URL_TTL_SECONDS = 3600;

export type MinifigWithPhoto = Minifig & { photo_url: string | null };

async function withPhotoUrls(rows: Minifig[]): Promise<MinifigWithPhoto[]> {
  const paths = rows.map((r) => r.photo_path).filter((p): p is string => Boolean(p));
  if (paths.length === 0) return rows.map((r) => ({ ...r, photo_url: null }));

  const supabase = await createClient();
  const { data } = await supabase.storage
    .from(PHOTO_BUCKET)
    .createSignedUrls(paths, URL_TTL_SECONDS);
  const urlByPath = new Map(
    (data ?? []).flatMap((d) => (d.path && d.signedUrl ? [[d.path, d.signedUrl] as const] : [])),
  );
  return rows.map((r) => ({
    ...r,
    photo_url: r.photo_path ? (urlByPath.get(r.photo_path) ?? null) : null,
  }));
}

/** The signed-in user's figures, newest first. RLS limits this to their own rows. */
export async function listMinifigs(): Promise<MinifigWithPhoto[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("minifigs")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Couldn't load figures: ${error.message}`);
  return withPhotoUrls((data ?? []) as Minifig[]);
}

export async function getMinifig(id: string): Promise<MinifigWithPhoto | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("minifigs")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  const [withUrl] = await withPhotoUrls([data as Minifig]);
  return withUrl;
}

export async function listSeries(): Promise<Pick<Series, "id" | "name">[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("series").select("id, name").order("name");
  if (error) throw new Error(`Couldn't load series: ${error.message}`);
  return data ?? [];
}
