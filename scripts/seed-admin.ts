import dotenv from "dotenv";
import path from "path";

dotenv.config({
  path: path.resolve(process.cwd(), ".env.local"),
});

import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { dbConnect } from "../utils/db";
import User from "../models/user.model";


async function seedAdmin() {
  try {
    const fname = process.env.ADMIN_FIRST_NAME?.trim();
    const lname = process.env.ADMIN_LAST_NAME?.trim();
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    if (!fname || !lname || !email || !password) {
      throw new Error(
        "Missing ADMIN_FIRST_NAME, ADMIN_LAST_NAME, ADMIN_EMAIL or ADMIN_PASSWORD in .env"
      );
    }

    if (password.length < 12) {
      throw new Error(
        "ADMIN_PASSWORD must be at least 12 characters long."
      );
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      throw new Error("ADMIN_EMAIL is not a valid email address.");
    }

    await dbConnect();
    const existingAdmin = await User.findOne({
      role: "admin",
      isDeleted: { $ne: true },
    });

    if (existingAdmin) {
      console.log("An active administrator already exists.");
      console.log("No administrator was created.");
      return;
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new Error(
        `An account already exists with the email ${email}.`
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const admin = await User.create({
      fname,
      lname,
      email,
      password: hashedPassword,
      role: "admin",
      firstLogin: true,
    });
    console.log("\nFirst administrator created successfully.");
    console.log("-----------------------------------------");
    console.log(`Name: ${admin.fname} ${admin.lname}`);
    console.log(`Email: ${admin.email}`);
    console.log(`Role: ${admin.role}`);
    console.log(`First login: ${admin.firstLogin}`);
    console.log("-----------------------------------------");
    console.log("You can now sign in at /admin/login");
  } catch (error) {
    console.error("\nADMIN SEED ERROR:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin();
