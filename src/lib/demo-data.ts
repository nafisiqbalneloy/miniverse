import type { MinifigCondition, MinifigStatus } from "./types";

/**
 * Demo collection. Used by the seed script (npm run seed) and by the live
 * demo on the landing page. Character names are used only to describe the
 * figures, the way a collector would list them.
 */

type Row = [
  name: string,
  status: MinifigStatus,
  condition: MinifigCondition,
  price: number | null,
  notes?: string,
];

export interface DemoSeries {
  name: string;
  total: number;
  year: number;
  figures: Row[];
}

export const DEMO_SERIES: DemoSeries[] = [
  {
    name: "Marvel Heroes",
    total: 12,
    year: 2022,
    figures: [
      ["Spider-Man", "owned", "sealed", 5.99],
      ["Iron Man", "owned", "complete", 7.5],
      ["Hulk", "owned", "loose", 4.5],
      ["Captain America", "owned", "sealed", 6.25],
      ["Thor", "owned", "complete", 6.99],
      ["Black Panther", "owned", "sealed", 24.99, "Bought at a convention, my favourite"],
      ["Wolverine", "owned", "loose", 4.25],
      ["Scarlet Witch", "owned", "complete", 8.0],
      ["Doctor Strange", "owned", "loose", 5.5],
      ["Loki", "wishlist", "sealed", null, "Watching the secondary market"],
      ["Captain Marvel", "wishlist", "sealed", null],
      ["Ant-Man", "wishlist", "loose", null],
      ["Spider-Man", "duplicate", "sealed", 5.99],
    ],
  },
  {
    name: "DC Heroes",
    total: 12,
    year: 2021,
    figures: [
      ["Batman", "owned", "complete", 9.5],
      ["Superman", "owned", "sealed", 6.99],
      ["Wonder Woman", "owned", "sealed", 6.99],
      ["The Flash", "owned", "loose", 4.0],
      ["Green Lantern", "owned", "loose", 3.75],
      ["Aquaman", "owned", "complete", 7.25],
      ["The Joker", "owned", "sealed", 12.0],
      ["Robin", "owned", "loose", 3.5],
      ["Cyborg", "owned", "loose", 3.99],
      ["Nightwing", "wishlist", "sealed", null],
      ["Harley Quinn", "wishlist", "sealed", null, "The chase figure of the set"],
      ["Green Arrow", "wishlist", "loose", null],
      ["Batman", "duplicate", "loose", 9.5],
    ],
  },
];
