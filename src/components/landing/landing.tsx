"use client";
/* eslint-disable @next/next/no-img-element -- small local pictures */

import { Lock } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Lockup, Logo } from "@/components/brand/logo";
import { BACKDROPS, FilmSet } from "@/components/scene/film-set";
import type { Actor, Backdrop } from "@/lib/demo";
import { figureSrc, type FigureKey } from "@/lib/figure/specs";
import { cn } from "@/lib/utils";
import { Hero } from "./hero";

const SHELF: { key: FigureKey; name: string; line: string; price: string; about: string }[] = [
  { key: "tiger", name: "Monsoon Tiger", line: "Monsoon League", price: "৳1,400", about: "Only comes out when it rains." },
  { key: "kingfisher", name: "Kingfisher", line: "Monsoon League", price: "৳1,250", about: "The crest is one piece, so check it before you buy." },
  { key: "rani", name: "Rickshaw Rani", line: "Monsoon League", price: "৳1,100", about: "Painted like the back of a Dhaka rickshaw." },
  { key: "clockwork", name: "Clockwork", line: "Iron Street", price: "৳900", about: "Found with one goggle missing." },
  { key: "nodi", name: "Nodi", line: "Monsoon League", price: "৳950", about: "A river with a cape." },
];
const SET: { key: FigureKey; name: string }[] = [
  { key: "kingfisher", name: "Kingfisher" }, { key: "rani", name: "Rickshaw Rani" }, { key: "tiger", name: "Monsoon Tiger" }, { key: "nodi", name: "Nodi" }, { key: "volt", name: "Volt" },
];
const QUESTIONS = [
  ["Is MiniVerse free?", "Yes. Adding figures, making series and having a window cost nothing."],
  ["Can I collect any brand or theme?", "Yes. You name your own series, so it can be a film, a comic, a game or something you made up."],
  ["Who can see what I paid?", "Only you. Prices start private. You can choose to show the price on any single figure."],
  ["Can I close my window?", "Yes. Switch your profile to private in Settings and only you can open it."],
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
  const [have, setHave] = useState<string[]>(["kingfisher", "rani", "volt"]);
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

const CAST = [{ id: "kite", name: "Kite", figure: "kite" as const }, { id: "tiger", name: "Monsoon Tiger", figure: "tiger" as const }, { id: "nodi", name: "Nodi", figure: "nodi" as const }];
function SceneDemo() {
  const [backdrop, setBackdrop] = useState<Backdrop>("rain");
  const [cast, setCast] = useState<Actor[]>([{ figId: "tiger", x: 0.34, z: 0.95 }, { figId: "kite", x: 0.66, z: 0.35 }, { figId: "nodi", x: 0.86, z: 0.6 }]);
  const names = { sunset: "The long way home", rain: "It only rains on Friday", moon: "Nobody guards the roof", fire: "One figure left the kitchen" };
  return (
    <section id="scenes" className="bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 lg:py-24">
        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr] lg:items-end"><h2 className={H2}>Your shelf is also a film studio.</h2><p className="max-w-lg text-lg leading-relaxed text-muted-foreground">Pick the weather, place your figures and give the film a name. Drag these three. Down brings them closer.</p></div>
        <div className="@container mt-9 max-sm:-mx-4"><FilmSet backdrop={backdrop} title={names[backdrop]} cast={cast} figs={CAST} onMove={(id, x, z) => setCast((c) => c.map((a) => (a.figId === id ? { ...a, x, z } : a)))} className="lg:aspect-[21/9]" /></div>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Weather">{BACKDROPS.map(([b, t]) => <button key={b} type="button" aria-pressed={backdrop === b} onClick={() => setBackdrop(b)} className={cn("h-12 rounded-lg px-5 font-semibold", backdrop === b ? "bg-primary text-primary-foreground" : "bg-secondary")}>{t}</button>)}</div>
      </div>
    </section>
  );
}

const STREET: { name: string; wall: string; cast: FigureKey[]; note: string }[] = [
  { name: "Tahmid", wall: "#173a46", cast: ["pocket", "fern", "marigold"], note: "The guard needs a queen. I have one." },
  { name: "Raisa", wall: "#43203f", cast: ["nova", "rani", "pip"], note: "Both headphones! Those always go missing." },
  { name: "Arko", wall: "#54370d", cast: ["volt", "kite", "moth"], note: "Swap you for Moth?" },
];
function StreetDemo() {
  const [lit, setLit] = useState<string[]>(["Raisa"]);
  return (
    <section id="street" className="street">
      <span className="street-moon" /><span className="street-far" />
      <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-8 lg:pt-24">
        <h2 className={cn(H2, "max-w-2xl text-white")}>No feed. A street.</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85">Every collector gets a window. Walk past at night, light a lamp at the ones you love, stick a note on the glass, or knock and become friends.</p>
      </div>
      <div className="mx-auto flex max-w-7xl snap-x snap-mandatory items-end gap-7 overflow-x-auto px-6 pt-14 pb-14 sm:px-8 lg:justify-between lg:gap-10">
        {STREET.map((h) => {
          const on = lit.includes(h.name);
          return (
            <article key={h.name} className="house w-[19rem] shrink-0 snap-center px-5 py-5 lg:w-auto lg:flex-1" style={{ "--w": h.wall } as React.CSSProperties}>
              <h3 className="sign text-center text-4xl">{h.name}</h3>
              <div className="relative mt-4">
                <div className="glass flex h-60 items-end justify-evenly" style={{ filter: `brightness(${on ? 1.1 : 0.6})` }}>{h.cast.map((k) => <img key={k} src={figureSrc(k)} alt="" className="h-[80%] w-auto min-w-0 object-contain object-bottom" />)}</div>
                <p className="note absolute -right-3 -bottom-7 z-[4] w-44 rotate-2">{h.note}</p>
              </div>
              <button type="button" aria-pressed={on} onClick={() => setLit((l) => (on ? l.filter((x) => x !== h.name) : [...l, h.name]))} className="mt-5 flex min-h-14 items-end gap-3 text-left font-semibold"><span className="lamp" data-on={on} />{on ? "Lamp is lit" : "Light a lamp"}</button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function Landing() {
  return (
    <div className="dark bg-background text-foreground">
      <header className="sticky top-0 z-30 bg-background/99 text-foreground">
        <div className="mx-auto flex h-17 max-w-7xl items-center gap-1 px-4 sm:px-8">
          <Logo className="mr-auto" />
          <nav className="mr-3 hidden gap-1 md:flex" aria-label="Page">
            {[["#shelf", "Your shelf"], ["#scenes", "Scenes"], ["#street", "The street"], ["#questions", "Questions"]].map(([h, t]) => <a key={h} href={h} className="rounded-md px-3 py-2.5 font-medium hover:bg-muted">{t}</a>)}
          </nav>
          <Link href="/login" className="inline-flex h-11 items-center rounded-lg px-3 font-medium whitespace-nowrap hover:bg-muted">Log in</Link>
          <Link href="/signup" className="inline-flex h-11 items-center rounded-lg bg-primary px-4 font-semibold whitespace-nowrap text-primary-foreground max-[380px]:hidden">Sign up</Link>
        </div>
      </header>
      <main>
        <Hero />
        <ShelfDemo />
        <SeriesDemo />
        <SceneDemo />
        <StreetDemo />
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
            {(["comet", "volt", "clockwork", "nodi", "kingfisher", "tiger", "rani", "kite", "moth", "ironroot", "dash"] as const).map((k, i) => (
              <img key={k} src={figureSrc(k)} alt="" className={cn("-mx-3 h-44 w-auto shrink-0 sm:h-56", (i < 3 || i > 7) && "max-sm:hidden")} />
            ))}
          </div>
        </section>
      </main>
      <footer className="bg-[#070402] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-[2fr_1fr_1fr] sm:px-8">
          <div>
            <Lockup size={52} />
            <p className="mt-5 max-w-md text-white/75">An independent project for minifigure collectors. Not affiliated with or endorsed by any toy, film or comic company. The figures on this page are our own designs.</p>
          </div>
          <nav aria-label="Product" className="flex flex-col items-start"><p className="mb-1 font-semibold">MiniVerse</p><a className="py-2 text-white/80 hover:text-white" href="#shelf">Your shelf</a><a className="py-2 text-white/80 hover:text-white" href="#street">The street</a><a className="py-2 text-white/80 hover:text-white" href="#questions">Questions</a></nav>
          <nav aria-label="Account" className="flex flex-col items-start"><p className="mb-1 font-semibold">Account</p><Link className="py-2 text-white/80 hover:text-white" href="/signup">Sign up</Link><Link className="py-2 text-white/80 hover:text-white" href="/login">Log in</Link></nav>
        </div>
      </footer>
    </div>
  );
}
