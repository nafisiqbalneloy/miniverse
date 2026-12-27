import { describe, expect, it } from "vitest";
import { findFigure, readMask, SIDE, toAlpha } from "./mask";

const mask = (on: (x: number, y: number) => number) =>
  Float32Array.from({ length: SIDE * SIDE }, (_, p) => on(p % SIDE, (p / SIDE) | 0));

describe("cut-out sums", () => {
  it("finds the figure and ignores a speck in the corner", () => {
    const m = mask((x, y) => ((x >= 80 && x < 160 && y >= 32 && y < 192) || (x < 3 && y < 3) ? 1 : 0));
    expect(findFigure(m)).toEqual({ x: 0.25, y: 0.1, w: 0.25, h: 0.5 });
  });
  it("says so when nothing stands out", () => {
    expect(
      readMask(
        mask(() => 0.05),
        false,
      ),
    ).toBeNull();
    expect(findFigure(mask(() => 0))).toBeNull();
  });
  it("turns a mirrored answer back", () => {
    const m = readMask(
      mask((x) => (x < 10 ? 1 : 0)),
      true,
    )!;
    expect(m[0]).toBe(0);
    expect(m[SIDE - 1]).toBe(1);
  });
  it("removes faint shadow and keeps the figure solid", () => {
    const r = toAlpha(
      mask((x, y) => (x > 100 && x < 200 && y > 50 && y < 250 ? 0.9 : 0.3)),
      SIDE,
      SIDE,
    )!;
    expect(r.box).toEqual({ left: 101, top: 51, width: 99, height: 199 });
    expect(r.alpha[0]).toBe(0);
    expect(r.alpha[150 * SIDE + 150]).toBe(255);
  });
});
