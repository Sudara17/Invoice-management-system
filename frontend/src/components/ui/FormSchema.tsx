import { z } from "zod";

export const placeholderSchema = z.object({
  name: z.string().min(1, "Required"),
  description: z.string().optional(),
});

export type PlaceholderSchema = z.infer<typeof placeholderSchema>;
