import type { FigureKey } from "@/lib/figure/specs";

/** Sample data for the design preview. The backend step replaces this file. */

export type Status = "owned" | "wishlist" | "trade";
export type Condition = "sealed" | "loose" | "complete";
export const STATUS_LABEL: Record<Status, string> = { owned: "Owned", wishlist: "Wanted", trade: "For trade" };
export const CONDITION_LABEL: Record<Condition, string> = { sealed: "Sealed", loose: "Loose", complete: "Complete" };

export interface Fig {
  id: string;
  ownerId: string;
  name: string;
  seriesId: string | null;
  /** one of our sample figures */
  figure?: FigureKey;
  /** a photo the collector added */
  photo?: string;
  status: Status;
  condition: Condition;
  price: number | null;
  pricePublic: boolean;
  note: string;
}
export interface Series { id: string; ownerId: string; name: string; total: number; color: string }
export interface User { id: string; username: string; name: string; bio: string; avatar: FigureKey; /** colour of the house front */ wall: string; /** lamps other people lit at this window */ lamps: number }
/** A note stuck on someone's window. */
export interface Note { id: string; on: string; from: string; text: string }
export type Backdrop = "sunset" | "rain" | "moon" | "fire";
export interface Actor { figId: string; /** 0 left, 1 right */ x: number; /** 0 far, 1 close */ z: number }
export interface Scene { id: string; userId: string; title: string; backdrop: Backdrop; cast: Actor[] }
export interface Swap { id: string; from: string; give: string; get: string; state: "open" | "done" | "no" }
export type Friendship = "none" | "sent" | "incoming" | "friends";

export const ME = "me";
export const SERIES_COLORS = ["#0c6f8f", "#1f6bff", "#0e86b8", "#3a46c9", "#2f7fe0"];

export const USERS: User[] = [
  { id: ME, username: "neloy", name: "Neloy", bio: "Superheroes first, everything else after.", avatar: "kingfisher", wall: "#1a4fd6", lamps: 9 },
  { id: "u1", username: "tahmid", name: "Tahmid", bio: "Castle sets only. Will trade knights for more knights.", avatar: "pocket", wall: "#1f6bff", lamps: 22 },
  { id: "u2", username: "raisa", name: "Raisa", bio: "I photograph every figure before it goes on the shelf.", avatar: "nova", wall: "#3a46c9", lamps: 47 },
  { id: "u3", username: "arko", name: "Arko", bio: "Heroes, masks and capes.", avatar: "volt", wall: "#0e7fae", lamps: 12 },
  { id: "u4", username: "mitu", name: "Mitu", bio: "Small shelf, strong opinions.", avatar: "marigold", wall: "#0c6f8f", lamps: 18 },
];

export const SERIES: Series[] = [
  { id: "s1", ownerId: ME, name: "Space Rangers", total: 6, color: "#0e86b8" },
  { id: "s2", ownerId: ME, name: "Spell Academy", total: 4, color: "#3a46c9" },
  { id: "s3", ownerId: ME, name: "Monsoon League", total: 6, color: "#1f6bff" },
  { id: "t1", ownerId: "u1", name: "Castle Guard", total: 4, color: "#0c6f8f" },
  { id: "t2", ownerId: "u2", name: "Town Life", total: 5, color: "#2f7fe0" },
  { id: "t3", ownerId: "u3", name: "Night Heroes", total: 5, color: "#1f6bff" },
  { id: "t4", ownerId: "u4", name: "Royals", total: 3, color: "#0c6f8f" },
];

type Row = [id: string, owner: string, name: string, figure: FigureKey, series: string | null, status: Status, condition: Condition, price: number | null, note?: string];
const rows: Row[] = [
  ["f14", ME, "Monsoon Tiger", "tiger", "s3", "owned", "complete", 1400, "Only comes out when it rains."],
  ["f15", ME, "Kingfisher", "kingfisher", "s3", "owned", "sealed", 1250],
  ["f16", ME, "Rickshaw Rani", "rani", "s3", "owned", "complete", 1100],
  ["f17", ME, "Clockwork", "clockwork", null, "owned", "loose", 900],
  ["f1", ME, "Captain Comet", "comet", "s1", "owned", "complete", 850, "The first one I bought."],
  ["f2", ME, "Moon Medic", "medic", "s1", "owned", "sealed", 700],
  ["f3", ME, "Rusty", "rust", "s1", "owned", "loose", 450],
  ["f4", ME, "Ambassador Zib", "zib", "s1", "owned", "complete", 950],
  ["f5", ME, "Orbit", "orbit", "s1", "wishlist", "loose", null],
  ["f6", ME, "Professor Thistle", "thistle", "s2", "owned", "complete", 1200, "Hat was missing, found one at a fair."],
  ["f7", ME, "Juniper", "juniper", "s2", "owned", "complete", 650],
  ["f8", ME, "Ember", "ember", "s2", "owned", "loose", 500],
  ["f9", ME, "Volt", "volt", "s3", "owned", "complete", 600],
  ["f10", ME, "Moth", "moth", "s3", "owned", "sealed", 1100],
  ["f11", ME, "Nodi", "nodi", "s3", "wishlist", "loose", null],
  ["f12", ME, "Chef Basil", "basil", null, "trade", "complete", 400],
  ["f13", ME, "Dash", "dash", null, "owned", "loose", 350],
  ["g1", "u1", "Sir Pocket", "pocket", "t1", "owned", "complete", 900],
  ["g2", "u1", "Fern", "fern", "t1", "owned", "complete", 750],
  ["g3", "u1", "Queen Marigold", "marigold", "t1", "wishlist", "loose", null],
  ["g4", "u2", "Nova", "nova", "t2", "owned", "complete", 800],
  ["g5", "u2", "Pip", "pip", "t2", "owned", "loose", 420],
  ["g6", "u2", "Chef Basil", "basil", "t2", "owned", "sealed", 600],
  ["g7", "u2", "Dash", "dash", "t2", "trade", "loose", 300],
  ["g8", "u3", "Kite", "kite", "t3", "owned", "complete", 1300],
  ["g9", "u3", "Volt", "volt", "t3", "owned", "sealed", 900],
  ["g10", "u3", "Moth", "moth", "t3", "trade", "loose", 700],
  ["g11", "u4", "Queen Marigold", "marigold", "t4", "owned", "complete", 1000],
  ["g12", "u4", "Ambassador Zib", "zib", null, "owned", "loose", 650],
];
export const FIGS: Fig[] = rows.map(([id, ownerId, name, figure, seriesId, status, condition, price, note = ""]) => ({
  id, ownerId, name, figure, seriesId, status, condition, price, note, pricePublic: ["f4", "g4", "g8"].includes(id),
}));

export const NOTES: Note[] = [
  { id: "n1", on: "u2", from: "u3", text: "Nova with both headphones! Those always go missing." },
  { id: "n2", on: "u1", from: "u4", text: "The guard needs a queen. I have one." },
  { id: "n3", on: ME, from: "u2", text: "That tiger is the best thing on this street." },
  { id: "n4", on: "u3", from: "u1", text: "Is Kite glued on or does he turn?" },
  { id: "n5", on: "u4", from: "u2", text: "Two figures, zero mistakes." },
];

export const SCENES: Scene[] = [
  { id: "c1", userId: "u3", title: "The last train to Tongi", backdrop: "rain", cast: [{ figId: "g8", x: 0.3, z: 0.85 }, { figId: "g10", x: 0.74, z: 0.25 }] },
  { id: "c2", userId: "u2", title: "Nobody ordered the soup", backdrop: "fire", cast: [{ figId: "g6", x: 0.68, z: 0.9 }, { figId: "g4", x: 0.27, z: 0.4 }] },
  { id: "c3", userId: ME, title: "It only rains on Friday", backdrop: "sunset", cast: [{ figId: "f14", x: 0.5, z: 0.95 }, { figId: "f16", x: 0.2, z: 0.35 }, { figId: "f15", x: 0.82, z: 0.35 }] },
];

export const SWAPS: Swap[] = [{ id: "w1", from: "u3", give: "g10", get: "f12", state: "open" }];

export const FRIENDS: Record<string, Friendship> = { u1: "friends", u2: "friends", u3: "none", u4: "incoming" };
