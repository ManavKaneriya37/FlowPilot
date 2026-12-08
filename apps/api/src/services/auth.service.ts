import pool from "../config/db";
import { generateToken } from "../utils/jwt.utils";
import { comparePassword, hashPassword } from "../utils/password.util";

export const registerUser = async (
  name: string,
  email: string,
  password: string,
) => {
  const hashedPassword = await hashPassword(password);

  const result = await pool.query(
    `
        INSERT INTO users (name, email, password_hash) \
        VALUES ($1, $2, $3) 
        RETURNING id, name, email, created_at
    `,
    [name, email, hashedPassword],
  );

  return result.rows[0];
};

export const loginUser = async (email: string, password: string) => {
  const result = await pool.query(
    `
        SELECT id, name, email, password_hash
        FROM users
        WHERE email = $1  
    `,
    [email],
  );

  const user = result.rows[0];

  if (!user) {
    return null;
  }

  const isPasswordValid = await comparePassword(password, user.password_hash);

  if (!isPasswordValid) {
    return null;
  }

  const token = generateToken(user.id);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
    token,
  };
};

export const getUserById = async (userId: number) => {
  const result = await pool.query(
    `
    SELECT id, name, email
    FROM users
    WHERE id = $1
  `,
    [userId],
  );

  return result.rows[0] ?? null;
};
