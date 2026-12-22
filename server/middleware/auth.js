import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { EFFECTIVE_JWT_SECRET, JWT_EXPIRES_IN } from "../config/env.js";
import { HttpError } from "../utils/http.js";

export const signToken = (userId) =>
  jwt.sign({ sub: String(userId) }, EFFECTIVE_JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });

// Requires a valid `Authorization: Bearer <token>` header
export async function protect(req, _res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return next(new HttpError(401, "Not authenticated"));

  try {
    const { sub } = jwt.verify(token, EFFECTIVE_JWT_SECRET);
    const user = await User.findById(sub);
    if (!user) return next(new HttpError(401, "User no longer exists"));
    req.user = user;
    next();
  } catch {
    next(new HttpError(401, "Invalid or expired session"));
  }
}
