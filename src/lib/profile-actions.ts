"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { profileSchema, type ProfileValues } from "@/lib/validation/profile";

export type ProfileResult = { ok: true; username: string } | { ok: false; error: string };

export async function updateProfile(input: ProfileValues): Promise<ProfileResult> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "You need to log in first." };

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const v = parsed.data;
  const { error } = await supabase
    .from("profiles")
    .update({
      username: v.username,
      display_name: v.display_name || null,
      bio: v.bio || null,
      is_public: v.is_public,
    })
    .eq("id", auth.user.id);
  if (error) {
    return {
      ok: false,
      error: error.code === "23505" ? "That username is taken." : "Couldn't save your profile. Please try again.",
    };
  }
  revalidatePath("/settings");
  revalidatePath(`/u/${v.username}`);
  revalidatePath("/dashboard");
  return { ok: true, username: v.username };
}
