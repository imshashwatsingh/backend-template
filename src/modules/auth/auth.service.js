import bcrypt from "bcryptjs";
import crypto from "crypto";

import ApiError from "../../common/utils/api-error.js";
import postgres from "../../common/config/db.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../../common/utils/jwt.utils.js";

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const register = async ({ name, email, password }) => {
  const existingUser = await postgres.query(
    `SELECT id FROM users WHERE email = $1`,
    [email]
  );

  if (existingUser.rows.length) {
    throw ApiError.conflict("Email already in use");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const insertResult = await postgres.query(
    `INSERT INTO users (email, full_name, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, email, full_name, role, created_at`,
    [email, name, passwordHash, "user"]
  );

  return { user: insertResult.rows[0] };
};

const login = async ({ email, password }) => {
  const userResult = await postgres.query(
    `SELECT id, email, full_name, password_hash, role FROM users WHERE email = $1`,
    [email]
  );

  if (!userResult.rows.length) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  const user = userResult.rows[0];

  const isPasswordValid = await bcrypt.compare(password, user.password_hash);

  if (!isPasswordValid) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  const accessToken = generateAccessToken({ id: user.id, role: user.role });
  const refreshToken = generateRefreshToken({ id: user.id });

  await postgres.query(`UPDATE users SET refresh_token = $1 WHERE id = $2`, [
    hashToken(refreshToken),
    user.id,
  ]);

  return {
    user: {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
    },
    accessToken,
    refreshToken,
  };
};

const refreshToken = async (token) => {
  if (!token) {
    throw ApiError.unauthorized("No refresh token provided");
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw ApiError.unauthorized("Invalid or expired refresh token");
  }

  const userResult = await postgres.query(
    `SELECT id, role, refresh_token FROM users WHERE id = $1`,
    [decoded.id]
  );

  if (!userResult.rows.length) {
    throw ApiError.unauthorized("User not found");
  }

  const user = userResult.rows[0];

  if (!user.refresh_token || user.refresh_token !== hashToken(token)) {
    throw ApiError.unauthorized("Refresh token is no longer valid");
  }

  const accessToken = generateAccessToken({ id: user.id, role: user.role });

  return { accessToken };
};

const logout = async (userId) => {
  await postgres.query(`UPDATE users SET refresh_token = NULL WHERE id = $1`, [
    userId,
  ]);
};

export { register, login, refreshToken, logout };
