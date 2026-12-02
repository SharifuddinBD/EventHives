"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorize = exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const AppError_1 = require("../utils/AppError");
const authenticate = (req, res, next) => {
    const header = req.headers.authorization;
    if (!header) {
        throw new AppError_1.AppError(401, "Authentication token is missing");
    }
    // Accept both "Bearer <token>" and "<token>"
    const token = header.startsWith("Bearer ")
        ? header.slice(7).trim()
        : header.trim();
    if (!token) {
        throw new AppError_1.AppError(401, "Authentication token is missing");
    }
    let decoded;
    try {
        decoded = jsonwebtoken_1.default.verify(token, env_1.env.jwtSecret);
    }
    catch {
        throw new AppError_1.AppError(401, "Invalid or expired token");
    }
    if (typeof decoded === "string" ||
        typeof decoded.id !== "number" ||
        (decoded.role !== "attendee" && decoded.role !== "organizer")) {
        throw new AppError_1.AppError(401, "Invalid or expired token");
    }
    req.user = { id: decoded.id, role: decoded.role };
    next();
};
exports.authenticate = authenticate;
const authorize = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        throw new AppError_1.AppError(403, "Forbidden: insufficient permissions");
    }
    next();
};
exports.authorize = authorize;
