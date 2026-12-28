/* eslint-disable @next/next/no-img-element -- photos come from our own route with an access check */
import Link from "next/link";
import type { Color, Fig, GlassCase, Scene } from "@/lib/model";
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
/** The name on the plate a figure stands on. */
export const FigName = ({ children }: { children: string }) => (
  <span className="name">
    <span>{children}</span>
  </span>
);
/** The case itself: a studded top, glass, shelves and a base. `view` picks the size of the shelves. */
export function CaseFrame({
  color,
  label,
  right,
  view,
  rows,
  scene = "plain",
  doors,
  children,
}: {
  color: Color;
  label: string;
  right?: string;
  view: "near" | "near plain" | "whole" | "few" | "mid" | "many" | "hall" | "trio";
  rows: number;
  scene?: Scene;
  /** Glass doors that slide open. Change the number to play it again. */
  doors?: number;
  children?: React.ReactNode;
}) {
  return (
    <div className="case" style={{ "--c": paint(color) } as Style}>
      <div className="plate">
        <span className="truncate">{label}</span>
        <span className="shrink-0 pl-3">{right}</span>
      </div>
      <div className={`glass s-${scene}`}>
        <div className={`shelves ${view}`} style={{ "--rows": rows } as Style}>
          {children}
        </div>
        <div className="shine" />
        {doors !== undefined && (
          <div className="doors" key={doors} aria-hidden>
            <i />
            <i />
          </div>
        )}
      </div>
      <div className="plate base" />
    </div>
  );
}
const CAST = ["comet", "pocket", "thistle", "volt", "pip", "zib", "ember", "basil", "nova", "rani", "fern"];
/** Faint figures on empty shelves, so there is something to fill in. */
export function Ghosts({ n }: { n: number }) {
  return CAST.slice(0, n).map((k) => (
    <span key={k} className="slot ghost" aria-hidden>
      <img src={`/figures/${k}.webp`} alt="" className="drawn" />
      <span className="stand" />
    </span>
  ));
}
/** A small case that opens the real one. */
export function CaseCard({ c, currency }: { c: GlassCase; currency?: string }) {
  const [view, rows, most] =
    c.count > 15
      ? (["many", 4, 40] as const)
      : c.count > 8
        ? (["mid", 3, 15] as const)
        : (["few", 2, 8] as const);
  return (
    <Link href={`/case/${c.id}`} className="case" aria-label={`${c.name}, ${plural(c.count, "figure")}`}>
      <CaseFrame
        color={c.color}
        label={c.name}
        right={`${c.count}${currency && c.total ? `, ${money(currency, c.total)}` : ""}`}
        view={view}
        rows={rows}
        scene={c.scene}
      >
        {!c.count && <Ghosts n={4} />}
        {c.figs.slice(0, most).map((f) => (
          <span key={f.id} className="slot">
            <FigPicture fig={f} small />
            <span className="stand" />
            {view === "few" && <FigName>{f.name}</FigName>}
          </span>
        ))}
      </CaseFrame>
    </Link>
  );
}
