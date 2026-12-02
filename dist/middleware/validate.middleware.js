import { AppError } from "../utils/AppError";
export const validate = (schema, source = "body") => (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
        const errors = result.error.issues.map((issue) => ({
            field: issue.path.join(".") || source,
            message: issue.message,
        }));
        throw new AppError(400, "Validation Error", errors);
    }
    if (source === "body") {
        req.body = result.data;
    }
    next();
};
