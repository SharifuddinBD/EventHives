"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const AppError_1 = require("../utils/AppError");
const validate = (schema, source = "body") => (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
        const errors = result.error.issues.map((issue) => ({
            field: issue.path.join(".") || source,
            message: issue.message,
        }));
        throw new AppError_1.AppError(400, "Validation Error", errors);
    }
    if (source === "body") {
        req.body = result.data;
    }
    next();
};
exports.validate = validate;
