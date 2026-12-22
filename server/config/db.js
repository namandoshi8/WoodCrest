import mongoose from "mongoose";
import { MONGODB_URI } from "./env.js";

let bucket;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  await mongoose.connect(MONGODB_URI);
  console.log(`✅ MongoDB connected: ${mongoose.connection.name}`);
  return mongoose.connection;
}

// GridFS bucket used to store cabin images and user avatars inside MongoDB
export function getBucket() {
  if (!bucket)
    bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: "uploads",
    });
  return bucket;
}
