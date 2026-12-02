import { z } from "zod";

export const createBookingSchema = z.object({
  event_id: z
    .number({ error: "Event id must be a number" })
    .int("Must be a whole number")
    .min(1, "Must be at least 1")
    .max(2147483647, "Event id is too large"),
  tickets_booked: z
    .number({ error: "Tickets booked must be a number" })
    .int("Must be a whole number")
    .min(1, "Must be at least 1")
    .max(2147483647, "Tickets booked is too large"),
});

export const bookingIdParamSchema = z.object({
  id: z.coerce
    .number({ error: "Invalid booking id" })
    .int("Invalid booking id")
    .min(1, "Invalid booking id")
    .max(2147483647, "Invalid booking id"),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
