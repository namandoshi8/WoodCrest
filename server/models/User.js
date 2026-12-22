import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { toPublicUrl } from "../utils/files.js";

const userSchema = new mongoose.Schema({
  created_at: { type: Date, default: Date.now },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: { type: String, required: true, minlength: 8, select: false },
  fullName: { type: String, default: "" },
  avatar: { type: String, default: "" },
});

userSchema.methods.setPassword = async function (plain) {
  this.password = await bcrypt.hash(plain, 12);
};

userSchema.methods.checkPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

// Same shape as the Supabase auth user the UI was built against
userSchema.methods.toPublicUser = function () {
  return {
    id: String(this._id),
    email: this.email,
    role: "authenticated",
    created_at: this.created_at,
    user_metadata: {
      fullName: this.fullName,
      avatar: toPublicUrl(this.avatar),
    },
  };
};

export default mongoose.model("User", userSchema);
