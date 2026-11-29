export const STATUSES = ["owned", "wishlist", "duplicate"] as const;
export const CONDITIONS = ["sealed", "loose", "complete"] as const;

export type MinifigStatus = (typeof STATUSES)[number];
export type MinifigCondition = (typeof CONDITIONS)[number];

export const STATUS_LABELS: Record<MinifigStatus, string> = {
  owned: "Owned",
  wishlist: "Wishlist",
  duplicate: "Duplicate for trade",
};

export const CONDITION_LABELS: Record<MinifigCondition, string> = {
  sealed: "Sealed",
  loose: "Loose",
  complete: "Complete",
};

/** A row of public.minifigs */
export interface Minifig {
  id: string;
  user_id: string;
  series_id: string | null;
  name: string;
  theme: string | null;
  year: number | null;
  status: MinifigStatus;
  condition: MinifigCondition;
  price_paid: number | null;
  notes: string | null;
  /** 1 to 5, shown on your public profile */
  rating: number | null;
  /** short public review (notes stay private) */
  review: string | null;
  photo_path: string | null;
  created_at: string;
  updated_at: string;
}

/** A row of public.series */
export interface Series {
  id: string;
  user_id: string;
  name: string;
  total_count: number;
  year: number | null;
  is_public: boolean;
  created_at: string;
}

/** A row of public.profiles */
export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  bio: string | null;
  is_public: boolean;
  created_at: string;
}
