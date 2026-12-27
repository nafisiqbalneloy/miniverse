/* eslint-disable @next/next/no-img-element -- photos come from our own route with an access check */
import Link from "next/link";
import type { Color, Fig, GlassCase } from "@/lib/model";
import { money, plural } from "@/lib/model";

/** The brick colours are named in globals.css. */
export const paint = (c: Color) =>
  ({
    coral: "var(--red)",
    blue: "var(--blu)",
    yellow: "var(--yel)",
    lilac: "var(--vio)",
    mint: "var(--grn)",
    peach: "var(--org)",
  })[c];
type Style = React.CSSProperties & Record<`--${string}`, string | number>;

export function Heart() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d="M12 21S3 15 3 8.5A4.7 4.7 0 0 1 12 6.500 4.700 4.700 0 0 1 21 8.500C21 15 12 21 12 21z" />
    </svg>
  );
}
export function FigPicture({ fig, small, alt = "" }: { fig: Fig; small?: boolean; alt?: string }) {
  return (
    <img
      src={small ? fig.thumb : fig.src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={`${fig.kind}${fig.wanted ? " wanted" : ""}`}
    />
  );
}
/** The case itself: a studded top, glass, shelves and a base. `view` picks the size of the shelves. */
export function CaseFrame({
  color,
  label,
  right,
  view,
  rows,
  open,
  children,
}: {
  color: Color;
  label: string;
  right?: string;
  view: "near" | "near plain" | "whole" | "few" | "many" | "hall" | "trio";
  rows: number;
  open?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className={`case ${open ? "open" : ""}`} style={{ "--c": paint(color) } as Style}>
      <div className="plate">
        <span className="truncate">{label}</span>
        <span className="shrink-0 pl-3">{right}</span>
      </div>
      <div className="glass">
        <div className={`shelves ${view}`} style={{ "--rows": rows } as Style}>
          {children}
        </div>
        <div className="shine" />
      </div>
      <div className="plate base" />
    </div>
  );
}
/** A small case that opens the real one. */
export function CaseCard({ c, currency }: { c: GlassCase; currency?: string }) {
  const many = c.count > 8;
  return (
    <Link href={`/case/${c.id}`} className="case" aria-label={`${c.name}, ${plural(c.count, "figure")}`}>
      <CaseFrame
        color={c.color}
        label={c.name}
        right={`${c.count}${currency && c.total ? `, ${money(currency, c.total)}` : ""}`}
        view={many ? "many" : "few"}
        rows={many ? 4 : 2}
      >
        {c.figs.slice(0, many ? 40 : 8).map((f) => (
          <span key={f.id} className="slot">
            <FigPicture fig={f} small />
            <span className="stand" />
          </span>
        ))}
      </CaseFrame>
    </Link>
  );
}
