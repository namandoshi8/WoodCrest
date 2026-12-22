import mongoose from "mongoose";

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function assertObjectId(id, resource = "Resource") {
  if (!mongoose.isValidObjectId(id))
    throw new HttpError(404, `${resource} not found`);
}

// Copies only the allowed keys that are present in `source`
export function pick(source = {}, keys) {
  return Object.fromEntries(
    keys.filter((k) => source[k] !== undefined).map((k) => [k, source[k]]),
  );
}

export function notFound(req, _res, next) {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  let status = err.status || 500;
  let message = err.message || "Something went wrong";

  if (err instanceof mongoose.Error.ValidationError) status = 400;
  if (err instanceof mongoose.Error.CastError) {
    status = 400;
    message = `Invalid value for ${err.path}`;
  }
  if (err.code === 11000) {
    status = 409;
    message = "A record with that value already exists";
  }
  if (err.name === "MulterError") status = 400;

  if (status >= 500) console.error(err);
  res.status(status).json({ error: { message } });
}
