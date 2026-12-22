import { Router } from "express";
import Cabin from "../models/Cabin.js";
import Booking from "../models/Booking.js";
import { uploadImage } from "../middleware/upload.js";
import { assertObjectId, HttpError, pick } from "../utils/http.js";
import { deleteFileByUrl, saveFile, toStoredPath } from "../utils/files.js";

const router = Router();

const CABIN_FIELDS = [
  "name",
  "maxCapacity",
  "regularPrice",
  "discount",
  "description",
];

// Resolves the cabin image: either a newly uploaded file (stored in GridFS)
// or an existing image URL sent back as a string.
async function resolveImage(req) {
  if (req.file)
    return saveFile(req.file.buffer, req.file.originalname, req.file.mimetype);
  if (typeof req.body?.image === "string" && req.body.image)
    return toStoredPath(req.body.image);
  return undefined;
}

// GET /api/cabins
router.get("/", async (_req, res) => {
  const cabins = await Cabin.find().sort({ created_at: 1 });
  res.json(cabins);
});

// POST /api/cabins  (multipart/form-data with optional `image` file)
router.post("/", uploadImage.single("image"), async (req, res) => {
  const image = await resolveImage(req);
  if (!image) throw new HttpError(400, "Cabin image is required");

  try {
    const cabin = await Cabin.create({
      ...pick(req.body, CABIN_FIELDS),
      image,
    });
    res.status(201).json(cabin);
  } catch (err) {
    // Don't leave an orphan image behind if the cabin could not be created
    if (req.file) await deleteFileByUrl(image).catch(() => {});
    throw err;
  }
});

// PATCH /api/cabins/:id
router.patch("/:id", uploadImage.single("image"), async (req, res) => {
  assertObjectId(req.params.id, "Cabin");
  const cabin = await Cabin.findById(req.params.id);
  if (!cabin) throw new HttpError(404, "Cabin not found");

  const image = await resolveImage(req);
  const oldImage = cabin.image;

  cabin.set(pick(req.body, CABIN_FIELDS));
  if (image) cabin.image = image;
  await cabin.save();

  if (req.file && oldImage !== cabin.image) {
    // Only delete the old file if no other cabin (e.g. a duplicate) uses it
    const stillUsed = await Cabin.exists({ image: oldImage });
    if (!stillUsed) await deleteFileByUrl(oldImage).catch(() => {});
  }

  res.json(cabin);
});

// DELETE /api/cabins/:id
router.delete("/:id", async (req, res) => {
  assertObjectId(req.params.id, "Cabin");

  if (await Booking.exists({ cabinId: req.params.id }))
    throw new HttpError(
      409,
      "This cabin has bookings and cannot be deleted. Delete its bookings first.",
    );

  const cabin = await Cabin.findByIdAndDelete(req.params.id);
  if (!cabin) throw new HttpError(404, "Cabin not found");

  const stillUsed = await Cabin.exists({ image: cabin.image });
  if (!stillUsed) await deleteFileByUrl(cabin.image).catch(() => {});

  res.status(204).end();
});

export default router;
