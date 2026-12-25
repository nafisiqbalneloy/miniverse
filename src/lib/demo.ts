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
  likes: number;
  liked: boolean;
}
export interface Series { id: string; ownerId: string; name: string; total: number; color: string }
export interface User { id: string; username: string; name: string; bio: string; avatar: FigureKey; followers: number; collectionLikes: number }
export interface Comment { userId: string; text: string }
export interface Post { id: string; userId: string; figId: string; text: string; when: string; likes: number; liked: boolean; comments: Comment[] }
export type Friendship = "none" | "sent" | "incoming" | "friends";

export const ME = "me";
export const SERIES_COLORS = ["#7a4a0e", "#8a2f14", "#1c4a5a", "#54284e", "#3d4a20"];

export const USERS: User[] = [
  { id: ME, username: "neloy", name: "Neloy", bio: "Superheroes first, everything else after.", avatar: "kingfisher", followers: 14, collectionLikes: 9 },
  { id: "u1", username: "tahmid", name: "Tahmid", bio: "Castle sets only. Will trade knights for more knights.", avatar: "pocket", followers: 31, collectionLikes: 22 },
  { id: "u2", username: "raisa", name: "Raisa", bio: "I photograph every figure before it goes on the shelf.", avatar: "nova", followers: 58, collectionLikes: 47 },
  { id: "u3", username: "arko", name: "Arko", bio: "Heroes, masks and capes.", avatar: "volt", followers: 19, collectionLikes: 12 },
  { id: "u4", username: "mitu", name: "Mitu", bio: "Small shelf, strong opinions.", avatar: "marigold", followers: 26, collectionLikes: 18 },
];

export const SERIES: Series[] = [
  { id: "s1", ownerId: ME, name: "Space Rangers", total: 6, color: "#1c4a5a" },
  { id: "s2", ownerId: ME, name: "Spell Academy", total: 4, color: "#54284e" },
  { id: "s3", ownerId: ME, name: "Monsoon League", total: 6, color: "#8a2f14" },
  { id: "t1", ownerId: "u1", name: "Castle Guard", total: 4, color: "#7a4a0e" },
  { id: "t2", ownerId: "u2", name: "Town Life", total: 5, color: "#3d4a20" },
  { id: "t3", ownerId: "u3", name: "Night Heroes", total: 5, color: "#8a2f14" },
  { id: "t4", ownerId: "u4", name: "Royals", total: 3, color: "#7a4a0e" },
];

type Row = [id: string, owner: string, name: string, figure: FigureKey, series: string | null, status: Status, condition: Condition, price: number | null, likes: number, note?: string];
const rows: Row[] = [
  ["f14", ME, "Monsoon Tiger", "tiger", "s3", "owned", "complete", 1400, 24, "Only comes out when it rains."],
  ["f15", ME, "Kingfisher", "kingfisher", "s3", "owned", "sealed", 1250, 19],
  ["f16", ME, "Rickshaw Rani", "rani", "s3", "owned", "complete", 1100, 16],
  ["f17", ME, "Clockwork", "clockwork", null, "owned", "loose", 900, 10],
  ["f1", ME, "Captain Comet", "comet", "s1", "owned", "complete", 850, 12, "The first one I bought."],
  ["f2", ME, "Moon Medic", "medic", "s1", "owned", "sealed", 700, 5],
  ["f3", ME, "Rusty", "rust", "s1", "owned", "loose", 450, 8],
  ["f4", ME, "Ambassador Zib", "zib", "s1", "owned", "complete", 950, 17],
  ["f5", ME, "Orbit", "orbit", "s1", "wishlist", "loose", null, 0],
  ["f6", ME, "Professor Thistle", "thistle", "s2", "owned", "complete", 1200, 21, "Hat was missing, found one at a fair."],
  ["f7", ME, "Juniper", "juniper", "s2", "owned", "complete", 650, 6],
  ["f8", ME, "Ember", "ember", "s2", "owned", "loose", 500, 9],
  ["f9", ME, "Volt", "volt", "s3", "owned", "complete", 600, 7],
  ["f10", ME, "Moth", "moth", "s3", "owned", "sealed", 1100, 15],
  ["f11", ME, "Nodi", "nodi", "s3", "wishlist", "loose", null, 0],
  ["f12", ME, "Chef Basil", "basil", null, "trade", "complete", 400, 4],
  ["f13", ME, "Dash", "dash", null, "owned", "loose", 350, 3],
  ["g1", "u1", "Sir Pocket", "pocket", "t1", "owned", "complete", 900, 13],
  ["g2", "u1", "Fern", "fern", "t1", "owned", "complete", 750, 10],
  ["g3", "u1", "Queen Marigold", "marigold", "t1", "wishlist", "loose", null, 0],
  ["g4", "u2", "Nova", "nova", "t2", "owned", "complete", 800, 26],
  ["g5", "u2", "Pip", "pip", "t2", "owned", "loose", 420, 11],
  ["g6", "u2", "Chef Basil", "basil", "t2", "owned", "sealed", 600, 9],
  ["g7", "u2", "Dash", "dash", "t2", "trade", "loose", 300, 5],
  ["g8", "u3", "Kite", "kite", "t3", "owned", "complete", 1300, 20],
  ["g9", "u3", "Volt", "volt", "t3", "owned", "sealed", 900, 8],
  ["g10", "u3", "Moth", "moth", "t3", "trade", "loose", 700, 6],
  ["g11", "u4", "Queen Marigold", "marigold", "t4", "owned", "complete", 1000, 16],
  ["g12", "u4", "Ambassador Zib", "zib", null, "owned", "loose", 650, 7],
];
export const FIGS: Fig[] = rows.map(([id, ownerId, name, figure, seriesId, status, condition, price, likes, note = ""]) => ({
  id, ownerId, name, figure, seriesId, status, condition, price, likes, note, liked: false, pricePublic: ["f4", "g4", "g8"].includes(id),
}));

export const POSTS: Post[] = [
  { id: "p1", userId: "u2", figId: "g4", text: "Finally found Nova with both headphones still attached.", when: "20 min ago", likes: 11, liked: false, comments: [{ userId: "u3", text: "Those always go missing. Great find." }] },
  { id: "p2", userId: "u1", figId: "g1", text: "Sir Pocket joins the guard. One more and this set is done.", when: "2 hours ago", likes: 6, liked: true, comments: [] },
  { id: "p3", userId: "u3", figId: "g10", text: "I have two of Moth. Happy to swap one for Nodi.", when: "Yesterday", likes: 4, liked: false, comments: [{ userId: "u4", text: "Asking around for you." }] },
];

export const FRIENDS: Record<string, Friendship> = { u1: "friends", u2: "friends", u3: "none", u4: "incoming" };
