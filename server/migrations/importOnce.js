// ONE-TIME script: copies the old Supabase data into MongoDB.
//
//   node server/migrations/importOnce.js
//
// Uses MONGODB_URI from .env (default mongodb://127.0.0.1:27017/woodcrest).
// Reads:
//   server/migrations/data/supabase-data.json   settings, cabins, guests, bookings
//   server/migrations/data/supabase-users.json  login accounts (optional, gitignored)
//
// It stops without changing anything if the database already has cabins,
// guests or bookings. Users whose email already exists are left alone.
//
// Dates: the Supabase sample data was built around 3 Feb 2025. Every date is
// moved forward by the same number of days so that day becomes TODAY (the
// bookings then run from about a month ago to a couple of months ahead,
// e.g. late 2026 into 2027), and each booking's status is set from its new
// dates. This keeps the dashboard populated.
//   node server/migrations/importOnce.js --keep-dates   # keep the 2025 dates
import "dotenv/config";
import { readFile } from "node:fs/promises";
import mongoose from "mongoose";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/woodcrest";
const dataFile = new URL("./data/supabase-data.json", import.meta.url);
const usersFile = new URL("./data/supabase-users.json", import.meta.url);
const cabinImagesDir = new URL("../../src/data/cabins/", import.meta.url);

const readJSON = async (url) => JSON.parse(await readFile(url, "utf8"));

const DAY = 24 * 60 * 60 * 1000;
const KEEP_DATES = process.argv.includes("--keep-dates");
const ORIGINAL_TODAY = Date.UTC(2025, 1, 3); // the "today" of the Supabase data
const now = new Date();
const todayUTC = Date.UTC(
  now.getUTCFullYear(),
  now.getUTCMonth(),
  now.getUTCDate(),
);
const SHIFT = KEEP_DATES
  ? 0
  : Math.round((todayUTC - ORIGINAL_TODAY) / DAY) * DAY;

// Moves a date forward by SHIFT (whole days, so stays still start at midnight)
const date = (value) => new Date(new Date(value ?? now).getTime() + SHIFT);
// "created" dates must not end up in the future
const createdDate = (value) => new Date(Math.min(date(value), now));

// Status that matches the (moved) dates, as of today
function statusFor({ startDate, endDate }) {
  if (endDate < todayUTC) return "checked-out";
  if (startDate < todayUTC) return "checked-in"; // in the cabin, leaves today or later
  return "unconfirmed"; // arrives today or later
}

const client = new mongoose.mongo.MongoClient(MONGODB_URI);

try {
  await client.connect();
  const db = client.db();
  const data = await readJSON(dataFile);
  console.log(`Connected to "${db.databaseName}"`);
  console.log(
    KEEP_DATES
      ? "Keeping the original 2025 dates"
      : `Moving all dates forward by ${SHIFT / DAY} days`,
  );

  // 0. Safety check: only run on an empty database
  for (const name of ["cabins", "guests", "bookings"]) {
    const count = await db.collection(name).countDocuments();
    if (count > 0)
      throw new Error(
        `"${name}" already has ${count} documents. Empty the cabins, guests ` +
          "and bookings collections first, then run this again.",
      );
  }

  // 1. Settings (there is only one settings document)
  const { created_at, ...settings } = data.settings;
  await db
    .collection("settings")
    .updateOne(
      {},
      { $set: settings, $setOnInsert: { created_at: createdDate(created_at) } },
      { upsert: true },
    );
  console.log("settings:", settings);

  // 2. Cabin images: src/data/cabins/*.jpg -> GridFS bucket "uploads"
  //    (the same files the app serves at /api/files/<name>)
  const bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: "uploads" });
  async function uploadCabinImage(fileName) {
    const filename = `seed-${fileName}`;
    const exists = await bucket.find({ filename }).limit(1).hasNext();
    if (!exists) {
      const buffer = await readFile(new URL(fileName, cabinImagesDir));
      await new Promise((resolve, reject) =>
        bucket
          .openUploadStream(filename, {
            metadata: { contentType: "image/jpeg" },
          })
          .on("finish", resolve)
          .on("error", reject)
          .end(buffer),
      );
    }
    return `/api/files/${filename}`;
  }

  // 3. Cabins
  const cabinIds = new Map(); // Supabase id -> MongoDB _id
  const cabins = [];
  for (const c of data.cabins) {
    const _id = new mongoose.Types.ObjectId();
    cabinIds.set(c.legacyId, _id);
    cabins.push({
      _id,
      legacyId: c.legacyId,
      created_at: createdDate(c.created_at),
      name: c.name,
      maxCapacity: c.maxCapacity,
      regularPrice: c.regularPrice,
      discount: c.discount,
      description: c.description,
      image: await uploadCabinImage(c.image),
    });
  }
  await db.collection("cabins").insertMany(cabins);
  console.log("cabins:", cabins.length);

  // 4. Guests
  const guestIds = new Map();
  const guests = data.guests.map((g) => {
    const _id = new mongoose.Types.ObjectId();
    guestIds.set(g.legacyId, _id);
    return { ...g, _id, created_at: createdDate(g.created_at) };
  });
  await db.collection("guests").insertMany(guests);
  console.log("guests:", guests.length);

  // 5. Bookings (Supabase cabinId/guestId -> new MongoDB ids)
  const bookings = data.bookings.map(
    ({ cabinLegacyId, guestLegacyId, ...b }) => {
      const cabinId = cabinIds.get(cabinLegacyId);
      const guestId = guestIds.get(guestLegacyId);
      if (!cabinId || !guestId)
        throw new Error(
          `Booking ${b.legacyId} points to a missing cabin/guest`,
        );
      const booking = {
        ...b,
        created_at: createdDate(b.created_at),
        startDate: date(b.startDate),
        endDate: date(b.endDate),
        cabinId,
        guestId,
      };
      if (!KEEP_DATES) {
        booking.status = statusFor(booking);
        // guests pay at check-in, so anyone checked in or out has paid
        if (booking.status !== "unconfirmed") booking.isPaid = true;
      }
      return booking;
    },
  );
  await db.collection("bookings").insertMany(bookings);
  console.log("bookings:", bookings.length);

  // 6. Users (optional file). Supabase stored bcrypt hashes, so the old
  //    passwords keep working with the app's bcryptjs login.
  let users = [];
  try {
    users = (await readJSON(usersFile)).users;
  } catch {
    console.log("users: supabase-users.json not found, skipped");
  }
  for (const u of users) {
    const email = u.email.trim().toLowerCase();
    const result = await db.collection("users").updateOne(
      { email },
      {
        $setOnInsert: {
          email,
          password: u.passwordHash,
          fullName: u.fullName || "",
          avatar: "",
          created_at: createdDate(u.created_at),
        },
      },
      { upsert: true },
    );
    console.log(
      result.upsertedCount ? `user added: ${email}` : `user exists: ${email}`,
    );
  }

  console.log("Done.");
} catch (err) {
  console.error("Import failed:", err.message);
  process.exitCode = 1;
} finally {
  await client.close();
}
