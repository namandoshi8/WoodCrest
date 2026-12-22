import express from "express";
import cors from "cors";

import { CLIENT_URL } from "./config/env.js";
import { protect } from "./middleware/auth.js";
import { errorHandler, notFound } from "./utils/http.js";

import authRoutes from "./routes/auth.js";
import cabinRoutes from "./routes/cabins.js";
import bookingRoutes from "./routes/bookings.js";
import settingRoutes from "./routes/settings.js";
import fileRoutes from "./routes/files.js";
import seedRoutes from "./routes/seed.js";

const app = express();

app.use(
  cors({
    origin: CLIENT_URL.split(",").map((o) => o.trim()),
  }),
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

// Public
app.use("/api/auth", authRoutes); // login is public, the rest is protected inside
app.use("/api/files", fileRoutes);

// Protected (hotel employees only)
app.use("/api/cabins", protect, cabinRoutes);
app.use("/api/bookings", protect, bookingRoutes);
app.use("/api/settings", protect, settingRoutes);
app.use("/api/seed", protect, seedRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
