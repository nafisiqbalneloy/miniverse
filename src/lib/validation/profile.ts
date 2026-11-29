import { z } from "zod";

export const profileSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_-]{3,30}$/, "3 to 30 characters: lowercase letters, numbers, - or _"),
  display_name: z.string().trim().max(60, "Use 60 characters or fewer"),
  bio: z.string().trim().max(280, "Use 280 characters or fewer"),
  is_public: z.boolean(),
});

export type ProfileValues = z.infer<typeof profileSchema>;
