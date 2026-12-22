import mongoose from "mongoose";
import { toJSONOptions } from "./toJSON.js";

const guestSchema = new mongoose.Schema({
  // Original numeric id from Supabase (set by server/migrations/importSupabase.js)
  legacyId: { type: Number, index: true, sparse: true },
  created_at: { type: Date, default: Date.now },
  fullName: { type: String, required: true, trim: true },
  email: { type: String, trim: true, lowercase: true },
  nationalID: String,
  nationality: String,
  countryFlag: String,
});

guestSchema.set("toJSON", toJSONOptions);

export default mongoose.model("Guest", guestSchema);
