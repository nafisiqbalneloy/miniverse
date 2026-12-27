"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Nav({ loggedIn, requests }: { loggedIn: boolean; requests: number }) {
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
    <nav className={`site ${loggedIn ? "in" : ""}`} aria-label="Main">
      <Link href="/" className="b logo [--c:var(--yel)]">
        miniverse
      </Link>
      {items.map(([href, name]) => (
        <Link key={href} href={href} className="b" aria-current={path === href ? "page" : undefined}>
          {name}
          {href === "/friends" && requests > 0 && (
            <span className="count" aria-label={`${requests} waiting`}>
              {requests}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
