import { Check } from "lucide-react";
import Link from "next/link";
import "./landing.css";
import { Logo } from "@/components/brand/logo";
import { DemoTable } from "@/components/landing/demo-table";
import { HeroScene } from "@/components/landing/hero-scene";
import { Marquee } from "@/components/landing/marquee";
import { PALETTES, PixelFigure } from "@/components/landing/pixel-figure";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    n: "1",
    title: "Add your figures",
    text: "Type a name, add a photo and what you paid. Only the name is required.",
  },
  {
    n: "2",
    title: "Group them into series",
    text: "A series is a set you collect, like a wave of 12 figures. Tell MiniVerse how many it has.",
  },
  {
    n: "3",
    title: "See what is missing",
    text: "Every series shows a count like 9/12 and lists the figures you still need.",
  },
];

export default function Home() {
  return (
    <div className="flex-1">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background px-6">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            Log in
          </Link>
          <Link href="/signup" className={buttonVariants({ size: "sm" })}>
            Sign up free
          </Link>
        </div>
      </header>

      <main>
        {/* ---------- Hero ---------- */}
        <section className="bg-dots hero-glow relative overflow-hidden">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 py-16 md:grid-cols-[1.05fr_1fr] md:py-24">
            <div>
              <p
                className="anim-rise inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 font-mono text-xs text-muted-foreground"
                style={{ animationDelay: "0ms" }}
              >
                <span className="size-1.5 bg-primary" aria-hidden /> A notebook for minifigure collectors
              </p>
              <h1
                className="anim-rise mt-6 font-pixel text-5xl leading-[1.04] tracking-tight sm:text-6xl"
                style={{ animationDelay: "90ms" }}
              >
                Know exactly which figures you&apos;re{" "}
                <span className="text-primary">missing.</span>
              </h1>
              <p
                className="anim-rise mt-6 max-w-lg text-lg text-muted-foreground"
                style={{ animationDelay: "180ms" }}
              >
                Write down every figure you own and every one you want. Group them into series and
                MiniVerse shows, at a glance, what is still missing.
              </p>
              <div className="anim-rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "270ms" }}>
                <Link href="/signup" className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-base")}>
                  Start your collection
                </Link>
                <a
                  href="#try-it"
                  className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 px-5 text-base")}
                >
                  Try the demo
                </a>
              </div>
              <ul
                className="anim-rise mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground"
                style={{ animationDelay: "360ms" }}
              >
                {["Free to use", "Your data is yours: export any time", "Public page is optional"].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <Check className="size-4 text-success" aria-hidden /> {t}
                  </li>
                ))}
              </ul>
            </div>

            <HeroScene />
          </div>
        </section>

        <Marquee />

        {/* ---------- How it works ---------- */}
        <section className="mx-auto max-w-6xl px-6 py-20" aria-labelledby="how-title">
          <h2 id="how-title" className="reveal font-pixel text-3xl tracking-tight sm:text-4xl">
            How it works
          </h2>
          <p className="reveal mt-3 max-w-xl text-muted-foreground">
            Three steps. No spreadsheet, no setup.
          </p>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.n} className="reveal flex gap-4">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-[10px] border bg-card p-2">
                  <PixelFigure palette={PALETTES[(i * 2) % PALETTES.length]} />
                </div>
                <div>
                  <p className="font-pixel text-sm text-primary">Step {s.n}</p>
                  <h3 className="mt-0.5 font-medium">{s.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- Live demo ---------- */}
        <section id="try-it" className="border-t bg-dots" aria-labelledby="demo-title">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.4fr] lg:items-start">
              <div className="reveal">
                <p className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
                  <span className="loop-twinkle size-2 bg-success" aria-hidden /> LIVE DEMO
                </p>
                <h2 id="demo-title" className="mt-3 font-pixel text-3xl tracking-tight sm:text-4xl">
                  Try it right here
                </h2>
                <p className="mt-4 text-muted-foreground">
                  This is a real piece of MiniVerse with made-up figures. Pick a series, then click a
                  status to change it. Watch the count and the bar update.
                </p>
                <ul className="mt-6 space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <span className="inline-block size-2.5 rounded-full bg-success" /> Owned: counts towards 9/12
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="inline-block size-2.5 rounded-full bg-primary" /> Wishlist: a figure you want
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="inline-block size-2.5 rounded-full bg-amber-500" /> Duplicate: a spare to trade
                  </li>
                </ul>
                <p className="mt-6 text-xs text-muted-foreground">Nothing you click here is saved.</p>
              </div>
              <div className="reveal">
                <DemoTable />
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Final call ---------- */}
        <section className="bg-primary text-primary-foreground">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-8 px-6 py-14">
            <div className="max-w-xl">
              <h2 className="font-pixel text-3xl tracking-tight sm:text-4xl">Start your shelf today.</h2>
              <p className="mt-3 opacity-80">
                It takes a minute to sign up and add your first figure. Free, with no card needed.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/signup"
                  className="inline-flex h-11 items-center rounded-lg bg-background px-5 text-base font-medium text-foreground transition-transform duration-150 hover:-translate-y-0.5"
                >
                  Create a free account
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-11 items-center rounded-lg border border-current/40 px-5 text-base font-medium transition-colors duration-150 hover:bg-black/10"
                >
                  Log in
                </Link>
              </div>
            </div>
            <div className="loop-bob size-28" aria-hidden>
              <PixelFigure palette={{ head: "#F2C14E", torso: "#1C1917", legs: "#44403C" }} />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t px-6 py-6 text-xs text-muted-foreground">
        MiniVerse is an independent collector tool. Not affiliated with or endorsed by any toy brand.
      </footer>
    </div>
  );
}
