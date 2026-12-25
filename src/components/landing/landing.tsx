"use client";
/* eslint-disable @next/next/no-img-element -- small local pictures */

import { Check, Heart, Lock, UserPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Logo, Mark } from "@/components/brand/logo";
import { Avatar } from "@/components/figure/shelf";
import { figureSrc, type FigureKey } from "@/lib/figure/specs";
import { cn } from "@/lib/utils";
import { Hero } from "./hero";

const SHELF: { key: FigureKey; name: string; line: string; price: string; about: string }[] = [
  { key: "thistle", name: "Professor Thistle", line: "Spell Academy", price: "৳1,200", about: "Hat was missing, found one at a fair." },
  { key: "zib", name: "Ambassador Zib", line: "Space Rangers", price: "৳950", about: "Traded two pilots for this one." },
  { key: "marigold", name: "Queen Marigold", line: "Castle Guard", price: "৳1,000", about: "The crown is the hard part to find." },
  { key: "rust", name: "Rusty", line: "Space Rangers", price: "৳450", about: "Came in a mixed bag." },
  { key: "nova", name: "Nova", line: "Town Life", price: "৳800", about: "Both headphones still attached." },
];
const SET: { key: FigureKey; name: string }[] = [
  { key: "volt", name: "Volt" }, { key: "moth", name: "Moth" }, { key: "kite", name: "Kite" }, { key: "ironroot", name: "Ironroot" }, { key: "ember", name: "Ember" },
];
const QUESTIONS = [
  ["Is MiniVerse free?", "Yes. Adding figures, making series and joining the community cost nothing."],
  ["Can I collect any brand or theme?", "Yes. You name your own series, so it can be a film, a comic, a game or something you made up."],
  ["Who can see what I paid?", "Only you. Prices start private. You can choose to show the price on any single figure."],
  ["Can I hide my shelf?", "Yes. Switch your profile to private in Settings and only you can open it."],
  ["Do I need good photos?", "No. A phone photo is fine, and you can add a figure without one and take the photo later."],
];
const H2 = "text-[clamp(2.1rem,4.6vw,3.6rem)] leading-[1.02] font-extrabold tracking-[-0.03em]";

function ShelfDemo() {
  const [at, setAt] = useState(0);
  const f = SHELF[at];
  return (
    <section id="shelf" className="bg-background pt-16 lg:pt-24">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <h2 className={H2}>A shelf that remembers everything.</h2>
        <p className="max-w-lg text-lg leading-relaxed text-muted-foreground">Take a photo, write down the price and the story. Pick a figure below to read its card.</p>
      </div>
      <div className="mt-10 overflow-hidden bg-wall">
        <div className="mx-auto max-w-7xl sm:px-8">
          <ul className="flex snap-x overflow-x-auto pt-8 sm:grid sm:grid-cols-5 sm:overflow-visible">
            {SHELF.map((x, i) => (
              <li key={x.key} className="w-[42vw] shrink-0 snap-center sm:w-auto">
                <button type="button" aria-pressed={i === at} onClick={() => setAt(i)} className="shelf-cell w-full">
                  <span className="shelf-stand h-56 lg:h-72"><img src={figureSrc(x.key)} alt={x.name} className={cn("fig h-full w-auto transition-transform", i === at && "sm:scale-110 origin-bottom")} /></span>
                  <span className="shelf-board block before:!left-[-100vw] before:!w-[300vw]"><span className={cn("shelf-tag", i === at && "!bg-sun font-semibold")}>{x.name}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="bg-background">
        <div className="mx-auto grid max-w-7xl gap-x-10 gap-y-4 px-4 py-8 sm:grid-cols-[1.4fr_1fr_1fr] sm:px-8 lg:py-10" aria-live="polite">
          <div><p className="text-2xl font-bold">{f.name}</p><p className="mt-1 text-muted-foreground">{f.about}</p></div>
          <div><p className="text-sm text-muted-foreground">Series</p><p className="text-lg font-semibold">{f.line}</p></div>
          <div><p className="flex items-center gap-1.5 text-sm text-muted-foreground"><Lock className="size-3.5" aria-hidden /> Paid, only you see this</p><p className="text-lg font-semibold">{f.price}</p></div>
        </div>
      </div>
    </section>
  );
}

function SeriesDemo() {
  const [have, setHave] = useState<string[]>(["volt", "moth", "ember"]);
  const left = SET.length - have.length;
  return (
    <section className="bg-[linear-gradient(100deg,#ff9a45,#f2651b_70%,#d94a10)] text-ink">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-8 lg:grid-cols-[1fr_1.5fr] lg:items-center lg:py-24">
        <div>
          <h2 className={H2}>Know which one is missing.</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed">Make a series for anything you collect. The gaps stay on the shelf as shadows until you find them.</p>
          <p className="mt-5 text-lg font-bold" aria-live="polite">{left ? `${have.length} of ${SET.length} found. Tap a shadow to find it.` : "Series complete. Nothing left to hunt."}</p>
        </div>
        <ul className="grid grid-cols-5 border-b-[14px] border-ink">
          {SET.map((x) => {
            const on = have.includes(x.key);
            return (
              <li key={x.key}>
                <button type="button" aria-pressed={on} aria-label={`${x.name}, ${on ? "found" : "missing"}`} onClick={() => setHave((h) => (on ? h.filter((k) => k !== x.key) : [...h, x.key]))} className="shelf-cell w-full">
                  <span className="flex h-28 items-end justify-center sm:h-60 lg:h-72">
                    <img key={String(on)} src={figureSrc(x.key)} alt="" className={cn("fig h-full w-auto max-w-[125%] object-contain object-bottom", on ? "land" : "brightness-0 opacity-35")} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function CommunityDemo() {
  const [liked, setLiked] = useState(false);
  const [asked, setAsked] = useState(false);
  return (
    <section id="people" className="bg-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-20 lg:py-24">
        <div className="overflow-hidden rounded-xl border bg-card">
          <div className="flex items-center gap-3 p-4">
            <Avatar figure="juniper" size={46} />
            <div className="mr-auto"><p className="font-semibold">Raisa</p><p className="text-sm text-muted-foreground">Sample collector</p></div>
            <button type="button" aria-pressed={asked} onClick={() => setAsked(!asked)} className={cn("inline-flex h-11 items-center gap-2 rounded-lg px-4 font-semibold", asked ? "bg-secondary text-secondary-foreground" : "bg-primary text-primary-foreground")}>
              {asked ? <Check className="size-4" aria-hidden /> : <UserPlus className="size-4" aria-hidden />}{asked ? "Request sent" : "Add friend"}
            </button>
          </div>
          <div className="shelf grid grid-cols-3 pt-6">
            {(["pip", "nova", "basil"] as const).map((k) => (
              <div key={k} className="shelf-cell"><span className="shelf-stand h-40 sm:h-60"><img src={figureSrc(k)} alt="" className="h-full w-auto object-contain object-bottom" /></span><span className="shelf-board !h-4" /></div>
            ))}
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-lg">Town shelf is up. Nova stands in the middle because she earned it.</p>
            <button type="button" aria-pressed={liked} onClick={() => setLiked(!liked)} className="mt-3 inline-flex h-11 items-center gap-2 rounded-lg border px-4 font-semibold hover:bg-muted">
              <Heart className={cn("size-5", liked && "fill-coral text-coral")} aria-hidden /> {liked ? "Liked" : "Like"}
            </button>
          </div>
        </div>
        <div>
          <h2 className={H2}>Better with other collectors.</h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">Visit any public shelf, like it, add the owner as a friend and see what they find next. Mark your spares for trade so people know to ask.</p>
        </div>
      </div>
    </section>
  );
}

export function Landing() {
  return (
    <div className="dark bg-background text-foreground">
      <header className="sticky top-0 z-30 bg-background/99 text-foreground">
        <div className="mx-auto flex h-17 max-w-7xl items-center gap-1 px-4 sm:px-8">
          <Logo className="mr-auto text-primary [&>span]:text-foreground" />
          <nav className="mr-3 hidden gap-1 md:flex" aria-label="Page">
            {[["#shelf", "Your shelf"], ["#people", "Community"], ["#questions", "Questions"]].map(([h, t]) => <a key={h} href={h} className="rounded-md px-3 py-2.5 font-medium hover:bg-muted">{t}</a>)}
          </nav>
          <Link href="/login" className="inline-flex h-11 items-center rounded-lg px-3 font-medium hover:bg-muted">Log in</Link>
          <Link href="/signup" className="inline-flex h-11 items-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground max-[380px]:hidden">Sign up</Link>
        </div>
      </header>
      <main>
        <Hero />
        <ShelfDemo />
        <SeriesDemo />
        <CommunityDemo />
        <section id="questions" className="bg-wall">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-8 lg:grid-cols-[1fr_1.5fr] lg:py-24">
            <h2 className={H2}>Questions people ask first.</h2>
            <div className="border-t">
              {QUESTIONS.map(([q, a]) => (
                <details key={q} className="group border-b">
                  <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">{q}<span aria-hidden className="text-3xl leading-none font-normal transition-transform group-open:rotate-45">+</span></summary>
                  <p className="max-w-2xl pb-5 text-lg leading-relaxed text-muted-foreground">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section className="scene overflow-hidden pt-16 text-white lg:pt-24">
          <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-8 px-4 sm:px-8">
            <h2 className={cn(H2, "max-w-2xl")}>There is an empty shelf with your name on it.</h2>
            <Link href="/signup" className="inline-flex h-13 items-center rounded-lg bg-sun px-6 text-base font-semibold text-ink hover:bg-[#ffa566]">Start your shelf</Link>
          </div>
          <div className="mt-10 flex justify-center border-b-[16px] border-[#ff8a3d]">
            {(["pip", "medic", "pocket", "ember", "kite", "comet", "juniper", "ironroot", "orbit", "fern", "dash"] as const).map((k, i) => (
              <img key={k} src={figureSrc(k)} alt="" className={cn("-mx-3 h-44 w-auto shrink-0 sm:h-56", (i < 3 || i > 7) && "max-sm:hidden")} />
            ))}
          </div>
        </section>
      </main>
      <footer className="bg-[#070402] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-[2fr_1fr_1fr] sm:px-8">
          <div>
            <p className="flex items-center gap-2.5 text-xl font-extrabold"><Mark /> MiniVerse</p>
            <p className="mt-3 max-w-md text-white/75">An independent project for minifigure collectors. Not affiliated with or endorsed by any toy, film or comic company. The figures on this page are our own designs.</p>
          </div>
          <nav aria-label="Product" className="flex flex-col items-start"><p className="mb-1 font-semibold">MiniVerse</p><a className="py-2 text-white/80 hover:text-white" href="#shelf">Your shelf</a><a className="py-2 text-white/80 hover:text-white" href="#people">Community</a><a className="py-2 text-white/80 hover:text-white" href="#questions">Questions</a></nav>
          <nav aria-label="Account" className="flex flex-col items-start"><p className="mb-1 font-semibold">Account</p><Link className="py-2 text-white/80 hover:text-white" href="/signup">Sign up</Link><Link className="py-2 text-white/80 hover:text-white" href="/login">Log in</Link></nav>
        </div>
      </footer>
    </div>
  );
}
