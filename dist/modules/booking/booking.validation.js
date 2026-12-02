"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bookingIdParamSchema = exports.createBookingSchema = void 0;
const zod_1 = require("zod");
exports.createBookingSchema = zod_1.z.object({
    event_id: zod_1.z
        .number({ error: "Event id must be a number" })
        .int("Must be a whole number")
        .min(1, "Must be at least 1")
        .max(2147483647, "Event id is too large"),
    tickets_booked: zod_1.z
        .number({ error: "Tickets booked must be a number" })
        .int("Must be a whole number")
        .min(1, "Must be at least 1")
        .max(2147483647, "Tickets booked is too large"),
});
exports.bookingIdParamSchema = zod_1.z.object({
    id: zod_1.z.coerce
        .number({ error: "Invalid booking id" })
        .int("Invalid booking id")
        .min(1, "Invalid booking id")
        .max(2147483647, "Invalid booking id"),
});
