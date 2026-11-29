/**
 * Tiny pixel-art figure builder. A figure is a 12 x 13 grid drawn from a few
 * colours, so one template can make many different costumes.
 */

export interface SpriteSpec {
  /** cowl, mask top or hair */
  hair: string;
  /** face (skin, or a coloured mask) */
  face: string;
  eye: string;
  torso: string;
  /** chest emblem */
  emblem: string;
  glove: string;
  belt: string;
  legs: string;
  boots: string;
  /** cape colour, if any */
  cape?: string;
  /** pointed ears or horns on the cowl */
  ears?: boolean;
}

const SKIN = "#E9B98A";

/** Template: H hair, M face, W eye, C torso, A emblem, G glove, T belt, L legs, B boots, p cape, e ears. */
function template(ears: boolean, cape: boolean): string[] {
  const p = cape ? "p" : ".";
  return [
    ears ? "...e....e..." : "............",
    "...HHHHHH...",
    "...HMMMMH...",
    "...MWMMWM...",
    "...MMMMMM...",
    `.${p}GCCCCCCG${p}.`,
    `.${p}GCCAACCG${p}.`,
    `.${p}GCCAACCG${p}.`,
    `.${p}GCCCCCCG${p}.`,
    `.${p}.TTTTTT.${p}.`,
    "...LL..LL...",
    "...LL..LL...",
    "..BBB..BBB..",
  ];
}

export interface SpriteCell {
  x: number;
  y: number;
  fill: string;
}

export function spriteCells(spec: SpriteSpec): SpriteCell[] {
  const rows = template(Boolean(spec.ears), Boolean(spec.cape));
  const fill: Record<string, string> = {
    H: spec.hair,
    e: spec.hair,
    M: spec.face,
    W: spec.eye,
    C: spec.torso,
    A: spec.emblem,
    G: spec.glove,
    T: spec.belt,
    L: spec.legs,
    B: spec.boots,
    p: spec.cape ?? "transparent",
  };
  const out: SpriteCell[] = [];
  rows.forEach((row, y) =>
    row.split("").forEach((c, x) => {
      if (c !== "." && fill[c]) out.push({ x, y, fill: fill[c] });
    }),
  );
  return out;
}

const hash = (text: string) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const SUITS = ["#D9573F", "#2E9E83", "#D6577A", "#E8895F", "#3E8ED0", "#7BA343", "#F2C14E", "#8B5CF6"];
const DARKS = ["#2B2B33", "#3B4A5A", "#4A3B47", "#3F3A36", "#1F3A5F"];
const TRIM = ["#F2C14E", "#F5F5F4", "#9BE7FF", "#E34234"];

/** A stable, made-up costume for any seed (used when a figure has no photo). */
export function specFromSeed(seed: string): SpriteSpec {
  const h = hash(seed);
  const pick = <T,>(arr: T[], shift: number) => arr[(h >> shift) % arr.length];
  const suit = pick(SUITS, 0);
  const trim = pick(TRIM, 3);
  return {
    hair: pick(DARKS, 5),
    face: SKIN,
    eye: "#1C1917",
    torso: suit,
    emblem: trim,
    glove: pick(TRIM, 7),
    belt: trim,
    legs: pick(DARKS, 9),
    boots: suit,
    cape: (h >> 13) % 3 === 0 ? pick(SUITS, 15) : undefined,
    ears: (h >> 17) % 4 === 0,
  };
}

export const SKIN_TONE = SKIN;
