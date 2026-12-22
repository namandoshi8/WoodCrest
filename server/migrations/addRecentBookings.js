// ONE-TIME script: adds a second copy of the Supabase bookings with dates in
// 2026-2027, so the dashboard has recent stats. Run it AFTER importOnce.js.
//
//   node server/migrations/addRecentBookings.js
//
// Nothing existing is changed or deleted: the original 2025 bookings stay as
// they are. The copies use the same cabins and guests (found by legacyId).
//
// Dates: the Supabase data was built around 3 Feb 2025. Each copy is moved
// forward by the same number of days so that day becomes TODAY, which puts the
// stays between about a month ago and a couple of months ahead. Each copy's
// status is set from its new dates. Copies are marked with
// `copiedFromLegacyId` (no `legacyId`), and the script refuses to run twice.
import "dotenv/config";
import { readFile } from "node:fs/promises";
import mongoose from "mongoose";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/woodcrest";
const dataFile = new URL("./data/supabase-data.json", import.meta.url);

const DAY = 24 * 60 * 60 * 1000;
const ORIGINAL_TODAY = Date.UTC(2025, 1, 3);
const now = new Date();
const todayUTC = Date.UTC(
  now.getUTCFullYear(),
  now.getUTCMonth(),
  now.getUTCDate(),
);
const SHIFT = Math.round((todayUTC - ORIGINAL_TODAY) / DAY) * DAY;

const shift = (value) => new Date(new Date(value).getTime() + SHIFT);

function statusFor({ startDate, endDate }) {
  if (endDate < todayUTC) return "checked-out";
  if (startDate < todayUTC) return "checked-in";
  return "unconfirmed";
}

const client = new mongoose.mongo.MongoClient(MONGODB_URI);

try {
  await client.connect();
  const db = client.db();
  const { bookings } = JSON.parse(await readFile(dataFile, "utf8"));
  console.log(`Connected to "${db.databaseName}"`);
  console.log(`Copying bookings ${SHIFT / DAY} days forward`);

  const already = await db
    .collection("bookings")
    .countDocuments({ copiedFromLegacyId: { $exists: true } });
  if (already > 0)
    throw new Error(`${already} copied bookings already exist, nothing done`);

  // Supabase id -> MongoDB _id of the cabins and guests imported earlier
  const idsByLegacyId = async (name) =>
    new Map(
      (
        await db
          .collection(name)
          .find(
            { legacyId: { $exists: true } },
            { projection: { legacyId: 1 } },
          )
          .toArray()
      ).map((d) => [d.legacyId, d._id]),
    );
  const cabinIds = await idsByLegacyId("cabins");
  const guestIds = await idsByLegacyId("guests");
  if (!cabinIds.size || !guestIds.size)
    throw new Error("No imported cabins/guests found, run importOnce.js first");

  const copies = bookings.map(
    ({ legacyId, cabinLegacyId, guestLegacyId, ...b }) => {
      const cabinId = cabinIds.get(cabinLegacyId);
      const guestId = guestIds.get(guestLegacyId);
      if (!cabinId || !guestId)
        throw new Error(`Booking ${legacyId} points to a missing cabin/guest`);
      const copy = {
        ...b,
        copiedFromLegacyId: legacyId,
        // "created" dates must not be in the future
        created_at: new Date(Math.min(shift(b.created_at), now)),
        startDate: shift(b.startDate),
        endDate: shift(b.endDate),
        cabinId,
        guestId,
      };
      copy.status = statusFor(copy);
      // guests pay at check-in, so anyone checked in or out has paid
      if (copy.status !== "unconfirmed") copy.isPaid = true;
      return copy;
    },
  );

  await db.collection("bookings").insertMany(copies);
  const first = copies.reduce((a, b) => (a.startDate < b.startDate ? a : b));
  const last = copies.reduce((a, b) => (a.startDate > b.startDate ? a : b));
  console.log(
    `Added ${copies.length} bookings, stays from ` +
      `${first.startDate.toISOString().slice(0, 10)} to ` +
      `${last.startDate.toISOString().slice(0, 10)}`,
  );
} catch (err) {
  console.error("Failed:", err.message);
  process.exitCode = 1;
} finally {
  await client.close();
}
