import { z } from "zod";

const eventFields = z.object({
  title: z
    .string({ error: "Title is required" })
    .trim()
    .min(1, "Title is required")
    .max(255, "Title is too long"),
  description: z
    .string({ error: "Description is required" })
    .trim()
    .min(1, "Description is required"),
  category: z
    .string({ error: "Category is required" })
    .trim()
    .min(1, "Category is required")
    .max(100, "Category is too long"),
  date: z
    .string({ error: "Date must be a valid date string" })
    .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date")
    .transform((value) => new Date(value).toISOString()),
  location: z
    .string({ error: "Location is required" })
    .trim()
    .min(1, "Location is required")
    .max(255, "Location is too long"),
  total_seats: z
    .number({ error: "Total seats must be a number" })
    .int("Must be a whole number")
    .min(1, "Must be at least 1")
    .max(2147483647, "Total seats is too large"),
  price: z
    .number({ error: "Price must be a number" })
    .min(0, "Must be 0 or greater")
    .max(99999999.99, "Price is too large"),
});

export const createEventSchema = eventFields;

export const updateEventSchema = eventFields
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided"
  );

export const eventIdParamSchema = z.object({
  id: z.coerce
    .number({ error: "Invalid event id" })
    .int("Invalid event id")
    .min(1, "Invalid event id")
    .max(2147483647, "Invalid event id"),
});

export const searchQuerySchema = z.object({
  search: z.string().trim().optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
