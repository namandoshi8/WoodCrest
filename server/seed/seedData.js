import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { Readable } from "node:stream";
import { isFuture, isPast, isToday } from "date-fns";

import Cabin from "../models/Cabin.js";
import Guest from "../models/Guest.js";
import Booking from "../models/Booking.js";
import User from "../models/User.js";
import { getOrCreateSettings } from "../models/Setting.js";
import { getBucket } from "../config/db.js";
import { deleteFileByUrl, FILES_PATH } from "../utils/files.js";

// Sample data shared with the frontend (src/data)
import { cabins } from "../../src/data/data-cabins.js";
import { guests } from "../../src/data/data-guests.js";
import { bookings } from "../../src/data/data-bookings.js";
import { subtractDates } from "../../src/utils/helpers.js";

const CABIN_IMAGES_DIR = fileURLToPath(
  new URL("../../src/data/cabins/", import.meta.url),
);

// Sample dates are UTC midnights without the trailing "Z" – add it back so
// they are not interpreted as local time.
const asUTC = (str) =>
  new Date(/[zZ]|[+-]\d\d:\d\d$/.test(str) ? str : `${str}Z`);

// Uploads a sample cabin image to GridFS once and returns its URL
export async function ensureCabinImage(fileName) {
  const filename = `seed-${fileName}`;
  const exists = await getBucket().find({ filename }).limit(1).hasNext();
  if (!exists) {
    const buffer = await readFile(path.join(CABIN_IMAGES_DIR, fileName));
    await new Promise((resolve, reject) => {
      Readable.from(buffer)
        .pipe(
          getBucket().openUploadStream(filename, {
            metadata: { contentType: "image/jpeg" },
          }),
        )
        .on("finish", resolve)
        .on("error", reject);
    });
  }
  return FILES_PATH + filename;
}

async function createGuests() {
  return Guest.insertMany(guests);
}

async function createCabins() {
  const docs = await Promise.all(
    cabins.map(async (cabin) => ({
      ...cabin,
      image: await ensureCabinImage(cabin.image),
    })),
  );
  return Cabin.insertMany(docs);
}

async function createBookings() {
  // Sample bookings reference cabins/guests by their 1-based position in the
  // sample arrays, so map those positions to the real MongoDB ids.
  const allGuestIds = (await Guest.find().sort({ _id: 1 }).select("_id")).map(
    (g) => g._id,
  );
  const allCabinIds = (await Cabin.find().sort({ _id: 1 }).select("_id")).map(
    (c) => c._id,
  );
  const { breakfastPrice } = await getOrCreateSettings();

  const finalBookings = bookings.map((booking) => {
    const cabin = cabins.at(booking.cabinId - 1);
    const startDate = asUTC(booking.startDate);
    const endDate = asUTC(booking.endDate);
    const numNights = subtractDates(booking.endDate, booking.startDate);
    const cabinPrice = numNights * (cabin.regularPrice - cabin.discount);
    const extrasPrice = booking.hasBreakfast
      ? numNights * breakfastPrice * booking.numGuests
      : 0;
    const totalPrice = cabinPrice + extrasPrice;

    let status;
    if (isPast(endDate) && !isToday(endDate)) status = "checked-out";
    if (isFuture(startDate) || isToday(startDate)) status = "unconfirmed";
    if (
      (isFuture(endDate) || isToday(endDate)) &&
      isPast(startDate) &&
      !isToday(startDate)
    )
      status = "checked-in";

    return {
      ...booking,
      created_at: asUTC(booking.created_at),
      startDate,
      endDate,
      numNights,
      cabinPrice,
      extrasPrice,
      totalPrice,
      guestId: allGuestIds.at(booking.guestId - 1),
      cabinId: allCabinIds.at(booking.cabinId - 1),
      status,
    };
  });

  return Booking.insertMany(finalBookings);
}

export async function seedAll() {
  // Bookings need to be deleted FIRST
  await Booking.deleteMany({});
  await Guest.deleteMany({});
  // Remove images uploaded for non-sample cabins so GridFS doesn't fill up
  const uploadedImages = await Cabin.distinct("image", {
    image: { $not: /\/seed-/ },
  });
  await Promise.all(uploadedImages.map((url) => deleteFileByUrl(url)));
  await Cabin.deleteMany({});

  // Bookings need to be created LAST
  await getOrCreateSettings();
  await createGuests();
  await createCabins();
  await createBookings();
}

export async function seedBookings() {
  await Booking.deleteMany({});
  await createBookings();
}

// Creates the demo login used by the login form, if it doesn't exist yet
export async function ensureTestUser({
  email = process.env.SEED_USER_EMAIL || "test@namandoshi.in",
  password = process.env.SEED_USER_PASSWORD || "Test@1234",
  fullName = process.env.SEED_USER_NAME || "Test User",
} = {}) {
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) return { user: existing, created: false };

  const user = new User({ email, fullName });
  await user.setPassword(password);
  await user.save();
  return { user, created: true };
}
