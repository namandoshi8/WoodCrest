import { Router } from "express";
import { getBucket } from "../config/db.js";
import { HttpError } from "../utils/http.js";

const router = Router();

// GET /api/files/:filename  -> streams an image stored in GridFS (public)
router.get("/:filename", async (req, res) => {
  const [file] = await getBucket()
    .find({ filename: req.params.filename })
    .limit(1)
    .toArray();
  if (!file) throw new HttpError(404, "File not found");

  res.set(
    "Content-Type",
    file.metadata?.contentType || file.contentType || "image/jpeg",
  );
  res.set("Content-Length", String(file.length));
  res.set("Cache-Control", "public, max-age=31536000, immutable");

  getBucket()
    .openDownloadStream(file._id)
    .on("error", () => res.destroy())
    .pipe(res);
});

export default router;
