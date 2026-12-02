import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../../config/env";
import { AppError } from "../../utils/AppError";
import { createUser, findUserByEmail, PublicUser } from "./auth.repository";
import { LoginInput, SignupInput } from "./auth.validation";

const SALT_ROUNDS = 10;

export const signup = async (input: SignupInput): Promise<PublicUser> => {
  const existing = await findUserByEmail(input.email);
  if (existing) {
    throw new AppError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(input.password, SALT_ROUNDS);
  const role = input.role ?? "attendee";

  try {
    return await createUser(input.name, input.email, hashedPassword, role);
  } catch (err) {
    // Two signups with the same email at the same moment: the database UNIQUE rule catches it
    if ((err as { code?: string }).code === "23505") {
      throw new AppError(409, "Email already registered");
    }
    throw err;
  }
};

export const login = async (input: LoginInput) => {
  const user = await findUserByEmail(input.email);

  const passwordMatches = user
    ? await bcrypt.compare(input.password, user.password)
    : false;

  if (!user || !passwordMatches) {
    throw new AppError(401, "Invalid email or password");
  }

  // JWT Generation – jwt.sign()
  const token = jwt.sign({ id: user.id, role: user.role /*JWT PAYLOAD */ }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"],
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
