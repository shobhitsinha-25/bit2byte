
import { z } from "zod";

export const BookingIntentSchema = z.object({
  intent: z.enum([
    "FIND_MENTOR",
    "FIND_AVAILABILITY",
    "CREATE_BOOKING",
    "GENERAL_QUERY",
    "UNKNOWN",
  ]),

  topic: z.string().nullable(),

  purpose: z.string().nullable(),

  budget: z.number().positive().nullable(),

  preferredDate: z.string().nullable(),

  preferredTime: z.string().nullable(),

  timezone: z.string().nullable(),

  requiresMoreInformation: z.boolean(),

  missingInformation: z.array(z.string()),
});

export type BookingIntent = z.infer<
  typeof BookingIntentSchema
>;
