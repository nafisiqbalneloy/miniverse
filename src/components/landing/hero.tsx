"use client";
/* eslint-disable @next/next/no-img-element -- small local pictures */

import { Shuffle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FigureStage } from "@/components/figure/figure-stage";
import { figureSrc, type Emblem, type Face, type FigureSpec, type Hat } from "@/lib/figure/specs";
import { cn } from "@/lib/utils";

const HATS: [Hat, string, string][] = [["crest", "Kingfisher crest", "#1a78d6"], ["tiger", "Tiger hood", "#f08a24"], ["tophat", "Inventor hat", "#33261b"], ["wave", "River wave", "#2cc6d2"], ["garland", "Flower crown", "#1a1012"], ["helmet", "Space helmet", "#f4f1ea"], ["wizard", "Wizard hat", "#5a3d99"], ["crown", "Crown", "#f2c02e"], ["headphones", "Headphones", "#2a1a17"], ["knight", "Knight helm", "#a9b4bb"], ["chef", "Chef hat", "#ffffff"], ["straw", "Straw hat", "#e6bd62"], ["tuft", "Spiky hair", "#e8622a"]];
const OUTFITS: { name: string; torso: string; legs: string; trim: string; emblem: Emblem; cape?: string; pads?: string; mask?: string }[] = [
  { name: "Kingfisher", torso: "#1256a8", legs: "#0e2f63", trim: "#ff8a2b", emblem: "feather", cape: "#19b3c9", pads: "#19b3c9", mask: "#0b2347" },
  { name: "Monsoon", torso: "#1d3b33", legs: "#14261f", trim: "#f08a24", emblem: "paw", cape: "#0f5c46", pads: "#f08a24", mask: "#17110d" },
  { name: "Festival", torso: "#d81e6b", legs: "#5b1a78", trim: "#ffd23f", emblem: "flower", cape: "#16a37b", pads: "#ffd23f", mask: "#5b1a78" },
  { name: "Explorer", torso: "#ff6b3d", legs: "#f4f1ea", trim: "#f4f1ea", emblem: "star" },
  { name: "Scholar", torso: "#5a3d99", legs: "#3d2a6e", trim: "#f0c24a", emblem: "moon", cape: "#3d2a6e" },
  { name: "Hero", torso: "#f5c21b", legs: "#22355c", trim: "#22355c", emblem: "bolt", cape: "#22355c" },
  { name: "Royal", torso: "#c22f52", legs: "#7c1f3b", trim: "#fff0c9", emblem: "heart", cape: "#e98a1c" },
  { name: "Mechanic", torso: "#3a7fc4", legs: "#33547f", trim: "#f5c542", emblem: "panel" },
];
const FACES: [Face, string][] = [["smile", "Smile"], ["grin", "Grin"], ["stern", "Stern"], ["calm", "Sleepy"]];
const SKINS = ["#d9935f", "#5f3722", "#f2b98f", "#8fcf4f", "#8e5636"];

const TEAM = ["rani", "tiger", "nodi", "clockwork"] as const;

export function Hero() {
  const [p, setP] = useState({ hat: 0, outfit: 0, face: 0, skin: 0 });
  const o = OUTFITS[p.outfit];
  const [hat, hatName, hatColor] = HATS[p.hat];
  const spec: FigureSpec = {
    skin: SKINS[p.skin], torso: o.torso, legs: o.legs, trim: o.trim, emblem: o.emblem, cape: o.cape, pads: o.pads, mask: o.mask,
    shoes: o.trim, gloves: o.pads ? o.trim : undefined, hat, hatColor, face: FACES[p.face][0],
  };
  const step = (k: keyof typeof p, n: number) => setP((v) => ({ ...v, [k]: (v[k] + 1) % n }));
  const other = (n: number, now: number) => (now + 1 + Math.floor(Math.random() * (n - 1))) % n;
  const parts = [
    { label: "Hat", value: hatName, go: () => step("hat", HATS.length) },
    { label: "Outfit", value: o.name, go: () => step("outfit", OUTFITS.length) },
    { label: "Face", value: FACES[p.face][1], go: () => step("face", FACES.length) },
  ];

  return (
    <section className="scene overflow-hidden text-white">
      <div className="mx-auto grid max-w-7xl gap-x-12 gap-y-4 px-4 pt-8 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:pt-10">
        <h1 className="text-[clamp(2.5rem,5.2vw,4.4rem)] leading-[0.98] font-extrabold tracking-[-0.035em]">Give every minifig a place to stand.</h1>
        <div>
          <p className="max-w-lg text-lg leading-relaxed text-white">Put your figures in a lit window on a street full of collectors. Finish your series, swap your spares and shoot your own film scenes.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/signup" className="inline-flex h-13 items-center rounded-full bg-sun px-6 text-base font-semibold text-ink hover:bg-[#ffe570]">Start your shelf</Link>
            <a href="#scenes" className="inline-flex h-13 items-center rounded-full bg-white px-6 text-base font-semibold text-ink hover:bg-[#e4e9ff]">Shoot a scene</a>
          </div>
        </div>
      </div>
      <div className="relative mx-auto mt-6 h-88 max-w-[100rem] sm:h-104 lg:h-[clamp(22rem,calc(100svh-27rem),32rem)]">
        <span aria-hidden className="absolute inset-x-0 top-0 text-center text-[clamp(5rem,20.5vw,20.5rem)] leading-[0.8] font-black tracking-[-0.065em] text-sun select-none">miniverse</span>
        <div aria-hidden className="absolute inset-x-0 bottom-0 flex h-[74%] items-end justify-center">
          {TEAM.map((k, i) => <img key={k} src={figureSrc(k)} alt="" className={cn("h-full w-auto shrink-0", i === 1 && "mr-[min(30vw,17rem)]", (i === 0 || i === 3) && "h-[88%] max-sm:hidden")} />)}
        </div>
        <FigureStage spec={spec} fallback={figureSrc("kingfisher")} className="!absolute bottom-0 left-1/2 z-[2] h-full w-[min(80vw,30rem)] -translate-x-1/2" />
      </div>
      <div className="relative z-[2] bg-ink">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4 sm:px-8">
          <p className="w-full font-semibold lg:mr-auto lg:w-auto">Make this one yours. Tap a part to swap it, or drag the figure to turn it.</p>
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
            {parts.map((x) => (
              <button key={x.label} type="button" onClick={x.go} className="h-12 rounded-xl bg-[#1f2a62] px-4 text-left leading-tight hover:bg-[#2c3a80] sm:min-w-32">
                <span className="block text-[13px] text-white/75">{x.label}</span>
                <span className="block text-[15px] font-semibold">{x.value}</span>
              </button>
            ))}
            <button type="button" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-sun px-4 font-semibold text-ink hover:bg-[#ffe570]"
              onClick={() => setP((v) => ({ hat: other(HATS.length, v.hat), outfit: other(OUTFITS.length, v.outfit), face: other(FACES.length, v.face), skin: other(SKINS.length, v.skin) }))}>
              <Shuffle className="size-4" aria-hidden /> Surprise me
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
