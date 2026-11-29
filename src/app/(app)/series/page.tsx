import type { Metadata } from "next";
import { SeriesManager } from "@/components/series/series-manager";
import { seriesProgress } from "@/lib/series";
import { createClient } from "@/lib/supabase/server";
import type { Series } from "@/lib/types";

export const metadata: Metadata = { title: "Series" };

export default async function SeriesPage() {
  const supabase = await createClient();
  const [series, figures] = await Promise.all([
    supabase.from("series").select("*").order("name"),
    supabase.from("minifigs").select("id, name, status, series_id"),
  ]);
  if (series.error) throw new Error(series.error.message);
  if (figures.error) throw new Error(figures.error.message);

  const items = seriesProgress((series.data ?? []) as Series[], figures.data ?? []);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-pixel text-3xl tracking-tight">Series</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        A series is a set you collect, like &quot;Marvel Heroes&quot; with 12 figures. Say how many it has, and
        MiniVerse shows how many you have collected and which are missing.
      </p>
      <SeriesManager items={items} />
    </div>
  );
}
