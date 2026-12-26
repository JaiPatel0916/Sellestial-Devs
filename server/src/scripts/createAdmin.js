import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "..", "..", ".env") });

import bcrypt from "bcryptjs";
import { connectDb } from "../config/db.js";
import User from "../models/User.js";

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;

if (!email || !password) {
  console.error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env");
  process.exit(1);
}

if (password.length < 12) {
  console.error("ADMIN_PASSWORD must be at least 12 characters");
  process.exit(1);
}

const run = async () => {
  try {
    await connectDb(process.env.MONGODB_URI);

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      console.log("Admin user already exists.");
      process.exit(0);
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({
      email: email.toLowerCase(),
      passwordHash,
      role: "admin",
    });

    console.log("Admin user created.");
    process.exit(0);
  } catch (error) {
    console.error("Failed to create admin user", error);
    process.exit(1);
  }
};

run();
