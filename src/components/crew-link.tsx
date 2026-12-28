/* eslint-disable @next/next/no-img-element -- small local pictures */
import Link from "next/link";
import { Icon } from "./icon";

/** A brick button with three figures standing on it. They jump when it is pointed at. */
export function CrewLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="crew">
      <span aria-hidden>
        {["comet", "rani", "zib"].map((k) => (
          <img key={k} src={`/figures/${k}.webp`} alt="" />
        ))}
      </span>
      <span className="b [--c:var(--yel)]">
        <Icon name="search" />
        {children}
      </span>
    </Link>
  );
}
