import { DEMO_SERIES } from "@/lib/demo-data";
import { PALETTES, PixelFigure } from "./pixel-figure";

/**
 * An animated picture of the app's main idea: a series that is 9/12 complete.
 * Pure CSS animation, no client code. The first 9 figures pop in one by one,
 * the empty slots pulse, and the counter and bar fill up.
 */
export function HeroScene() {
  const series = DEMO_SERIES[0];
  const owned = series.figures.filter((f) => f[1] === "owned").slice(0, 9);
  const wishlist = series.figures.filter((f) => f[1] === "wishlist").map((f) => f[0]);
  const emptySlots = series.total - owned.length;
  const missingText = [...wishlist, ...Array(Math.max(0, emptySlots - wishlist.length)).fill("")]
    .map((n) => n || "unnamed figure");

  return (
    <div className="relative">
      <div className="notch anim-rise p-5 sm:p-6" style={{ animationDelay: "200ms" }}>
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Series</p>
            <p className="font-medium">{series.name}</p>
          </div>
          <p className="font-pixel text-4xl leading-none">
            <span className="count-num anim-count" />/{series.total}
          </p>
        </div>

        <div
          className="mt-4 h-2.5 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-label="Series completion"
          aria-valuenow={75}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="anim-fill h-full rounded-full bg-primary" style={{ ["--to" as string]: "75%" }} />
        </div>

        <ul className="mt-5 grid grid-cols-6 gap-2 sm:gap-2.5" aria-label="Figures in this series">
          {owned.map((f, i) => (
            <li
              key={f[0] + i}
              title={f[0]}
              className="anim-pop aspect-square rounded-md bg-muted p-1.5"
              style={{ animationDelay: `${500 + i * 130}ms` }}
            >
              <PixelFigure palette={PALETTES[i % PALETTES.length]} />
            </li>
          ))}
          {Array.from({ length: emptySlots }).map((_, i) => (
            <li
              key={`empty-${i}`}
              className="loop-slot flex aspect-square items-center justify-center rounded-md border border-dashed font-pixel text-xl text-muted-foreground"
              aria-label="Missing figure"
            >
              ?
            </li>
          ))}
        </ul>

        <div className="mt-5 border-t pt-4">
          <p className="text-xs text-muted-foreground">Still missing</p>
          <p className="mt-1 text-sm">{missingText.join(", ")}</p>
        </div>
      </div>

      {/* sticky-note style callout */}
      <div
        className="anim-rise loop-wiggle absolute -top-4 -right-2 rounded-md bg-primary px-3 py-1.5 font-mono text-xs font-medium text-primary-foreground shadow-sm sm:-right-5"
        style={{ animationDelay: "1800ms" }}
      >
        3 to go
      </div>

      {/* twinkling pixels around the scene */}
      <span aria-hidden className="loop-twinkle absolute -bottom-3 left-6 size-2 bg-primary" style={{ animationDelay: "0.2s" }} />
      <span aria-hidden className="loop-twinkle absolute top-10 -left-4 size-1.5 bg-[#F2C14E]" style={{ animationDelay: "1.1s" }} />
      <span aria-hidden className="loop-twinkle absolute -right-3 bottom-16 size-2 bg-[#2E9E83]" style={{ animationDelay: "0.7s" }} />
    </div>
  );
}
