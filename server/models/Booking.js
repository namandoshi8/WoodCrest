import mongoose from "mongoose";
import { toJSONOptions } from "./toJSON.js";
export { serializeBooking } from "./toJSON.js";

export const BOOKING_STATUSES = ["unconfirmed", "checked-in", "checked-out"];

const bookingSchema = new mongoose.Schema({
  // Original numeric id from Supabase (set by server/migrations/importSupabase.js)
  legacyId: { type: Number, index: true, sparse: true },
  created_at: { type: Date, default: Date.now, index: true },
  startDate: { type: Date, required: true, index: true },
  endDate: { type: Date, required: true },
  numNights: { type: Number, required: true },
  numGuests: { type: Number, required: true, min: 1 },
  cabinPrice: { type: Number, default: 0 },
  extrasPrice: { type: Number, default: 0 },
  totalPrice: { type: Number, default: 0 },
  status: { type: String, enum: BOOKING_STATUSES, default: "unconfirmed" },
  hasBreakfast: { type: Boolean, default: false },
  isPaid: { type: Boolean, default: false },
  observations: { type: String, default: "" },
  cabinId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Cabin",
    required: true,
  },
  guestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Guest",
    required: true,
  },
});

bookingSchema.set("toJSON", toJSONOptions);

export default mongoose.model("Booking", bookingSchema);
