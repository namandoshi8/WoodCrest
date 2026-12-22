// Imports the data exported from the old Supabase project into MongoDB.
//
//   npm run import:supabase                 # import into an EMPTY database
//   npm run import:supabase -- --replace    # wipe cabins/guests/bookings first
//   npm run import:supabase -- --skip-users
//   npm run import:supabase -- --overwrite-users
//
// Data files (created from db_cluster-13-05-2025@18-18-59.backup):
//   data/supabase-data.json   settings, cabins, guests, bookings
//   data/supabase-users.json  login accounts with their bcrypt password hashes
//                              (gitignored, optional)
//
// What it does:
//   settings -> the single `settings` document (updated in place)
//   cabins   -> `cabins`; images are taken from src/data/cabins and stored in
//               GridFS, so they keep working without Supabase Storage
//   guests   -> `guests`
//   bookings -> `bookings`; Supabase cabinId/guestId numbers are mapped to the
//               new ObjectIds. Every record keeps its old id in `legacyId`.
//   users    -> `users`, matched by email. Supabase stored bcrypt hashes, so
//               everyone keeps their old password. The avatar is copied into
//               GridFS if the Supabase URL still responds.
import { readFile, access } from "node:fs/promises";
import mongoose from "mongoose";

import { connectDB } from "../config/db.js";
import Cabin from "../models/Cabin.js";
import Guest from "../models/Guest.js";
import Booking from "../models/Booking.js";
import User from "../models/User.js";
import { getOrCreateSettings } from "../models/Setting.js";
import { ensureCabinImage } from "../seed/seedData.js";
import { deleteFileByUrl, saveFile } from "../utils/files.js";

const args = new Set(process.argv.slice(2));
const REPLACE = args.has("--replace");
const SKIP_USERS = args.has("--skip-users");
const OVERWRITE_USERS = args.has("--overwrite-users");

const DATA_FILE = new URL("./data/supabase-data.json", import.meta.url);
const USERS_FILE = new URL("./data/supabase-users.json", import.meta.url);

const readJSON = async (url) => JSON.parse(await readFile(url, "utf8"));
const exists = (url) =>
  access(url).then(
    () => true,
    () => false,
  );

// Copies a file from the old Supabase Storage into GridFS. Returns "" on failure.
async function copyRemoteImage(url, name) {
  if (!url) return "";
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const type = res.headers.get("content-type") || "image/jpeg";
    return await saveFile(Buffer.from(await res.arrayBuffer()), name, type);
  } catch (err) {
    console.warn(`   ⚠️  could not copy ${url} (${err.message}), skipping`);
    return "";
  }
}

async function importSettings({ settings }) {
  const doc = await getOrCreateSettings();
  // eslint-disable-next-line no-unused-vars
  const { created_at, ...values } = settings;
  doc.set(values);
  await doc.save();
  console.log("⚙️  settings:", values);
}

async function importCabins({ cabins }) {
  const docs = await Promise.all(
    // eslint-disable-next-line no-unused-vars
    cabins.map(async ({ supabaseImageUrl, image, ...cabin }) => ({
      ...cabin,
      // Same pictures as Supabase Storage, from src/data/cabins/
      image: await ensureCabinImage(image),
    })),
  );
  const inserted = await Cabin.insertMany(docs);
  console.log(`🏠 cabins: ${inserted.length}`);
  return new Map(inserted.map((c) => [c.legacyId, c._id]));
}

async function importGuests({ guests }) {
  const inserted = await Guest.insertMany(guests);
  console.log(`🧑 guests: ${inserted.length}`);
  return new Map(inserted.map((g) => [g.legacyId, g._id]));
}

async function importBookings({ bookings }, cabinIds, guestIds) {
  const docs = bookings.map(({ cabinLegacyId, guestLegacyId, ...booking }) => {
    const cabinId = cabinIds.get(cabinLegacyId);
    const guestId = guestIds.get(guestLegacyId);
    if (!cabinId || !guestId)
      throw new Error(
        `Booking ${booking.legacyId} references a missing cabin/guest`,
      );
    return { ...booking, cabinId, guestId };
  });
  const inserted = await Booking.insertMany(docs);
  console.log(`📅 bookings: ${inserted.length}`);
}

async function importUsers() {
  if (SKIP_USERS) return console.log("👤 users: skipped (--skip-users)");
  if (!(await exists(USERS_FILE)))
    return console.log(
      "👤 users: data/supabase-users.json not found, skipping (create users with `npm run seed`)",
    );

  const { users } = await readJSON(USERS_FILE);
  for (const u of users) {
    const existing = await User.findOne({ email: u.email }).select("+password");
    if (existing && !OVERWRITE_USERS) {
      console.log(
        `   = ${u.email} already exists, kept (use --overwrite-users to replace)`,
      );
      continue;
    }

    const avatar = await copyRemoteImage(
      u.supabaseAvatarUrl,
      `avatar-${u.legacyId}.png`,
    );
    const values = {
      email: u.email,
      password: u.passwordHash, // bcrypt hash from Supabase, works with bcryptjs
      fullName: u.fullName || "",
      avatar,
      created_at: u.created_at,
    };

    if (existing) {
      await deleteFileByUrl(existing.avatar).catch(() => {});
      existing.set(values);
      await existing.save();
      console.log(`   ↻ ${u.email} overwritten`);
    } else {
      await User.create(values);
      console.log(`   + ${u.email} created`);
    }
  }
}

async function main() {
  await connectDB();
  const data = await readJSON(DATA_FILE);

  const counts = await Promise.all([
    Cabin.countDocuments(),
    Guest.countDocuments(),
    Booking.countDocuments(),
  ]);
  if (counts.some(Boolean)) {
    if (!REPLACE)
      throw new Error(
        `Database already has data (cabins=${counts[0]}, guests=${counts[1]}, bookings=${counts[2]}). ` +
          "Re-run with --replace to delete it and import the Supabase data.",
      );
    console.log("🧹 --replace: deleting existing cabins, guests and bookings");
    const uploaded = await Cabin.distinct("image", {
      image: { $not: /\/seed-/ },
    });
    await Promise.all(
      uploaded.map((url) => deleteFileByUrl(url).catch(() => {})),
    );
    await Booking.deleteMany({});
    await Guest.deleteMany({});
    await Cabin.deleteMany({});
  }

  await importSettings(data);
  const cabinIds = await importCabins(data);
  const guestIds = await importGuests(data);
  await importBookings(data, cabinIds, guestIds);
  await importUsers();

  console.log("✅ Supabase data imported");
}

try {
  await main();
} catch (err) {
  console.error("❌ Import failed:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
