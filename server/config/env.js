import "dotenv/config";

export const PORT = Number(process.env.PORT) || 5050;
export const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/woodcrest";
export const JWT_SECRET = process.env.JWT_SECRET || "";
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
// Comma-separated list of origins allowed to call the API (e.g. the Vercel URL)
export const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";
// Optional absolute base URL of this API, used to build absolute image URLs
// when the frontend and the API are deployed on different domains.
export const PUBLIC_URL = (process.env.PUBLIC_URL || "").replace(/\/$/, "");
export const IS_PROD = process.env.NODE_ENV === "production";

// Accounts whose password cannot be changed through the API (shared demo
// logins). Comma-separated emails; defaults to the seeded demo user. Set it
// to an empty value to lock no accounts.
export const PASSWORD_LOCKED_EMAILS = (
  process.env.PASSWORD_LOCKED_EMAILS ??
  process.env.SEED_USER_EMAIL ??
  "test@namandoshi.in"
)
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

export function isPasswordLocked(email) {
  return PASSWORD_LOCKED_EMAILS.includes(String(email).toLowerCase());
}

if (!JWT_SECRET) {
  if (IS_PROD) throw new Error("JWT_SECRET must be set in production");
  console.warn(
    "⚠️  JWT_SECRET is not set, using an insecure development secret",
  );
}

export const EFFECTIVE_JWT_SECRET = JWT_SECRET || "woodcrest-dev-secret";
