import type { FigureKey } from "@/lib/figure/specs";

/** The shapes the screens and the server share. */

export type Status = "owned" | "wishlist" | "trade";
export type Condition = "sealed" | "loose" | "complete";
export const STATUS_LABEL: Record<Status, string> = {
  owned: "Owned",
  wishlist: "Wanted",
  trade: "For trade",
};
export const CONDITION_LABEL: Record<Condition, string> = {
  sealed: "Sealed",
  loose: "Loose",
  complete: "Complete",
};

export interface Fig {
  id: string;
  ownerId: string;
  name: string;
  seriesId: string | null;
  /** one of our own characters, standing in when there is no photo */
  figure?: FigureKey;
  /** a photo the collector added */
  photo?: string;
  status: Status;
  condition: Condition;
  price: number | null;
  pricePublic: boolean;
  note: string;
}
export interface Series {
  id: string;
  ownerId: string;
  name: string;
  total: number;
  color: string;
}
export interface User {
  id: string;
  username: string;
  name: string;
  bio: string;
  avatar: FigureKey;
  /** colour of the house front */ wall: string;
  /** lamps other people lit at this window */ lamps: number;
  /** window closed to visitors */ closed?: boolean;
}
/** A note stuck on someone's window. */
export interface Note {
  id: string;
  on: string;
  from: string;
  fromName: string;
  text: string;
}
export type Backdrop = "sunset" | "rain" | "moon" | "fire";
export interface Actor {
  figId: string;
  /** 0 left, 1 right */ x: number;
  /** 0 far, 1 close */ z: number;
}
export interface Scene {
  id: string;
  userId: string;
  title: string;
  backdrop: Backdrop;
  cast: Actor[];
}
export interface Swap {
  id: string;
  from: string;
  to: string;
  give: string;
  get: string;
  state: "open" | "done" | "no";
}
export type Friendship = "none" | "sent" | "incoming" | "friends";

/** Your own id is always "me" in the browser. The server swaps it for the real one. */
export const ME = "me";
export const SERIES_COLORS = ["#0c6f8f", "#1f6bff", "#0e86b8", "#3a46c9", "#2f7fe0"];

export const WALLS = ["#1a4fd6", "#1f6bff", "#3a46c9", "#0e7fae", "#0c6f8f"];
export type Currency = "৳" | "$" | "€";

/** A set of people and what stands in their windows, as one viewer may see it. */
export interface Bundle {
  users: User[];
  figs: Fig[];
  series: Series[];
  notes: Note[];
  scenes: Scene[];
}
export interface World extends Bundle {
  swaps: Swap[];
  friends: Record<string, Friendship>;
  lit: string[];
  currency: Currency;
  isPublic: boolean;
}
export type Result = { ok: true } | { ok: false; error: string };
