import type { Minifig } from "@/lib/types";

export type ExportRow = Pick<
  Minifig,
  "name" | "theme" | "year" | "status" | "condition" | "price_paid" | "notes" | "rating" | "review" | "created_at"
> & { series: string | null };

const COLUMNS: { key: keyof ExportRow; header: string }[] = [
  { key: "name", header: "name" },
  { key: "series", header: "series" },
  { key: "theme", header: "theme" },
  { key: "year", header: "year" },
  { key: "status", header: "status" },
  { key: "condition", header: "condition" },
  { key: "price_paid", header: "price_paid" },
  { key: "notes", header: "notes" },
  { key: "rating", header: "rating" },
  { key: "review", header: "review" },
  { key: "created_at", header: "added_at" },
];

/** Quotes a CSV cell, and defuses spreadsheet formulas ("=1+1" would otherwise run in Excel). */
function cell(value: unknown) {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text) && Number.isNaN(Number(text))) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(rows: ExportRow[]) {
  const lines = [COLUMNS.map((c) => c.header).join(",")];
  for (const r of rows) lines.push(COLUMNS.map((c) => cell(r[c.key])).join(","));
  return lines.join("\r\n") + "\r\n";
}

export function toJson(rows: ExportRow[]) {
  return JSON.stringify(
    rows.map((r) => ({ ...r, price_paid: r.price_paid === null ? null : Number(r.price_paid) })),
    null,
    2,
  );
}
