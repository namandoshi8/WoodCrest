import { Router } from "express";
import { getOrCreateSettings } from "../models/Setting.js";
import { pick } from "../utils/http.js";

const router = Router();

const SETTING_FIELDS = [
  "minBookingLength",
  "maxBookingLength",
  "maxGuestsPerBooking",
  "breakfastPrice",
];

// GET /api/settings
router.get("/", async (_req, res) => {
  res.json(await getOrCreateSettings());
});

// PATCH /api/settings  body: { someSetting: newValue }
router.patch("/", async (req, res) => {
  const settings = await getOrCreateSettings();
  settings.set(pick(req.body, SETTING_FIELDS));
  await settings.save();
  res.json(settings);
});

export default router;
