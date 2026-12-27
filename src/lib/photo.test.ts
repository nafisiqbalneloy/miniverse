import { describe, expect, it } from "vitest";
import { cutBackground } from "./photo";

type Rgb = [number, number, number];
/** A 60 by 60 picture; `paint` picks the colour of each pixel. */
function picture(paint: (x: number, y: number) => Rgb) {
  const data = new Uint8ClampedArray(60 * 60 * 4);
  for (let y = 0; y < 60; y++) for (let x = 0; x < 60; x++) data.set([...paint(x, y), 255], (y * 60 + x) * 4);
  return { data, width: 60, height: 60 };
}
const table = (x: number, y: number): Rgb => [205 - y / 3, 185 - y / 3, 155 - x / 6];
const figure = (x: number, y: number) => x >= 20 && x < 40 && y >= 10 && y < 50;

describe("cutBackground", () => {
  it("removes an uneven table and keeps a yellow figure", () => {
    const p = picture((x, y) => (figure(x, y) ? [247, 198, 0] : table(x, y)));
    expect(cutBackground(p)).toEqual({ left: 20, top: 10, width: 20, height: 40 });
    expect(p.data[3]).toBe(0);
    expect(p.data[(30 * 60 + 30) * 4 + 3]).toBe(255);
  });
  it("keeps the table colour when it is inside the figure", () => {
    const p = picture((x, y) =>
      x > 27 && x < 33 && y > 25 && y < 32 ? table(x, y) : figure(x, y) ? [20, 60, 200] : table(x, y),
    );
    cutBackground(p);
    expect(p.data[(28 * 60 + 30) * 4 + 3]).toBe(255);
  });
  it("drops crumbs", () => {
    const p = picture((x, y) => (figure(x, y) || (x === 5 && y === 5) ? [200, 20, 20] : table(x, y)));
    expect(cutBackground(p)?.left).toBe(20);
  });
  it("gives up on an empty photo and on a busy one", () => {
    expect(cutBackground(picture(table))).toBeNull();
    expect(cutBackground(picture((x, y) => ((x + y) % 2 ? [255, 255, 255] : [0, 0, 0])))).toBeNull();
  });
});
