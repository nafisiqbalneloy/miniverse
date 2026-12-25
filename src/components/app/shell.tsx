"use client";
import {
  Clapperboard,
  Home,
  Layers,
  LibraryBig,
  Lightbulb,
  Moon,
  Plus,
  Settings,
  Store,
  Sun,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Logo } from "@/components/brand/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { me, friends } = useStore();
  const { resolvedTheme, setTheme } = useTheme();
  const asks = Object.values(friends).filter((f) => f === "incoming").length;
  const nav = [
    { href: "/dashboard", label: "Home", icon: Home },
    { href: "/collection", label: "Collection", icon: LibraryBig },
    { href: "/series", label: "Series", icon: Layers, wide: true },
    { href: "/scenes", label: "Scenes", icon: Clapperboard },
    { href: "/street", label: "Street", icon: Store, dot: asks },
    { href: `/u/${me.username}`, label: "My window", icon: Lightbulb },
  ];
  const on = (h: string) => path === h || path.startsWith(`${h}/`);
  const tools = (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Switch light and dark"
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      >
        <Moon className="size-5 dark:hidden" />
        <Sun className="hidden size-5 dark:block" />
      </Button>
      <Link
        href="/settings"
        aria-label="Settings"
        aria-current={on("/settings") ? "page" : undefined}
        className={cn(buttonVariants({ variant: "ghost", size: "icon" }), on("/settings") && "bg-secondary")}
      >
        <Settings className="size-5" />
      </Link>
    </>
  );
  return (
    <div className="min-h-dvh pb-20 md:pb-0">
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-1 px-4 sm:px-8">
          <Logo href="/dashboard" className="mr-auto md:mr-6" />
          <nav aria-label="Main" className="mr-auto hidden gap-1 md:flex">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                aria-current={on(n.href) ? "page" : undefined}
                className={cn(
                  "relative flex h-11 items-center rounded-lg px-3 font-medium text-muted-foreground hover:text-foreground lg:px-4",
                  on(n.href) && "bg-secondary text-foreground",
                )}
              >
                {n.label}
                {!!n.dot && (
                  <span className="ml-2 grid size-5 place-items-center rounded-full bg-coral text-xs font-bold text-ink">
                    {n.dot}
                  </span>
                )}
              </Link>
            ))}
          </nav>
          {tools}
          <Link href="/collection/new" className={cn(buttonVariants(), "ml-1 max-lg:hidden")}>
            <Plus className="size-4" aria-hidden /> Add figure
          </Link>
          <Link
            href="/collection/new"
            aria-label="Add figure"
            className={cn(buttonVariants({ size: "icon" }), "ml-1 lg:hidden")}
          >
            <Plus className="size-5" />
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-8 lg:py-10">{children}</main>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-background md:hidden"
      >
        {nav
          .filter((n) => !n.wide)
          .map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={on(n.href) ? "page" : undefined}
              className={cn(
                "relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground",
                on(n.href) && "text-primary",
              )}
            >
              <n.icon className="size-6" aria-hidden />
              {n.label}
              {!!n.dot && (
                <span className="absolute top-2 left-1/2 ml-1.5 grid size-4.5 place-items-center rounded-full bg-coral text-[11px] font-bold text-ink">
                  {n.dot}
                </span>
              )}
            </Link>
          ))}
      </nav>
    </div>
  );
}
export const H1 = "text-[clamp(2rem,4vw,3rem)] leading-[1.05] font-retro";
export const H2 = "text-2xl font-bold tracking-tight";
