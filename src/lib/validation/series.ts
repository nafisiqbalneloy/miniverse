import { z } from "zod";

export const seriesSchema = z.object({
  name: z.string().trim().min(1, "Give the series a name").max(80, "Use 80 characters or fewer"),
  total_count: z
    .number({ error: "Enter how many figures the series has" })
    .int("Use a whole number")
    .min(1, "A series has at least 1 figure")
    .max(500, "500 figures at most"),
  year: z
    .number({ error: "Year must be a number" })
    .int("Use a whole number")
    .min(1900, "Year must be 1900 or later")
    .max(2100, "Year must be 2100 or earlier")
    .nullable(),
});

export type SeriesValues = z.infer<typeof seriesSchema>;
