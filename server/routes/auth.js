import { Router } from "express";
import User from "../models/User.js";
import { protect, signToken } from "../middleware/auth.js";
import { uploadImage } from "../middleware/upload.js";
import { HttpError } from "../utils/http.js";
import { deleteFileByUrl, saveFile } from "../utils/files.js";
import { isPasswordLocked } from "../config/env.js";

const router = Router();

function validatePassword(password) {
  if (!password || String(password).length < 8)
    throw new HttpError(400, "Password needs a minimum of 8 characters");
}

// POST /api/auth/login  -> { user, session: { access_token } }
router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password)
    throw new HttpError(400, "Please provide email and password");

  const user = await User.findOne({
    email: String(email).toLowerCase(),
  }).select("+password");
  if (!user || !(await user.checkPassword(String(password))))
    throw new HttpError(401, "Invalid login credentials");

  res.json({
    user: user.toPublicUser(),
    session: { access_token: signToken(user._id) },
  });
});

// Everything below requires a logged-in hotel employee
router.use(protect);

// POST /api/auth/signup -> creates a new employee account (does NOT log in as them)
router.post("/signup", async (req, res) => {
  const { fullName, email, password } = req.body ?? {};
  if (!email) throw new HttpError(400, "Email is required");
  validatePassword(password);

  const user = new User({ email, fullName: fullName ?? "", avatar: "" });
  await user.setPassword(String(password));
  await user.save();

  res.status(201).json({ user: user.toPublicUser() });
});

// GET /api/auth/me
router.get("/me", (req, res) => {
  res.json({ user: req.user.toPublicUser() });
});

// PATCH /api/auth/me  (multipart: fullName?, password?, avatar? file)
router.patch("/me", uploadImage.single("avatar"), async (req, res) => {
  const user = req.user;
  const { fullName, password } = req.body ?? {};

  // Refuse before changing anything, so a locked request has no side effects
  if (password && isPasswordLocked(user.email))
    throw new HttpError(
      403,
      "Password changes are disabled for the demo account",
    );

  if (password) {
    validatePassword(password);
    await user.setPassword(String(password));
  }
  if (fullName !== undefined) user.fullName = String(fullName);

  if (req.file) {
    const oldAvatar = user.avatar;
    user.avatar = await saveFile(
      req.file.buffer,
      `avatar-${user._id}-${req.file.originalname}`,
      req.file.mimetype,
    );
    await deleteFileByUrl(oldAvatar).catch(() => {});
  }

  await user.save();
  res.json({ user: user.toPublicUser() });
});

export default router;
