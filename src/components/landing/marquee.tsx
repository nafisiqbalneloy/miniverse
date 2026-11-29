import { PALETTES, PixelFigure } from "./pixel-figure";

/** A slow, endless parade of coloured pixel figures. Decorative only. */
export function Marquee() {
  const items = Array.from({ length: 24 }, (_, i) => PALETTES[(i * 5 + (i >> 1)) % PALETTES.length]);
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden border-y bg-card/60 py-4" aria-hidden>
      <div className="loop-marquee flex w-max gap-6">
        {row.map((p, i) => (
          <div key={i} className="size-10 shrink-0">
            <PixelFigure palette={p} />
          </div>
        ))}
      </div>
    </div>
  );
}
