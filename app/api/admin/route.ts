import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import User from "@/models/user.model";
import { dbConnect } from "@/utils/db";
import { getCurrentUser, requireRole } from "@/utils/auth";
import { sendOnboardingMail } from "@/helper/sendOnboardingMail";



export async function GET() {
  try {
    await dbConnect();
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const roleError = requireRole(currentUser, ["admin"]);
    if (roleError) return roleError;
    const admins = await User.find({
      role: "admin",
      isDeleted: { $ne: true },
    })
      .select("-password -passwordResetTokenHash -passwordResetExpiresAt")
      .sort({ createdAt: -1 });

    return NextResponse.json(admins);
  } catch (error) {
    console.error("FETCH ADMINS ERROR:", error);

    return NextResponse.json(
      { error: "Unable to fetch administrators." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const roleError = requireRole(currentUser, ["admin"]);
    if (roleError) return roleError;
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
        { error: "First name, last name, email and password are required." },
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
        { error: "Password must be at least 8 characters long." },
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

    const hashedPassword = await bcrypt.hash(password, 12);
    const newAdmin = await User.create({
      fname,
      lname,
      email,
      password: hashedPassword,
      role: "admin",
      firstLogin: true,
    });

    let onboardingEmailSent = true;
    try {
      await sendOnboardingMail(email, password);
    } catch (mailError) {
      onboardingEmailSent = false;
      console.error("ADMIN ONBOARDING EMAIL ERROR:", mailError);
    }

    return NextResponse.json(
      {
        success: true,
        message: onboardingEmailSent
          ? "Administrator created successfully. Onboarding email sent."
          : "Administrator created successfully, but the onboarding email could not be sent.",
        onboardingEmailSent,
        admin: {
          _id: newAdmin._id,
          fname: newAdmin.fname,
          lname: newAdmin.lname,
          email: newAdmin.email,
          role: newAdmin.role,
          firstLogin: newAdmin.firstLogin,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("CREATE ADMIN ERROR:", error);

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
      { error: "Unable to create administrator. Please try again." },
      { status: 500 }
    );
  }
}
