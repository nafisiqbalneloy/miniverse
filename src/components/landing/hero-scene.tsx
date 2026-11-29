"use client";

import { useEffect, useState } from "react";
import { PixelSprite } from "@/components/brand/pixel-sprite";
import { DEMO_SERIES } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import { DC, MARVEL, type Hero } from "./heroes";

const SHELVES: { label: string; seriesName: string; heroes: Hero[] }[] = [
  { label: "Marvel", seriesName: "Marvel Heroes", heroes: MARVEL },
  { label: "DC", seriesName: "DC Heroes", heroes: DC },
];

function Shelf({ index }: { index: number }) {
  const shelf = SHELVES[index];
  const series = DEMO_SERIES.find((s) => s.name === shelf.seriesName)!;
  const owned = shelf.heroes.length;
  const wanted = series.figures.filter((f) => f[1] === "wishlist").map((f) => f[0]);
  const empty = series.total - owned;

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <p className="font-pixel text-5xl leading-none">
          <span className="count-num anim-count" /> <span className="text-2xl text-muted-foreground">of {series.total}</span>
        </p>
        <p className="pb-1 text-sm text-muted-foreground">figures collected</p>
      </div>

      <div
        className="mt-4 h-2.5 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label={`${shelf.label} collection progress`}
        aria-valuenow={Math.round((owned / series.total) * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="anim-fill h-full rounded-full bg-primary" style={{ ["--to" as string]: `${(owned / series.total) * 100}%` }} />
      </div>

      <ul className="mt-5 grid grid-cols-6 gap-2 sm:gap-2.5" aria-label={`${shelf.label} figures`}>
        {shelf.heroes.map((h, i) => (
          <li
            key={h.name}
            title={h.name}
            className="anim-pop flex aspect-square items-end justify-center rounded-md bg-muted p-1.5"
            style={{ animationDelay: `${300 + i * 110}ms` }}
          >
            <PixelSprite spec={h.spec} />
          </li>
        ))}
        {Array.from({ length: empty }).map((_, i) => (
          <li
            key={`empty-${i}`}
            aria-label="Not collected yet"
            className="loop-slot flex aspect-square items-center justify-center rounded-md border border-dashed font-pixel text-xl text-muted-foreground"
          >
            ?
          </li>
        ))}
      </ul>

      <p className="mt-5 border-t pt-4 text-sm">
        <span className="text-muted-foreground">Still looking for: </span>
        {wanted.join(", ")}
      </p>
    </div>
  );
}

/**
 * The hero picture. A shelf of pixel Marvel and DC figures fills up, then
 * switches to the other universe every few seconds.
 */
export function HeroScene() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setIndex((i) => (i + 1) % SHELVES.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="notch anim-rise p-5 sm:p-6" style={{ animationDelay: "150ms" }}>
      <div role="tablist" aria-label="Universe" className="mb-5 flex gap-1.5">
        {SHELVES.map((s, i) => (
          <button
            key={s.label}
            type="button"
            role="tab"
            aria-selected={i === index}
            onClick={() => setIndex(i)}
            className={cn(
              "rounded-full border px-3.5 py-1 text-xs font-medium transition-colors duration-150",
              i === index ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted",
            )}
          >
            {s.label}
          </button>
        ))}
      </div>
      <Shelf key={index} index={index} />
    </div>
  );
}
