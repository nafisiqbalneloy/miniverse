export const HATS = ["helmet", "visor", "hood", "cowl", "wizard", "crown", "cap", "chef", "straw", "knight", "antenna", "headphones", "bun", "long", "tuft"] as const;
export type Hat = (typeof HATS)[number];
export type Emblem = "star" | "bolt" | "moon" | "leaf" | "heart" | "buttons" | "stripes" | "panel" | "cross" | "collar";
export type Face = "smile" | "grin" | "stern" | "calm";

export interface FigureSpec {
  skin: string;
  torso: string;
  legs: string;
  trim: string;
  hat: Hat;
  hatColor: string;
  face: Face;
  arms?: string;
  gloves?: string;
  shoes?: string;
  emblem?: Emblem;
  emblemColor?: string;
  cape?: string;
  beard?: string;
  eyes?: string;
  item?: "staff" | "spoon" | "shield";
}

const S = { light: "#f2b98f", tan: "#d9935f", brown: "#8e5636", deep: "#5f3722" };

/** Our own invented characters. scripts/render-figures.mjs turns each into public/figures/<key>.webp */
export const FIGURES = {
  comet: { skin: S.tan, torso: "#f4f1ea", legs: "#f4f1ea", trim: "#ff6b3d", hat: "helmet", hatColor: "#f4f1ea", face: "grin", emblem: "star", emblemColor: "#ff6b3d", shoes: "#ff6b3d", gloves: "#ff6b3d" },
  medic: { skin: S.deep, torso: "#3fb8c4", legs: "#235d78", trim: "#ffffff", hat: "helmet", hatColor: "#3fb8c4", face: "smile", emblem: "cross", emblemColor: "#ffffff" },
  rust: { skin: "#b9c2c4", torso: "#d1603a", legs: "#6d777b", trim: "#f5c542", hat: "antenna", hatColor: "#6d777b", face: "smile", emblem: "panel", emblemColor: "#f5c542", eyes: "#54e0d8", gloves: "#6d777b" },
  zib: { skin: "#8fcf4f", torso: "#6b3fa0", legs: "#40276b", trim: "#f58fb4", hat: "antenna", hatColor: "#8fcf4f", face: "grin", emblem: "buttons" },
  orbit: { skin: S.light, torso: "#e8a91f", legs: "#3b4650", trim: "#253038", hat: "visor", hatColor: "#e8a91f", face: "smile", emblem: "stripes", emblemColor: "#253038", gloves: "#253038" },
  volt: { skin: S.brown, torso: "#f5c21b", legs: "#22355c", trim: "#22355c", hat: "visor", hatColor: "#f5c21b", face: "grin", emblem: "bolt", emblemColor: "#22355c", arms: "#22355c", gloves: "#f5c21b", shoes: "#f5c21b" },
  moth: { skin: S.light, torso: "#4a4560", legs: "#2f2b40", trim: "#c9b8f0", hat: "hood", hatColor: "#2f2b40", face: "stern", emblem: "moon", cape: "#7a68b8", gloves: "#2f2b40" },
  kite: { skin: S.tan, torso: "#157f8a", legs: "#0f4a57", trim: "#ffd9a8", hat: "cowl", hatColor: "#157f8a", face: "stern", emblem: "moon", cape: "#ff8a3a", gloves: "#0f4a57" },
  ironroot: { skin: "#a8c686", torso: "#5b7f3a", legs: "#5c4028", trim: "#d8e8a0", hat: "tuft", hatColor: "#39652c", face: "smile", emblem: "leaf", gloves: "#5c4028", shoes: "#39652c" },
  thistle: { skin: S.light, torso: "#5a3d99", legs: "#3d2a6e", trim: "#f0c24a", hat: "wizard", hatColor: "#5a3d99", face: "calm", beard: "#ece8f2", item: "staff", emblem: "star", emblemColor: "#f0c24a" },
  juniper: { skin: S.deep, torso: "#1f7a6b", legs: "#2b3a40", trim: "#e9e3cf", hat: "bun", hatColor: "#2c1a14", face: "smile", emblem: "collar", item: "staff" },
  ember: { skin: S.light, torso: "#b43a2a", legs: "#3a2a2a", trim: "#ffb648", hat: "tuft", hatColor: "#e8622a", face: "grin", emblem: "collar", emblemColor: "#ffb648", cape: "#3a2a2a" },
  pocket: { skin: S.tan, torso: "#2f6fb5", legs: "#8e9aa3", trim: "#f2c02e", hat: "knight", hatColor: "#a9b4bb", face: "stern", arms: "#8e9aa3", gloves: "#8e9aa3", item: "shield" },
  marigold: { skin: S.brown, torso: "#e98a1c", legs: "#a8481d", trim: "#fff0c9", hat: "crown", hatColor: "#f2c02e", face: "smile", emblem: "heart", cape: "#b3243f" },
  fern: { skin: S.tan, torso: "#3f7d46", legs: "#5b4630", trim: "#c79a55", hat: "hood", hatColor: "#2f6238", face: "smile", emblem: "leaf", emblemColor: "#c9e08b", shoes: "#3d2f21" },
  basil: { skin: S.light, torso: "#ffffff", legs: "#3e4a57", trim: "#e2473f", hat: "chef", hatColor: "#ffffff", face: "grin", emblem: "buttons", emblemColor: "#3e4a57", item: "spoon" },
  nova: { skin: S.brown, torso: "#ec5f94", legs: "#2b3a63", trim: "#2fd0c0", hat: "headphones", hatColor: "#21161a", face: "grin", emblem: "stripes" },
  pip: { skin: S.tan, torso: "#4a7fc1", legs: "#33547f", trim: "#c0392b", hat: "straw", hatColor: "#e6bd62", face: "smile", emblem: "buttons", emblemColor: "#f7e3a8", arms: "#f3efe4" },
  dash: { skin: S.deep, torso: "#2fa866", legs: "#ffffff", trim: "#ffffff", hat: "cap", hatColor: "#2fa866", face: "grin", emblem: "bolt" },
} satisfies Record<string, FigureSpec>;

export type FigureKey = keyof typeof FIGURES;
const BASE = process.env.NEXT_PUBLIC_ASSET_BASE ?? "";
export const figureSrc = (key: FigureKey) => `${BASE}/figures/${key}.webp`;
