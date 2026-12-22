import multer from "multer";
import { HttpError } from "../utils/http.js";

// Files are kept in memory and then streamed into MongoDB GridFS
export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter(_req, file, cb) {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new HttpError(400, "Only image files are allowed"));
  },
});
