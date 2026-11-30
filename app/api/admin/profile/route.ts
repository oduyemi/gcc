
import { NextRequest, NextResponse } from "next/server";

import { dbConnect } from "@/utils/db";
import { getCurrentUser, requireRole } from "@/utils/auth";
import User from "@/models/user.model";

export const runtime = "nodejs";

async function authorizeAdmin() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  const authError = requireRole(user, ["admin"]);

  if (authError) return authError;

  return user;
}

export async function GET() {
  try {
    await dbConnect();

    const user = await authorizeAdmin();

    if (user instanceof NextResponse) return user;

    return NextResponse.json({
      success: true,
      user: {
        _id: user._id.toString(),
        fname: user.fname,
        lname: user.lname,
        email: user.email,
        role: user.role,
        image: user.image ?? null,
        firstLogin: user.firstLogin,
        lastLogin: user.lastLogin ?? null,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    console.error("ADMIN PROFILE GET ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load your profile.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await dbConnect();

    const user = await authorizeAdmin();

    if (user instanceof NextResponse) return user;

    const body = await request.json();

    const fname =
      typeof body.fname === "string" ? body.fname.trim() : "";

    const lname =
      typeof body.lname === "string" ? body.lname.trim() : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    if (!fname || !lname || !email) {
      return NextResponse.json(
        {
          success: false,
          message: "First name, last name, and email are required.",
        },
        { status: 400 }
      );
    }

    if (fname.length > 80 || lname.length > 80) {
      return NextResponse.json(
        {
          success: false,
          message: "Names cannot exceed 80 characters.",
        },
        { status: 400 }
      );
    }

    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Enter a valid email address.",
        },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({
      email,
      _id: { $ne: user._id },
      isDeleted: false,
    }).select("_id");

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "This email address is already in use.",
        },
        { status: 409 }
      );
    }

    user.fname = fname;
    user.lname = lname;
    user.email = email;

    await user.save();

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        _id: user._id.toString(),
        fname: user.fname,
        lname: user.lname,
        email: user.email,
        role: user.role,
        image: user.image ?? null,
        firstLogin: user.firstLogin,
        lastLogin: user.lastLogin ?? null,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    console.error("ADMIN PROFILE UPDATE ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update your profile.",
      },
      { status: 500 }
    );
  }
}
