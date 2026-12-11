
import { z } from "zod";

export const updateStudentProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must contain at least 2 characters"),
  email: z.string().trim().email("Invalid email address"),
  educationLevel: z.string().trim().max(100).nullable().optional(),
  institution: z.string().trim().max(200).nullable().optional(),
  bio: z.string().trim().max(1000).nullable().optional(),
  learningGoal: z.string().trim().max(1000).nullable().optional(),
});
