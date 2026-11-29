"use client";

import { Command } from "cmdk";
import { LogOut, Moon, Plus, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { NAV_ITEMS } from "./nav";

const ITEM =
  "flex cursor-default items-center gap-2 rounded-md px-2 py-2 text-sm select-none data-[selected=true]:bg-muted [&_svg]:size-4 [&_svg]:text-muted-foreground";
const GROUP =
  "text-xs text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5";

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  function run(fn: () => void) {
    onOpenChange(false);
    fn();
  }

  function logOut() {
    const form = document.getElementById("logout-form") as HTMLFormElement | null;
    form?.requestSubmit();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="top-[20%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-lg"
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <DialogDescription className="sr-only">Jump to a page or run an action.</DialogDescription>
        <Command label="Command palette">
          <div className="flex items-center gap-2 border-b px-3">
            <Search className="size-4 text-muted-foreground" aria-hidden />
            <Command.Input
              placeholder="Type a command or page"
              className="h-11 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <Command.List className="max-h-72 overflow-y-auto p-1.5">
            <Command.Empty className="px-2 py-6 text-center text-sm text-muted-foreground">
              Nothing found.
            </Command.Empty>
            <Command.Group heading="Go to" className={GROUP}>
              {NAV_ITEMS.map((n) => (
                <Command.Item
                  key={n.href}
                  value={`go ${n.label}`}
                  className={ITEM}
                  onSelect={() => run(() => router.push(n.href))}
                >
                  <n.icon aria-hidden /> {n.label}
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Actions" className={GROUP}>
              <Command.Item
                value="add new figure"
                className={ITEM}
                onSelect={() => run(() => router.push("/collection/new"))}
              >
                <Plus aria-hidden /> Add figure
              </Command.Item>
              <Command.Item
                value="toggle theme dark light"
                className={ITEM}
                onSelect={() => run(() => setTheme(resolvedTheme === "dark" ? "light" : "dark"))}
              >
                <Moon aria-hidden /> Toggle light and dark mode
              </Command.Item>
              <Command.Item value="log out sign out" className={ITEM} onSelect={() => run(logOut)}>
                <LogOut aria-hidden /> Log out
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
