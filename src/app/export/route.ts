import { toCsv, toJson, type ExportRow } from "@/lib/export";
import { createClient } from "@/lib/supabase/server";

/** GET /export?format=csv|json  Downloads the signed-in user's figures. */
export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return new Response("Please log in.", { status: 401 });

  const { data, error } = await supabase
    .from("minifigs")
    .select("name, theme, year, status, condition, price_paid, notes, rating, review, created_at, series(name)")
    .order("created_at", { ascending: false });
  if (error) return new Response("Couldn't load your data.", { status: 500 });

  type Raw = Omit<ExportRow, "series"> & { series: { name: string } | { name: string }[] | null };
  const rows: ExportRow[] = ((data ?? []) as unknown as Raw[]).map(({ series, ...rest }) => ({
    ...rest,
    series: Array.isArray(series) ? (series[0]?.name ?? null) : (series?.name ?? null),
  }));

  const format = new URL(request.url).searchParams.get("format") === "json" ? "json" : "csv";
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(format === "json" ? toJson(rows) : toCsv(rows), {
    headers: {
      "Content-Type": format === "json" ? "application/json; charset=utf-8" : "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="miniverse-${stamp}.${format}"`,
      "Cache-Control": "no-store",
    },
  });
}
