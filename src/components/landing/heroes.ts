import { SKIN_TONE, type SpriteSpec } from "@/lib/sprites";

/**
 * Pixel costumes in the colour schemes of well-known comic heroes, for the
 * landing page. They are small original drawings, not official artwork.
 */
export interface Hero {
  name: string;
  spec: SpriteSpec;
}

const dark = "#1C1917";

export const MARVEL: Hero[] = [
  { name: "Spider-Man", spec: { hair: "#D12B2B", face: "#D12B2B", eye: "#F5F5F4", torso: "#D12B2B", emblem: "#1C1917", glove: "#D12B2B", belt: "#2F5DA8", legs: "#2F5DA8", boots: "#D12B2B" } },
  { name: "Iron Man", spec: { hair: "#C8302B", face: "#E2B33C", eye: "#9BE7FF", torso: "#C8302B", emblem: "#9BE7FF", glove: "#E2B33C", belt: "#E2B33C", legs: "#C8302B", boots: "#E2B33C" } },
  { name: "Hulk", spec: { hair: "#2B3B2B", face: "#5DB04B", eye: "#F5F5F4", torso: "#5DB04B", emblem: "#5DB04B", glove: "#5DB04B", belt: "#7A4FA3", legs: "#7A4FA3", boots: "#5DB04B" } },
  { name: "Captain America", spec: { hair: "#2F5DA8", face: SKIN_TONE, eye: dark, torso: "#2F5DA8", emblem: "#F5F5F4", glove: "#C8302B", belt: "#C8302B", legs: "#2F5DA8", boots: "#C8302B" } },
  { name: "Thor", spec: { hair: "#F2C14E", face: SKIN_TONE, eye: dark, torso: "#5B6573", emblem: "#C9D1DB", glove: "#C9D1DB", belt: "#6B4A2B", legs: "#2B2B33", boots: "#6B4A2B", cape: "#C8302B" } },
  { name: "Black Panther", spec: { hair: "#2A2A33", face: "#2A2A33", eye: "#F5F5F4", torso: "#2A2A33", emblem: "#C9D1DB", glove: "#2A2A33", belt: "#C9D1DB", legs: "#2A2A33", boots: "#3C3C4A", ears: true } },
  { name: "Wolverine", spec: { hair: "#F2C14E", face: SKIN_TONE, eye: dark, torso: "#F2C14E", emblem: "#2F5DA8", glove: "#C9D1DB", belt: "#6B4A2B", legs: "#2F5DA8", boots: "#F2C14E", ears: true } },
  { name: "Scarlet Witch", spec: { hair: "#8A2A2A", face: SKIN_TONE, eye: dark, torso: "#C23B3B", emblem: "#F2C14E", glove: "#C23B3B", belt: "#F2C14E", legs: "#C23B3B", boots: "#5B2A2A", cape: "#C23B3B" } },
  { name: "Doctor Strange", spec: { hair: "#2B2B33", face: SKIN_TONE, eye: dark, torso: "#2F5DA8", emblem: "#4ADE80", glove: SKIN_TONE, belt: "#6B4A2B", legs: "#2F5DA8", boots: "#6B4A2B", cape: "#C8302B" } },
];

export const DC: Hero[] = [
  { name: "Batman", spec: { hair: "#1F1F26", face: SKIN_TONE, eye: "#F5F5F4", torso: "#5A5F6A", emblem: "#F2C14E", glove: "#2A2A33", belt: "#F2C14E", legs: "#5A5F6A", boots: "#1F1F26", cape: "#1F1F26", ears: true } },
  { name: "Superman", spec: { hair: "#1F1F26", face: SKIN_TONE, eye: dark, torso: "#2F5DA8", emblem: "#D12B2B", glove: "#2F5DA8", belt: "#D12B2B", legs: "#2F5DA8", boots: "#D12B2B", cape: "#D12B2B" } },
  { name: "Wonder Woman", spec: { hair: "#1F1F26", face: SKIN_TONE, eye: dark, torso: "#C8302B", emblem: "#F2C14E", glove: "#F2C14E", belt: "#F2C14E", legs: "#2F5DA8", boots: "#C8302B" } },
  { name: "The Flash", spec: { hair: "#D12B2B", face: "#D12B2B", eye: "#F5F5F4", torso: "#D12B2B", emblem: "#F2C14E", glove: "#D12B2B", belt: "#F2C14E", legs: "#D12B2B", boots: "#F2C14E", ears: true } },
  { name: "Green Lantern", spec: { hair: "#2EAD5B", face: SKIN_TONE, eye: "#F5F5F4", torso: "#2EAD5B", emblem: "#F5F5F4", glove: "#F5F5F4", belt: "#1F1F26", legs: "#1F1F26", boots: "#2EAD5B" } },
  { name: "Aquaman", spec: { hair: "#F2C14E", face: SKIN_TONE, eye: dark, torso: "#E58A1F", emblem: "#2EAD5B", glove: "#2EAD5B", belt: "#F2C14E", legs: "#2EAD5B", boots: "#E58A1F" } },
  { name: "The Joker", spec: { hair: "#3FA34D", face: "#F1F1EC", eye: dark, torso: "#6B3FA0", emblem: "#3FA34D", glove: "#6B3FA0", belt: "#3FA34D", legs: "#6B3FA0", boots: "#1F1F26" } },
  { name: "Robin", spec: { hair: "#1F1F26", face: SKIN_TONE, eye: "#F5F5F4", torso: "#D12B2B", emblem: "#F2C14E", glove: "#2EAD5B", belt: "#F2C14E", legs: "#2EAD5B", boots: "#F2C14E", cape: "#F2C14E" } },
  { name: "Cyborg", spec: { hair: "#B8BFC9", face: "#9AA3AE", eye: "#E34234", torso: "#6B7685", emblem: "#9BE7FF", glove: "#9AA3AE", belt: "#4A5362", legs: "#4A5362", boots: "#2B2B33" } },
];

export const HEROES_BY_NAME = new Map([...MARVEL, ...DC].map((h) => [h.name.toLowerCase(), h.spec]));
