// Vercel serverless entry point: runs the Express API (server/app.js) for every
// request to /api/* (see vercel.json). Locally, use `npm run server` instead.
import app from "../server/app.js";
import { connectDB } from "../server/config/db.js";

// Reuse one MongoDB connection while the function instance stays warm
let connection;

export default async function handler(req, res) {
  try {
    connection ??= connectDB();
    await connection;
  } catch (err) {
    connection = undefined; // try again on the next request
    console.error("MongoDB connection failed:", err);
    return res.status(500).json({ message: "Database unavailable" });
  }
  return app(req, res);
}
