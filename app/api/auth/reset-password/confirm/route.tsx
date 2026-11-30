import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/utils/db";
import User from "@/models/user.model";
import bcrypt from "bcryptjs";
import { createHash } from "crypto";

const hashResetToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

export async function POST(req: NextRequest) {
  try {
    await dbConnect();

    const body = await req.json();

    const token =
      typeof body.token === "string" ? body.token.trim() : "";

    const password =
      typeof body.password === "string" ? body.password : "";

    const confirmPassword =
      typeof body.confirmPassword === "string"
        ? body.confirmPassword
        : "";

    if (!token || !password || !confirmPassword) {
      return NextResponse.json(
        { error: "All fields are required." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: "Passwords do not match." },
        { status: 400 }
      );
    }

    const tokenHash = hashResetToken(token);

    // Hash the password before updating the account.
    const hashedPassword = await bcrypt.hash(password, 12);

    // Atomically validate the token and update the password.
    const user = await User.findOneAndUpdate(
      {
        role: "admin",
        isDeleted: false,
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: { $gt: new Date() },
      },
      {
        $set: {
          password: hashedPassword,
        },
        $unset: {
          passwordResetTokenHash: 1,
          passwordResetExpiresAt: 1,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!user) {
      return NextResponse.json(
        {
          error:
            "This password reset link is invalid or has expired. Please request a new one.",
        },
        { status: 400 }
      );
    }

    const response = NextResponse.json({
      success: true,
      message:
        "Your password has been reset successfully. You can now sign in with your new password.",
    });

    // Clear any existing admin session in this browser.
    response.cookies.set("token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      expires: new Date(0),
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("CONFIRM PASSWORD RESET ERROR:", error);

    return NextResponse.json(
      { error: "Unable to reset your password. Please try again." },
      { status: 500 }
    );
  }
}
