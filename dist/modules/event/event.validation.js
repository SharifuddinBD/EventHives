"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchQuerySchema = exports.eventIdParamSchema = exports.updateEventSchema = exports.createEventSchema = void 0;
const zod_1 = require("zod");
const eventFields = zod_1.z.object({
    title: zod_1.z
        .string({ error: "Title is required" })
        .trim()
        .min(1, "Title is required")
        .max(255, "Title is too long"),
    description: zod_1.z
        .string({ error: "Description is required" })
        .trim()
        .min(1, "Description is required"),
    category: zod_1.z
        .string({ error: "Category is required" })
        .trim()
        .min(1, "Category is required")
        .max(100, "Category is too long"),
    date: zod_1.z
        .string({ error: "Date must be a valid date string" })
        .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date")
        .transform((value) => new Date(value).toISOString()),
    location: zod_1.z
        .string({ error: "Location is required" })
        .trim()
        .min(1, "Location is required")
        .max(255, "Location is too long"),
    total_seats: zod_1.z
        .number({ error: "Total seats must be a number" })
        .int("Must be a whole number")
        .min(1, "Must be at least 1")
        .max(2147483647, "Total seats is too large"),
    price: zod_1.z
        .number({ error: "Price must be a number" })
        .min(0, "Must be 0 or greater")
        .max(99999999.99, "Price is too large"),
});
exports.createEventSchema = eventFields;
exports.updateEventSchema = eventFields
    .partial()
    .refine((data) => Object.keys(data).length > 0, "At least one field must be provided");
exports.eventIdParamSchema = zod_1.z.object({
    id: zod_1.z.coerce
        .number({ error: "Invalid event id" })
        .int("Invalid event id")
        .min(1, "Invalid event id")
        .max(2147483647, "Invalid event id"),
});
exports.searchQuerySchema = zod_1.z.object({
    search: zod_1.z.string().trim().optional(),
});
