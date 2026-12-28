"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { ThemeButton, type Theme } from "./theme";

/** Small line pictures, shown in the menu at the bottom of a phone. */
const ICON: Record<string, string> = {
  "/dashboard": "M4 5h16M4 19h16M5 5v14M19 5v14M5 12h14M9 12V9M15 19v-3",
  "/friends":
    "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18.5 14.5c2 1 3 2.7 3 5.5",
  "/explore": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z",
  "/settings":
    "M4 7h9M18 7h2M4 17h2M11 17h9M15.5 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8.5 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
};
export function Nav({ loggedIn, requests, theme }: { loggedIn: boolean; requests: number; theme: Theme }) {
  const path = usePathname();
  const items = loggedIn
    ? [
        ["/dashboard", "My cases"],
        ["/friends", "Friends"],
        ["/explore", "Explore"],
        ["/settings", "Settings"],
      ]
    : [
        ["/explore", "Explore"],
        ["/login", "Log in"],
      ];
  return (
    <nav className="site" aria-label="Main">
      <Link href="/" className={`logo ${path === "/" ? "big" : ""}`}>
        <Logo />
        <span>miniverse</span>
      </Link>
      <div className={`items ${loggedIn ? "dock" : ""}`}>
        {items.map(([href, name]) => (
          <Link key={href} href={href} className="b" aria-current={path === href ? "page" : undefined}>
            {loggedIn && (
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d={ICON[href]} />
              </svg>
            )}
            {name}
            {href === "/friends" && requests > 0 && (
              <span className="count" aria-label={`${requests} waiting`}>
                {requests}
              </span>
            )}
          </Link>
        ))}
      </div>
      <ThemeButton start={theme} />
    </nav>
  );
}
