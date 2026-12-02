"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginSchema = exports.signupSchema = void 0;
const zod_1 = require("zod");
exports.signupSchema = zod_1.z.object({
    name: zod_1.z
        .string({ error: "Name is required" })
        .trim()
        .min(1, "Name is required"),
    email: zod_1.z.email({ error: "Invalid email address" }),
    password: zod_1.z
        .string({ error: "Password is required" })
        .min(1, "Password is required"),
    role: zod_1.z
        .enum(["attendee", "organizer"], {
        error: "Role must be attendee or organizer",
    })
        .optional(),
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.email({ error: "Invalid email address" }),
    password: zod_1.z
        .string({ error: "Password is required" })
        .min(1, "Password is required"),
});
