/** The shapes the screens and the server share. */

export const COLORS = ["coral", "blue", "yellow", "lilac", "mint", "peach"] as const;
export type Color = (typeof COLORS)[number];
export const COLOR_NAME: Record<Color, string> = {
  coral: "Coral",
  blue: "Sky blue",
  yellow: "Butter yellow",
  lilac: "Lilac",
  mint: "Mint",
  peach: "Peach",
};
export const CURRENCIES = ["৳", "$", "€"] as const;
export type Currency = (typeof CURRENCIES)[number];

export interface Fig {
  id: string;
  caseId: string;
  name: string;
  src: string;
  thumb: string;
  /** "cut": background removed. "photo": the whole photo. "drawn": one of our own characters. */
  kind: "cut" | "photo" | "drawn";
  /** null when there is none, or when the viewer may not see it */
  price: number | null;
  likes: number;
  liked: boolean;
  /** not owned yet: shown as a shadow and left out of the spending */
  wanted: boolean;
}
export interface GlassCase {
  id: string;
  name: string;
  color: Color;
  count: number;
  /** null when the viewer may not see prices */
  total: number | null;
  /** owned figures that have no price yet */
  unpriced: number;
  showPrices: boolean;
  figs: Fig[];
}
export type Friendship = "none" | "sent" | "incoming" | "friends";
export interface Person {
  username: string;
  name: string;
  bio: string;
  figures: number;
  friendship: Friendship;
  isMe: boolean;
}
export interface Me {
  username: string;
  name: string;
  bio: string;
  currency: Currency;
  isPublic: boolean;
  isAdmin: boolean;
}
export type Result = { ok: true; id?: string } | { ok: false; error: string };

export const money = (currency: string, n: number) =>
  currency + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
export const plural = (n: number, word: string) =>
  `${n.toLocaleString("en-US")} ${n === 1 ? word : `${word}s`}`;
/** Up to this many figures, a case opens close up. */
export const CLOSE_UP_LIMIT = 18;
