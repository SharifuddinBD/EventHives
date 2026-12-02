"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = exports.signup = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../../config/env");
const AppError_1 = require("../../utils/AppError");
const auth_repository_1 = require("./auth.repository");
const SALT_ROUNDS = 10;
const signup = async (input) => {
    const existing = await (0, auth_repository_1.findUserByEmail)(input.email);
    if (existing) {
        throw new AppError_1.AppError(409, "Email already registered");
    }
    const hashedPassword = await bcrypt_1.default.hash(input.password, SALT_ROUNDS);
    const role = input.role ?? "attendee";
    try {
        return await (0, auth_repository_1.createUser)(input.name, input.email, hashedPassword, role);
    }
    catch (err) {
        // Two signups with the same email at the same moment: the database UNIQUE rule catches it
        if (err.code === "23505") {
            throw new AppError_1.AppError(409, "Email already registered");
        }
        throw err;
    }
};
exports.signup = signup;
const login = async (input) => {
    const user = await (0, auth_repository_1.findUserByEmail)(input.email);
    const passwordMatches = user
        ? await bcrypt_1.default.compare(input.password, user.password)
        : false;
    if (!user || !passwordMatches) {
        throw new AppError_1.AppError(401, "Invalid email or password");
    }
    const token = jsonwebtoken_1.default.sign({ id: user.id, role: user.role }, env_1.env.jwtSecret, {
        expiresIn: env_1.env.jwtExpiresIn,
    });
    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    };
};
exports.login = login;
