import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/utils/db";
import bcrypt from "bcryptjs";
import User from "@/models/user.model";
import { getCurrentUser } from "@/utils/auth";


export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();
    const fname = typeof body.fname === "string" ? body.fname.trim() : "";
    const lname = typeof body.lname === "string" ? body.lname.trim() : "";
    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!fname || !lname || !email || !password) {
      return NextResponse.json(
        { error: "All fields are required." },
        { status: 400 }
      );
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const adminExists = await User.exists({
      role: "admin",
      isDeleted: false,
    });

    if (adminExists) {
      const currentUser = await getCurrentUser();
      if (!currentUser || currentUser.role !== "admin") {
        return NextResponse.json(
          { error: "You are not authorized to create administrators." },
          { status: 403 }
        );
      }
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const newAdmin = await User.create({
      fname,
      lname,
      email,
      password: hashedPassword,
      role: "admin",
    });

    return NextResponse.json(
      {
        success: true,
        message: adminExists
          ? "Administrator created successfully."
          : "First administrator created successfully.",
        admin: {
          _id: newAdmin._id,
          fname: newAdmin.fname,
          lname: newAdmin.lname,
          email: newAdmin.email,
          role: newAdmin.role,
          createdAt: newAdmin.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("REGISTER ERROR:", error);
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
