import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { PixelMascot } from "@/components/brand/pixel-mascot";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

const swatches = [
  ["background", "bg-background"],
  ["card", "bg-card"],
  ["muted", "bg-muted"],
  ["border", "bg-border"],
  ["accent", "bg-primary"],
  ["success", "bg-success"],
  ["danger", "bg-destructive"],
];

/** Temporary design-system preview. Replaced by the landing page in step 12. */
export default function Home() {
  return (
    <div className="flex-1">
      <header className="flex h-14 items-center justify-between border-b px-6">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            Log in
          </Link>
          <Link href="/signup" className={buttonVariants({ size: "sm" })}>
            Sign up
          </Link>
        </div>
      </header>

      <main className="bg-dots">
        <div className="mx-auto grid max-w-5xl gap-12 px-6 py-16 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-brand-text">
              Design system preview
            </p>
            <h1 className="mt-4 max-w-xl font-pixel text-5xl leading-[1.05] tracking-tight">
              Know exactly which figures you&apos;re missing.
            </h1>
            <p className="mt-5 max-w-md text-base text-muted-foreground">
              Placeholder copy. This page only shows the tokens, fonts and
              components the rest of MiniVerse is built from.
            </p>
            <div className="mt-8 flex gap-3">
              <Button>
                <Plus className="size-4" /> Add figure
              </Button>
              <Button variant="outline">View demo</Button>
            </div>
          </div>
          <PixelMascot size={168} title="MiniVerse mascot" />
        </div>
      </main>

      <section className="mx-auto grid max-w-5xl gap-10 px-6 py-14 md:grid-cols-2">
        <div>
          <h2 className="text-sm font-medium">Colour</h2>
          <div className="mt-4 grid grid-cols-4 gap-3">
            {swatches.map(([name, cls]) => (
              <div key={name}>
                <div className={`h-12 rounded-md border ${cls}`} />
                <p className="mt-1.5 text-xs text-muted-foreground">{name}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-10 text-sm font-medium">Type</h2>
          <div className="mt-4 space-y-2">
            <p className="font-pixel text-3xl">Pixelify Sans — 24 / 31</p>
            <p className="text-sm">Geist Sans — the interface and tables</p>
            <p className="font-mono text-sm">Geist Mono — $184.50 · 2019</p>
          </div>
        </div>

        <div className="space-y-8">
          <div className="notch p-5">
            <p className="text-xs text-muted-foreground">Total owned</p>
            <p className="mt-1 font-pixel text-4xl">128</p>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              9 / 12 in Series 24
            </p>
          </div>

          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search figures…" />
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge>Owned</Badge>
              <Badge variant="outline">Wishlist</Badge>
              <Badge variant="secondary">Duplicate for trade</Badge>
            </div>
            <div className="flex gap-3">
              <Skeleton className="size-12" />
              <div className="flex-1 space-y-2 pt-1">
                <Skeleton className="h-3 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
