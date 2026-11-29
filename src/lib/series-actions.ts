"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { seriesSchema, type SeriesValues } from "@/lib/validation/series";

export type SeriesResult = { ok: true } | { ok: false; error: string };

function refresh() {
  revalidatePath("/series");
  revalidatePath("/collection");
  revalidatePath("/dashboard");
}

async function save(id: string | null, input: SeriesValues): Promise<SeriesResult> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "You need to log in first." };

  const parsed = seriesSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const q = id
    ? supabase.from("series").update(parsed.data).eq("id", id)
    : supabase.from("series").insert(parsed.data);
  const { error } = await q;
  if (error) {
    return {
      ok: false,
      error: error.code === "23505" ? "You already have a series with that name." : "Couldn't save the series. Please try again.",
    };
  }
  refresh();
  return { ok: true };
}

export async function createSeries(input: SeriesValues) {
  return save(null, input);
}

export async function updateSeries(id: string, input: SeriesValues) {
  return save(id, input);
}

/** Figures in the series are kept; they just become "no series". */
export async function deleteSeries(id: string): Promise<SeriesResult> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "You need to log in first." };
  const { error } = await supabase.from("series").delete().eq("id", id);
  if (error) return { ok: false, error: "Couldn't delete the series. Please try again." };
  refresh();
  return { ok: true };
}
