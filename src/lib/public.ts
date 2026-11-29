import type { SupabaseClient } from "@supabase/supabase-js";
import { PHOTO_BUCKET } from "@/lib/minifigs/photos";
import type { MinifigCondition, MinifigStatus } from "@/lib/types";

/** Row shapes returned by the public database functions (see supabase/schema.sql). */
export interface PublicProfile {
  id: string;
  username: string;
  display_name: string | null;
  bio: string | null;
  figure_count: number;
  follower_count: number;
  following_count: number;
  is_following: boolean;
}

export interface PublicFigure {
  id: string;
  name: string;
  series_id: string | null;
  series_name: string | null;
  year: number | null;
  status: MinifigStatus;
  condition: MinifigCondition;
  rating: number | null;
  review: string | null;
  photo_path: string | null;
  created_at: string;
}

export interface PublicSeries {
  id: string;
  name: string;
  total_count: number;
  year: number | null;
  owned_count: number;
}

export interface Collector {
  username: string;
  display_name: string | null;
  bio: string | null;
  figure_count: number;
  follower_count: number;
}

export interface FeedItem {
  id: string;
  name: string;
  username: string;
  display_name: string | null;
  status: MinifigStatus;
  rating: number | null;
  review: string | null;
  photo_path: string | null;
  created_at: string;
}

export async function getPublicProfile(supabase: SupabaseClient, username: string) {
  const { data } = await supabase.rpc("get_public_profile", { p_username: username });
  const row = (data as PublicProfile[] | null)?.[0] ?? null;
  // counts come back as strings/bigints from Postgres; normalise
  return row
    ? {
        ...row,
        figure_count: Number(row.figure_count),
        follower_count: Number(row.follower_count),
        following_count: Number(row.following_count),
      }
    : null;
}

/** Signed one-hour links for photos (public-profile photos are readable by anyone). */
export async function signPhotoUrls(supabase: SupabaseClient, paths: (string | null)[]) {
  const wanted = paths.filter((p): p is string => Boolean(p));
  const map = new Map<string, string>();
  if (wanted.length === 0) return map;
  const { data } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrls(wanted, 3600);
  for (const d of data ?? []) if (d.path && d.signedUrl) map.set(d.path, d.signedUrl);
  return map;
}
