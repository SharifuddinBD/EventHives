"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const AppError_1 = require("../utils/AppError");
const errorHandler = (err, req, res, next) => {
    // 1. Errors we throw on purpose
    if (err instanceof AppError_1.AppError) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
            ...(err.errors && { errors: err.errors }),
        });
        return;
    }
    // 2. Malformed JSON sent by the client
    if (typeof err === "object" &&
        err !== null &&
        err.type === "entity.parse.failed") {
        res.status(400).json({
            success: false,
            message: "Invalid JSON body",
        });
        return;
    }
    // 3. Anything unexpected: log it, but never expose details
    console.error(err);
    res.status(500).json({
        success: false,
        message: "Internal server error",
    });
};
exports.errorHandler = errorHandler;
