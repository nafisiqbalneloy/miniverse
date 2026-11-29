"use client";

import { Menu, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { CommandPalette } from "./command-palette";
import { NAV_ITEMS } from "./nav";

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="space-y-0.5">
      {NAV_ITEMS.map((n) => {
        const active = pathname === n.href || pathname.startsWith(`${n.href}/`);
        return (
          <Link
            key={n.href}
            href={n.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
              active && "bg-muted font-medium text-foreground",
            )}
          >
            <n.icon className={cn("size-4", active && "text-primary")} aria-hidden />
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarBody({
  email,
  idSuffix,
  onNavigate,
  onSearch,
}: {
  email: string;
  idSuffix: string;
  onNavigate?: () => void;
  onSearch: () => void;
}) {
  return (
    <div className="flex h-full flex-col gap-4 p-3">
      <div className="px-1.5 pt-1">
        <Logo href="/dashboard" />
      </div>
      <button
        type="button"
        onClick={onSearch}
        className="flex h-9 items-center gap-2 rounded-md border px-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted"
      >
        <Search className="size-4" aria-hidden />
        <span className="flex-1 text-left">Search</span>
        <kbd className="font-mono text-[10px]">Ctrl K</kbd>
      </button>
      <NavLinks onNavigate={onNavigate} />
      <div className="mt-auto space-y-2 border-t pt-3">
        <p className="truncate px-1.5 text-xs text-muted-foreground" title={email}>
          {email}
        </p>
        <div className="flex items-center justify-between">
          <form id={`logout-form${idSuffix}`} action="/auth/signout" method="post">
            <Button type="submit" variant="outline" size="sm">
              Log out
            </Button>
          </form>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}

export function AppShell({ email, children }: { email: string; children: React.ReactNode }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-dvh md:flex">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 border-r bg-card md:block">
        <SidebarBody email={email} idSuffix="" onSearch={() => setPaletteOpen(true)} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b px-4 md:hidden">
          <Logo href="/dashboard" />
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" aria-label="Search" onClick={() => setPaletteOpen(true)}>
              <Search className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Open menu" onClick={() => setMenuOpen(true)}>
              <Menu className="size-4" />
            </Button>
          </div>
        </header>
        <main id="main" className="flex-1 px-4 py-8 sm:px-8 md:py-10">
          {children}
        </main>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-64 p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Site navigation</SheetDescription>
          <SidebarBody
            email={email}
            idSuffix="-mobile"
            onNavigate={() => setMenuOpen(false)}
            onSearch={() => {
              setMenuOpen(false);
              setPaletteOpen(true);
            }}
          />
        </SheetContent>
      </Sheet>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
}
