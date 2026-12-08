import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User.js";
import { hashPassword } from "../utils/security.js";
import connectDB from "../config/db.js";

await connectDB();
if (!process.env.OWNER_EMAIL || !process.env.OWNER_PASSWORD) throw new Error("OWNER_EMAIL and OWNER_PASSWORD are required");
const email = process.env.OWNER_EMAIL.toLowerCase();
const owner = await User.findOne({ email }).select("+passwordHash");
if (owner) {
  owner.passwordHash = await hashPassword(process.env.OWNER_PASSWORD);
  owner.role = "owner";
  await owner.save();
} else {
  await User.create({ email, passwordHash: await hashPassword(process.env.OWNER_PASSWORD), role: "owner" });
}
console.log("Owner account created or updated.");
await mongoose.connection.close();
