import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { PixelMascot } from "@/components/brand/pixel-mascot";
import { DemoTable } from "@/components/landing/demo-table";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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
        <section className="mx-auto max-w-5xl px-6 pt-16 pb-10">
          <PixelMascot size={56} title="MiniVerse mascot" />
          <h1 className="mt-6 max-w-xl font-pixel text-5xl leading-[1.05] tracking-tight">
            Know exactly which figures you&apos;re missing.
          </h1>
          <p className="mt-5 max-w-md text-base text-muted-foreground">
            Log what you own, what you want and what you paid. See each series fill up, one figure at a time.
          </p>
          <div className="mt-8 flex gap-3">
            <Link href="/signup" className={cn(buttonVariants({ size: "lg" }), "h-10")}>
              Start your collection
            </Link>
            <Link href="/login" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10")}>
              Log in
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-6 pb-20" aria-labelledby="demo-title">
          <h2 id="demo-title" className="mb-3 text-sm font-medium">
            Try it. Click a status to change it.
          </h2>
          <DemoTable />
          <p className="mt-3 text-xs text-muted-foreground">
            Demo data, invented for this page. Nothing here is saved.
          </p>
        </section>
      </main>

      <footer className="border-t px-6 py-6 text-xs text-muted-foreground">
        MiniVerse is an independent collector tool. Not affiliated with or endorsed by any toy brand.
      </footer>
    </div>
  );
}
