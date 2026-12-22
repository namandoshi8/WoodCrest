import { Readable } from "node:stream";
import { getBucket } from "../config/db.js";
import { PUBLIC_URL } from "../config/env.js";

export const FILES_PATH = "/api/files/";

// Stores a buffer in GridFS and returns the (relative) URL to fetch it
export async function saveFile(buffer, filename, contentType) {
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2)}-${String(
    filename,
  ).replace(/[^\w.-]/g, "")}`;

  await new Promise((resolve, reject) => {
    Readable.from(buffer)
      .pipe(
        getBucket().openUploadStream(safeName, { metadata: { contentType } }),
      )
      .on("finish", resolve)
      .on("error", reject);
  });

  return FILES_PATH + safeName;
}

// Deletes a GridFS file given its stored URL (ignores external URLs)
export async function deleteFileByUrl(url) {
  const path = toStoredPath(url);
  if (!path?.startsWith(FILES_PATH)) return;
  const filename = path.slice(FILES_PATH.length);
  const files = await getBucket().find({ filename }).toArray();
  await Promise.all(files.map((f) => getBucket().delete(f._id)));
}

// Converts a stored relative path to the URL sent to clients
export const toPublicUrl = (path) =>
  path && path.startsWith(FILES_PATH) ? PUBLIC_URL + path : path;

// Converts a URL received from a client back to the stored relative path
export const toStoredPath = (url) =>
  PUBLIC_URL && url?.startsWith(PUBLIC_URL + FILES_PATH)
    ? url.slice(PUBLIC_URL.length)
    : url;
