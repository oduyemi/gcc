
import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/utils/db";
import bcrypt from "bcryptjs";
import User from "@/models/user.model";
import { getCurrentUser } from "@/utils/auth";
import { sendOnboardingMail } from "@/helper/sendOnboardingMail";

export async function POST(req: NextRequest) {
  try {
    await dbConnect();

    const body = await req.json();

    const fname =
      typeof body.fname === "string" ? body.fname.trim() : "";

    const lname =
      typeof body.lname === "string" ? body.lname.trim() : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password =
      typeof body.password === "string" ? body.password : "";

    // Validate required fields
    if (!fname || !lname || !email || !password) {
      return NextResponse.json(
        { success: false, error: "All fields are required." },
        { status: 400 }
      );
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (password.length < 8 || password.length > 128) {
      return NextResponse.json(
        {
          success: false,
          error: "Password must be between 8 and 128 characters.",
        },
        { status: 400 }
      );
    }

    // Check duplicate email
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          error: "An account with this email already exists.",
        },
        { status: 409 }
      );
    }

    // Check whether an administrator already exists
    const adminExists = await User.exists({
      role: "admin",
      isDeleted: false,
    });

    // Only an existing administrator can create additional administrators
    if (adminExists) {
      const currentUser = await getCurrentUser();

      if (!currentUser || currentUser.role !== "admin") {
        return NextResponse.json(
          {
            success: false,
            error: "You are not authorized to create administrators.",
          },
          { status: 403 }
        );
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create administrator
    const newAdmin = await User.create({
      fname,
      lname,
      email,
      password: hashedPassword,
      role: "admin",
    });

    // Send onboarding email
    let emailSent = false;

    try {
      const appUrl = process.env.APP_URL;
      if (!appUrl) {
        throw new Error("APP_URL environment variable is not configured.");
      }
      
      const loginUrl = new URL("/admin/login", appUrl).toString();
      
      await sendOnboardingMail(email, loginUrl);
      emailSent = true;
    } catch (emailError) {
      console.error(
        "ADMIN ONBOARDING EMAIL ERROR:",
        emailError
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: emailSent
          ? "Administrator created successfully. Onboarding email sent."
          : "Administrator created successfully, but the onboarding email could not be sent.",
        emailSent,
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
        {
          success: false,
          error: "An account with this email already exists.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: "Internal server error.",
      },
      { status: 500 }
    );
  }
}
