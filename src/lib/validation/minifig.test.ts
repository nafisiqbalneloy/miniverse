import { describe, expect, it } from "vitest";
import { EMPTY_MINIFIG, minifigSchema, toRow } from "./minifig";

const valid = { ...EMPTY_MINIFIG, name: "  Comet Pilot  " };

describe("minifigSchema", () => {
  it("accepts a minimal figure and trims the name", () => {
    const r = minifigSchema.safeParse(valid);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.name).toBe("Comet Pilot");
  });

  it("rejects an empty name", () => {
    expect(minifigSchema.safeParse({ ...valid, name: "   " }).success).toBe(false);
  });

  it("rejects a negative price and an out-of-range year", () => {
    expect(minifigSchema.safeParse({ ...valid, price_paid: -1 }).success).toBe(false);
    expect(minifigSchema.safeParse({ ...valid, year: 1800 }).success).toBe(false);
    expect(minifigSchema.safeParse({ ...valid, year: 2019.5 }).success).toBe(false);
  });

  it("rejects NaN numbers and unknown statuses", () => {
    expect(minifigSchema.safeParse({ ...valid, price_paid: NaN }).success).toBe(false);
    expect(minifigSchema.safeParse({ ...valid, status: "traded" }).success).toBe(false);
  });
});

describe("toRow", () => {
  it("turns empty text into null and rounds the price to cents", () => {
    const row = toRow({ ...valid, price_paid: 5.999 });
    expect(row.theme).toBeNull();
    expect(row.notes).toBeNull();
    expect(row.series_id).toBeNull();
    expect(row.price_paid).toBe(6);
  });
});
