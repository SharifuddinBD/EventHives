import { pool } from "../../config/db";
export const findUserByEmail = async (email) => {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    return result.rows[0] ?? null;
};
export const createUser = async (name, email, hashedPassword, role) => {
    const result = await pool.query(`INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`, [name, email, hashedPassword, role]);
    return result.rows[0];
};
