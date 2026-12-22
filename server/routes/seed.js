import { Router } from "express";
import { seedAll, seedBookings } from "../seed/seedData.js";
import { HttpError } from "../utils/http.js";

const router = Router();

// POST /api/seed  body: { scope: "all" | "bookings" }
// Used by the "Sample data" box in the sidebar. Disable with ALLOW_SEED=false.
router.post("/", async (req, res) => {
  if (process.env.ALLOW_SEED === "false")
    throw new HttpError(403, "Seeding sample data is disabled on this server");

  if (req.body?.scope === "bookings") await seedBookings();
  else await seedAll();

  res.json({ ok: true });
});

export default router;
