"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { minifigSchema, toRow, type MinifigValues } from "@/lib/validation/minifig";
import { STATUSES, type MinifigStatus } from "@/lib/types";
import { PHOTO_BUCKET } from "./photos";

export type ActionResult = { ok: true; id: string } | { ok: false; error: string };

async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data.user };
}

/** A photo path must live in the user's own folder. */
function photoIsOwn(path: string | null, userId: string) {
  return path === null || (path.startsWith(`${userId}/`) && !path.includes(".."));
}

function refresh() {
  revalidatePath("/collection");
  revalidatePath("/dashboard");
  revalidatePath("/series");
}

export async function createMinifig(input: MinifigValues): Promise<ActionResult> {
  const { supabase, user } = await requireUser();
  if (!user) return { ok: false, error: "You need to log in first." };

  const parsed = minifigSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  if (!photoIsOwn(parsed.data.photo_path, user.id)) {
    return { ok: false, error: "That photo doesn't belong to you." };
  }

  const { data, error } = await supabase
    .from("minifigs")
    .insert(toRow(parsed.data))
    .select("id")
    .single();
  if (error) return { ok: false, error: "Couldn't save the figure. Please try again." };

  refresh();
  return { ok: true, id: data.id };
}

export async function updateMinifig(id: string, input: MinifigValues): Promise<ActionResult> {
  const { supabase, user } = await requireUser();
  if (!user) return { ok: false, error: "You need to log in first." };

  const parsed = minifigSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  if (!photoIsOwn(parsed.data.photo_path, user.id)) {
    return { ok: false, error: "That photo doesn't belong to you." };
  }

  const { data: before } = await supabase
    .from("minifigs")
    .select("photo_path")
    .eq("id", id)
    .maybeSingle();
  if (!before) return { ok: false, error: "That figure no longer exists." };

  const { error } = await supabase.from("minifigs").update(toRow(parsed.data)).eq("id", id);
  if (error) return { ok: false, error: "Couldn't save your changes. Please try again." };

  // Clean up the old photo if it was replaced or removed.
  if (before.photo_path && before.photo_path !== parsed.data.photo_path) {
    await supabase.storage.from(PHOTO_BUCKET).remove([before.photo_path]);
  }

  refresh();
  return { ok: true, id };
}

export async function deleteMinifig(id: string): Promise<ActionResult> {
  const { supabase, user } = await requireUser();
  if (!user) return { ok: false, error: "You need to log in first." };

  const { data: row } = await supabase
    .from("minifigs")
    .select("photo_path")
    .eq("id", id)
    .maybeSingle();
  const { error } = await supabase.from("minifigs").delete().eq("id", id);
  if (error) return { ok: false, error: "Couldn't delete the figure. Please try again." };

  if (row?.photo_path) await supabase.storage.from(PHOTO_BUCKET).remove([row.photo_path]);

  refresh();
  return { ok: true, id };
}

/** Quick status change from the collection page (optimistic on the client). */
export async function setMinifigStatus(
  id: string,
  status: MinifigStatus,
): Promise<ActionResult> {
  const { supabase, user } = await requireUser();
  if (!user) return { ok: false, error: "You need to log in first." };
  if (!(STATUSES as readonly string[]).includes(status)) {
    return { ok: false, error: "Unknown status." };
  }
  const { error } = await supabase.from("minifigs").update({ status }).eq("id", id);
  if (error) return { ok: false, error: "Couldn't change the status. Please try again." };
  refresh();
  return { ok: true, id };
}
