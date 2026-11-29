import type { MinifigCondition, MinifigStatus } from "./types";

/**
 * Demo collection. Used by the seed script (npm run seed) and by the live
 * demo on the landing page. All names are invented.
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
    name: "Space Patrol",
    total: 12,
    year: 2019,
    figures: [
      ["Comet Pilot", "owned", "sealed", 5.99],
      ["Moon Cartographer", "owned", "loose", 4.5],
      ["Airlock Technician", "owned", "complete", 6.25],
      ["Nebula Botanist", "owned", "sealed", 5.99],
      ["Rover Mechanic", "owned", "loose", 3.99],
      ["Orbit Medic", "owned", "complete", 7.0],
      ["Station Cook", "owned", "loose", 4.25],
      ["Asteroid Miner", "owned", "sealed", 5.99, "Bought as a pair, one for trade"],
      ["Signal Officer", "owned", "complete", 6.5],
      ["Captain Vega", "wishlist", "sealed", null, "The chase figure of the set"],
      ["Cargo Droid Handler", "wishlist", "loose", null],
      ["Asteroid Miner", "duplicate", "sealed", 5.99],
    ],
  },
  {
    name: "Deep Sea Crew",
    total: 12,
    year: 2021,
    figures: [
      ["Reef Diver", "owned", "sealed", 5.49],
      ["Submarine Captain", "owned", "complete", 8.99],
      ["Marine Biologist", "owned", "loose", 4.0],
      ["Lighthouse Keeper", "owned", "loose", 3.75],
      ["Pearl Merchant", "owned", "sealed", 5.49],
      ["Sonar Operator", "owned", "complete", 6.0],
      ["Wreck Salvager", "owned", "loose", 4.8],
      ["Kraken Whisperer", "wishlist", "sealed", null, "Rare, watch the secondary market"],
      ["Harbour Master", "wishlist", "loose", null],
      ["Coral Gardener", "wishlist", "sealed", null],
    ],
  },
  {
    name: "Guild of Knights",
    total: 8,
    year: 2017,
    figures: [
      ["Shield Captain", "owned", "complete", 9.5],
      ["Court Archer", "owned", "loose", 4.0],
      ["Royal Blacksmith", "owned", "complete", 7.25],
      ["Castle Jester", "owned", "loose", 3.5],
      ["Squire of the Gate", "owned", "sealed", 6.0],
      ["Dragon Warden", "owned", "sealed", 89.0, "Retired, the most valuable figure I own"],
      ["Moat Guard", "owned", "loose", 3.25],
      ["Tower Scribe", "owned", "complete", 5.75],
      ["Court Archer", "duplicate", "loose", 4.0],
      ["Moat Guard", "duplicate", "loose", 3.25],
    ],
  },
  {
    name: "Night Market",
    total: 10,
    year: 2023,
    figures: [
      ["Lantern Seller", "owned", "sealed", 5.99],
      ["Noodle Chef", "owned", "sealed", 5.99],
      ["Fortune Teller", "owned", "loose", 4.5],
      ["Street Drummer", "owned", "complete", 6.75],
      ["Kite Maker", "wishlist", "sealed", null],
      ["Tea Master", "wishlist", "sealed", null],
    ],
  },
];
