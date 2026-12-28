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
  /** when it was added, in milliseconds */
  at: number;
}
export interface GlassCase {
  id: string;
  name: string;
  color: Color;
  scene: Scene;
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
  currency: Currency;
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

export const SCENES = ["plain", "city", "midnight", "castle", "space", "forest", "desert"] as const;
export type Scene = (typeof SCENES)[number];
export const SCENE_NAME: Record<Scene, string> = {
  plain: "Clear",
  city: "City",
  midnight: "Midnight",
  castle: "Castle",
  space: "Space",
  forest: "Forest",
  desert: "Desert",
};
const HINTS: [Scene, RegExp][] = [
  ["midnight", /\b(dc|batman|gotham|justice|joker|night|horror)\b/i],
  ["city", /\b(marvel|avengers?|spider.?\w*|hero(es)?|x.?men|city|town|police|racers?)\b/i],
  ["castle", /\b(harry|potter|hogwarts|magic|wizards?|castle|knights?|rings|hobbit|fantasy|princess)\b/i],
  ["space", /\b(star ?wars|space|galaxy|aliens?|jedi|moon|mandalorian|robots?)\b/i],
  ["forest", /\b(ninja\w*|forest|jungle|jurassic|dino\w*|elves|farm|animals?|minecraft)\b/i],
  ["desert", /\b(indiana|pirates?|desert|egypt|western|cowboys?)\b/i],
];
/** The backdrop that fits a name, for cases whose owner has not picked one. */
export const guessScene = (name: string): Scene => HINTS.find(([, r]) => r.test(name))?.[0] ?? "plain";

/** Names offered for a new case. People can always type their own. */
export const SERIES = [
  "Marvel",
  "DC",
  "Star Wars",
  "Harry Potter",
  "Ninjago",
  "City",
  "Castle",
  "Space",
  "Pirates",
  "Jurassic World",
  "Lord of the Rings",
  "Minecraft",
  "Collectible Minifigures",
  "Anime",
  "Football",
  "Random",
];
/** A case built from only a name: prices are open, the backdrop fits the name and the colour is always the same for it. */
export const newCase = (name: string) => ({
  name,
  showPrices: true,
  scene: guessScene(name),
  color: COLORS[[...name.toLowerCase()].reduce((n, c) => n + c.charCodeAt(0), 0) % COLORS.length],
});
