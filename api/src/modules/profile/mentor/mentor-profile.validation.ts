
import { z } from "zod";

export const updateMentorProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must contain at least 2 characters"),
  email: z.string().trim().email("Invalid email address"),
  headline: z.string().trim().max(200).nullable().optional(),
  bio: z.string().trim().max(2000).nullable().optional(),
  yearsOfExperience: z.number().int().min(0).max(60),
});
