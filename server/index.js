import app from "./app.js";
import { connectDB } from "./config/db.js";
import { PORT } from "./config/env.js";

try {
  await connectDB();
  app.listen(PORT, () =>
    console.log(`🚀 WoodCrest API listening on http://localhost:${PORT}`),
  );
} catch (err) {
  console.error("❌ Could not start the server:", err);
  process.exit(1);
}
