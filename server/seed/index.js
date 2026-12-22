// CLI: `npm run seed` (everything) or `npm run seed -- --bookings` (bookings only)
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { ensureTestUser, seedAll, seedBookings } from "./seedData.js";

const bookingsOnly = process.argv.includes("--bookings");

try {
  await connectDB();

  const { user, created } = await ensureTestUser();
  console.log(
    created
      ? `👤 Created test user ${user.email}`
      : `👤 Test user ${user.email} already exists`,
  );

  if (bookingsOnly) await seedBookings();
  else await seedAll();

  console.log(`🌱 Seeded ${bookingsOnly ? "bookings" : "all sample data"}`);
} catch (err) {
  console.error("❌ Seeding failed:", err);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
