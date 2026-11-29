import { z } from "zod";
import { CONDITIONS, STATUSES } from "@/lib/types";

/** Empty or non-numeric number inputs arrive as null (see setValueAs in the form). */
const optionalInt = (label: string, min: number, max: number) =>
  z
    .number({ error: `${label} must be a number` })
    .int(`${label} must be a whole number`)
    .min(min, `${label} must be ${min} or more`)
    .max(max, `${label} must be ${max} or less`)
    .nullable();

export const minifigSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Give the figure a name")
    .max(120, "Use 120 characters or fewer"),
  theme: z.string().trim().max(80, "Use 80 characters or fewer"),
  /** "" means "no series" */
  series_id: z.union([z.uuid(), z.literal("")]),
  year: optionalInt("Year", 1900, 2100),
  status: z.enum(STATUSES),
  condition: z.enum(CONDITIONS),
  price_paid: z
    .number({ error: "Price must be a number" })
    .min(0, "Price can't be negative")
    .max(99999999.99, "That price is too large")
    .nullable(),
  notes: z.string().trim().max(2000, "Use 2000 characters or fewer"),
  rating: z.number().int().min(1).max(5).nullable(),
  review: z.string().trim().max(500, "Use 500 characters or fewer"),
  photo_path: z.string().max(300).nullable(),
});

export type MinifigValues = z.infer<typeof minifigSchema>;

export const EMPTY_MINIFIG: MinifigValues = {
  name: "",
  theme: "",
  series_id: "",
  year: null,
  status: "owned",
  condition: "loose",
  price_paid: null,
  notes: "",
  rating: null,
  review: "",
  photo_path: null,
};

/** Turns validated form values into a database row (empty text becomes null). */
export function toRow(values: MinifigValues) {
  return {
    name: values.name,
    theme: values.theme || null,
    series_id: values.series_id || null,
    year: values.year,
    status: values.status,
    condition: values.condition,
    price_paid: values.price_paid === null ? null : Math.round(values.price_paid * 100) / 100,
    notes: values.notes || null,
    rating: values.rating,
    review: values.review || null,
    photo_path: values.photo_path,
  };
}

export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
