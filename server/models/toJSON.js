import mongoose from "mongoose";
import { toPublicUrl } from "../utils/files.js";

// Shared JSON transform so documents keep the same shape the frontend
// used with Supabase: `id` instead of `_id`, no `__v`.
export const toJSONOptions = {
  virtuals: false,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = String(ret._id);
    delete ret._id;
    return ret;
  },
};

// Same transform for plain objects returned by `.lean()` queries
export function leanToJSON(obj) {
  if (!obj) return obj;
  // eslint-disable-next-line no-unused-vars
  const { _id, __v, ...rest } = obj;
  const out = { id: String(_id), ...rest };
  if (typeof out.image === "string") out.image = toPublicUrl(out.image);
  return out;
}

const isPopulated = (v) =>
  v !== null &&
  typeof v === "object" &&
  !(v instanceof mongoose.Types.ObjectId);

// Serializes a lean booking in the shape the UI expects (Supabase-style joins):
// `cabins` / `guests` hold the related documents when populated, while
// `cabinId` / `guestId` are always plain id strings.
export function serializeBooking(booking) {
  const { cabinId, guestId, ...rest } = booking;
  const out = leanToJSON(rest);

  for (const [key, value, joinKey] of [
    ["cabinId", cabinId, "cabins"],
    ["guestId", guestId, "guests"],
  ]) {
    if (value === undefined) continue;
    if (isPopulated(value)) {
      out[joinKey] = leanToJSON(value);
      out[key] = String(value._id);
    } else out[key] = value ? String(value) : null;
  }

  return out;
}
