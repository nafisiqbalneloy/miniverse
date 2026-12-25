"use client";
/* eslint-disable @next/next/no-img-element -- small local pictures */

import Link from "next/link";
import { useState } from "react";
import { BrickText } from "@/components/brand/brick-text";
import { Lockup, Logo } from "@/components/brand/logo";
import { FigureStage } from "@/components/figure/figure-stage";
import { figureSrc, FIGURES, type FigureKey } from "@/lib/figure/specs";
import { cn } from "@/lib/utils";

/** Tapping the figure on the front page goes through these. */
const HEROES: FigureKey[] = ["tiger", "rani", "kingfisher", "clockwork", "nodi", "volt"];
/** The bands that run under the figure and turn up at the right. Outside to inside. */
const BANDS = ["#0b2170", "#7cc4ff", "#ffffff", "#ffd93b"];

const PANELS: { title: string; text: string; color: string; cast: FigureKey[]; gone?: number }[] = [
  {
    title: "Keep them",
    text: "A shelf with your photos, prices and series. Gaps stay as shadows until you find them.",
    color: "bg-[#0f43d6]",
    cast: ["comet", "rust", "zib"],
    gone: 2,
  },
  {
    title: "Film them",
    text: "Pick the weather, place your figures and give your film a name.",
    color: "bg-[#0b2f9e]",
    cast: ["moth", "kite"],
  },
  {
    title: "Swap them",
    text: "Walk a street of lit windows, meet other collectors and trade your spares.",
    color: "bg-[#0b2170]",
    cast: ["pocket", "marigold"],
  },
];

function Bands() {
  return (
    <div aria-hidden className="bands">
      {BANDS.reduceRight<React.ReactNode>(
        (inside, color) => (
          <div style={{ borderColor: color }}>{inside}</div>
        ),
        null,
      )}
    </div>
  );
}

export function Landing() {
  const [at, setAt] = useState(0);
  return (
    <div className="relative bg-[#1f5eff] text-white">
      <header className="absolute inset-x-0 top-0 z-10 mx-auto flex h-20 max-w-7xl items-center gap-1 px-4 pr-[calc(var(--band)*4+clamp(18px,5vw,84px))] sm:px-8 sm:pr-[calc(var(--band)*4+clamp(18px,5vw,84px))]">
        <Logo className="mr-auto !text-white" />
        <Link
          href="/login"
          className="inline-flex h-11 items-center rounded-full px-4 text-lg font-semibold hover:bg-white/15"
        >
          Log in
        </Link>
      </header>
      <main>
        <section className="relative isolate flex min-h-svh flex-col overflow-hidden pt-20">
          <Bands />
          <div className="relative z-[2] mx-auto grid w-full max-w-7xl flex-1 grid-rows-[auto_1fr] px-4 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:grid-rows-1">
            <div className="pt-4 max-lg:pr-[calc(var(--band)*4+1.5rem)] lg:self-center lg:pb-[calc(var(--band)*4)]">
              <h1>
                <span className="sr-only">A home for small heroes.</span>
                <BrickText
                  lines={["A home", "for small", "heroes."]}
                  className="w-full max-w-[min(38rem,66svh)] max-lg:max-w-[26rem]"
                />
              </h1>
              <p className="mt-7 max-w-sm text-lg leading-relaxed sm:text-xl">
                Show your minifigs, finish your series and swap with other collectors.
              </p>
              <Link
                href="/signup"
                className="mt-7 inline-flex h-14 items-center rounded-lg brick bg-sun px-8 text-xl font-semibold text-ink hover:bg-[#ffe570]"
              >
                Start your shelf
              </Link>
            </div>
            <div className="relative mb-[calc(var(--band)*4)] min-h-72">
              <FigureStage
                spec={FIGURES[HEROES[at]]}
                fallback={figureSrc(HEROES[at])}
                onTap={() => setAt((at + 1) % HEROES.length)}
                className="!absolute inset-0 lg:top-4"
              />
            </div>
          </div>
          <p className="absolute bottom-[calc(var(--band)*4+0.6rem)] left-4 z-[2] w-28 text-sm font-medium sm:left-8 lg:left-[52%]">
            Tap the figure to meet the next one.
          </p>
        </section>

        <section className="grid text-white md:grid-cols-3">
          {PANELS.map((p) => (
            <div key={p.title} className={cn("flex flex-col px-6 pt-12 sm:px-8 lg:px-12 lg:pt-16", p.color)}>
              <h2 className="font-retro text-4xl lg:text-5xl">{p.title}</h2>
              <p className="mt-3 max-w-xs text-lg leading-relaxed">{p.text}</p>
              <div className="mt-auto flex h-60 items-end justify-center overflow-hidden pt-10 lg:h-80">
                {p.cast.map((k, i) => (
                  <img
                    key={k}
                    src={figureSrc(k)}
                    alt=""
                    className={cn(
                      "-mx-3 h-full w-auto min-w-0 object-contain object-bottom",
                      i === p.gone && "opacity-30 brightness-0",
                    )}
                  />
                ))}
              </div>
            </div>
          ))}
        </section>
      </main>
      <footer className="bg-ink text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-10 gap-y-5 px-4 py-10 sm:px-8">
          <Lockup />
          <p className="max-w-xl text-sm leading-relaxed text-white/75">
            Free to use. Your prices stay private. An independent project, not affiliated with any toy, film
            or comic company. The figures here are our own designs.
          </p>
        </div>
      </footer>
    </div>
  );
}
