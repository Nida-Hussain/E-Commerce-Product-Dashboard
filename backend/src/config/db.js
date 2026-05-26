import mongoose from "mongoose";
import { config } from "./index.js";

let cached = global._mongoose;

if (!cached) {
  cached = global._mongoose = { conn: null };
}

export const connectDB = async () => {
  if (cached.conn) return cached.conn;

  try {
    cached.conn = await mongoose.connect(config.mongodbUri);
    console.log(`MongoDB Connected: ${cached.conn.connection.host}`);
    return cached.conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
};
