import mongoose from "mongoose";
import { toJSONOptions } from "./toJSON.js";
import { toPublicUrl } from "../utils/files.js";

const cabinSchema = new mongoose.Schema({
  // Original numeric id from Supabase (set by server/migrations/importSupabase.js)
  legacyId: { type: Number, index: true, sparse: true },
  created_at: { type: Date, default: Date.now },
  name: { type: String, required: true, trim: true },
  maxCapacity: { type: Number, required: true, min: 1 },
  regularPrice: { type: Number, required: true, min: 0 },
  discount: { type: Number, default: 0, min: 0 },
  description: { type: String, default: "" },
  image: { type: String, default: "" },
});

cabinSchema.set("toJSON", {
  ...toJSONOptions,
  transform(doc, ret) {
    toJSONOptions.transform(doc, ret);
    ret.image = toPublicUrl(ret.image);
    return ret;
  },
});

export default mongoose.model("Cabin", cabinSchema);
