import mongoose from "mongoose";
import { toJSONOptions } from "./toJSON.js";

export const DEFAULT_SETTINGS = {
  minBookingLength: 3,
  maxBookingLength: 30,
  maxGuestsPerBooking: 10,
  breakfastPrice: 15,
};

// There is only ONE settings document for the whole hotel
const settingSchema = new mongoose.Schema({
  created_at: { type: Date, default: Date.now },
  minBookingLength: { type: Number, min: 1 },
  maxBookingLength: { type: Number, min: 1 },
  maxGuestsPerBooking: { type: Number, min: 1 },
  breakfastPrice: { type: Number, min: 0 },
});

settingSchema.set("toJSON", toJSONOptions);

const Setting = mongoose.model("Setting", settingSchema);

export async function getOrCreateSettings() {
  return (
    (await Setting.findOne()) ?? (await Setting.create({ ...DEFAULT_SETTINGS }))
  );
}

export default Setting;
