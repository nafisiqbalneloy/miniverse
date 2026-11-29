import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { PixelSprite } from "@/components/brand/pixel-sprite";
import { DemoTable } from "@/components/landing/demo-table";
import { HeroScene } from "@/components/landing/hero-scene";
import { MARVEL } from "@/components/landing/heroes";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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
        <section className="bg-dots hero-glow">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 py-16 md:grid-cols-[1.05fr_1fr] md:py-24">
            <div>
              <h1 className="anim-rise font-pixel text-5xl leading-[1.04] tracking-tight sm:text-6xl">
                Collect them all. Know what&apos;s <span className="text-primary">missing.</span>
              </h1>
              <p className="anim-rise mt-6 max-w-lg text-lg text-muted-foreground" style={{ animationDelay: "100ms" }}>
                A tracker for your Marvel, DC and every other minifigure. Add the figures you have, say how many
                are in the set, and MiniVerse tells you how many you have collected, like{" "}
                <strong className="font-medium text-foreground">9 of 12</strong>.
              </p>
              <div className="anim-rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "200ms" }}>
                <Link href="/signup" className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-base")}>
                  Start your collection
                </Link>
                <a href="#try-it" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 px-5 text-base")}>
                  Try the demo
                </a>
              </div>
            </div>

            <HeroScene />
          </div>
        </section>

        <section id="try-it" className="border-t" aria-labelledby="demo-title">
          <div className="mx-auto max-w-4xl px-6 py-20">
            <h2 id="demo-title" className="reveal font-pixel text-3xl tracking-tight sm:text-4xl">
              Try it
            </h2>
            <p className="reveal mt-3 mb-8 max-w-xl text-muted-foreground">
              Click a status to change it and watch the count update. Nothing here is saved.
            </p>
            <div className="reveal">
              <DemoTable />
            </div>
          </div>
        </section>

        <section className="bg-primary text-primary-foreground">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-8 px-6 py-14">
            <div className="max-w-xl">
              <h2 className="font-pixel text-3xl tracking-tight sm:text-4xl">Start your shelf today.</h2>
              <p className="mt-3 opacity-80">Free. It takes a minute to sign up and add your first figure.</p>
              <div className="mt-6">
                <Link
                  href="/signup"
                  className="inline-flex h-11 items-center rounded-lg bg-background px-5 text-base font-medium text-foreground transition-transform duration-150 hover:-translate-y-0.5"
                >
                  Create a free account
                </Link>
              </div>
            </div>
            <div className="loop-bob size-28" aria-hidden>
              <PixelSprite spec={MARVEL[0].spec} />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t px-6 py-6 text-xs text-muted-foreground">
        MiniVerse is an independent collector tool. It is not affiliated with or endorsed by Marvel, DC or any toy
        brand. Character names are used only to describe figures.
      </footer>
    </div>
  );
}
