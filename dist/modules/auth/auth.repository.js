"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createUser = exports.findUserByEmail = void 0;
const db_1 = require("../../config/db");
const findUserByEmail = async (email) => {
    const result = await db_1.pool.query("SELECT * FROM users WHERE email = $1", [email]);
    return result.rows[0] ?? null;
};
exports.findUserByEmail = findUserByEmail;
const createUser = async (name, email, hashedPassword, role) => {
    const result = await db_1.pool.query(`INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`, [name, email, hashedPassword, role]);
    return result.rows[0];
};
exports.createUser = createUser;
