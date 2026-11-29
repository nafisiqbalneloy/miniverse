import { describe, expect, it } from "vitest";
import { toCsv, toJson, type ExportRow } from "./export";

const row: ExportRow = {
  name: 'Captain "Vega", Jr.',
  series: "Space Patrol",
  theme: null,
  year: 2019,
  status: "owned",
  condition: "sealed",
  price_paid: 5.99,
  notes: "line one\nline two",
  rating: 4,
  review: "Great print",
  created_at: "2026-01-01T00:00:00Z",
};

describe("toCsv", () => {
  it("writes a header and quotes commas, quotes and newlines", () => {
    const lines = toCsv([row]).split("\r\n");
    expect(lines[0]).toBe("name,series,theme,year,status,condition,price_paid,notes,rating,review,added_at");
    expect(toCsv([row])).toContain('"Captain ""Vega"", Jr."');
    expect(toCsv([row])).toContain('"line one\nline two"');
  });

  it("defuses spreadsheet formulas", () => {
    expect(toCsv([{ ...row, name: "=HYPERLINK(1)" }])).toContain("'=HYPERLINK(1)");
  });

  it("leaves negative-free plain numbers alone", () => {
    expect(toCsv([row])).toContain(",2019,");
  });
});

describe("toJson", () => {
  it("turns prices into numbers", () => {
    expect(JSON.parse(toJson([row]))[0].price_paid).toBe(5.99);
  });
});
