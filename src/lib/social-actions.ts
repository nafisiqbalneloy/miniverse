"use server";

import { revalidatePath } from "next/cache";
import { getPublicProfile } from "@/lib/public";
import { createClient } from "@/lib/supabase/server";

export type SocialResult = { ok: true } | { ok: false; error: string };

export async function followUser(username: string): Promise<SocialResult> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "Log in to follow people." };

  const profile = await getPublicProfile(supabase, username);
  if (!profile) return { ok: false, error: "That profile isn't public." };
  if (profile.id === auth.user.id) return { ok: false, error: "You can't follow yourself." };

  const { error } = await supabase.from("follows").insert({ followee_id: profile.id });
  // 23505 = already following, which is fine
  if (error && error.code !== "23505") return { ok: false, error: "Couldn't follow. Please try again." };

  revalidatePath(`/u/${profile.username}`);
  revalidatePath("/explore");
  return { ok: true };
}

export async function unfollowUser(username: string): Promise<SocialResult> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "Log in first." };

  const profile = await getPublicProfile(supabase, username);
  if (!profile) return { ok: false, error: "Profile not found." };

  const { error } = await supabase.from("follows").delete().eq("followee_id", profile.id);
  if (error) return { ok: false, error: "Couldn't unfollow. Please try again." };

  revalidatePath(`/u/${profile.username}`);
  revalidatePath("/explore");
  return { ok: true };
}

/** Choose whether one of your series appears on your public profile. */
export async function setSeriesPublic(id: string, isPublic: boolean): Promise<SocialResult> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "You need to log in first." };

  const { error } = await supabase.from("series").update({ is_public: isPublic }).eq("id", id);
  if (error) return { ok: false, error: "Couldn't change sharing. Please try again." };

  revalidatePath("/series");
  return { ok: true };
}
