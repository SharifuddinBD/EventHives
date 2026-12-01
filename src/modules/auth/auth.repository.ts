import { pool } from "../../config/db";
import { Role } from "../../middleware/auth.middleware";

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: Role;
  created_at: Date;
  updated_at: Date;
}

export type PublicUser = Omit<User, "password">;

export const findUserByEmail = async (email: string): Promise<User | null> => {
  const result = await pool.query<User>(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );
  return result.rows[0] ?? null;
};

export const createUser = async (
  name: string,
  email: string,
  hashedPassword: string,
  role: Role
): Promise<PublicUser> => {
  const result = await pool.query<PublicUser>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role]
  );
  return result.rows[0];
};