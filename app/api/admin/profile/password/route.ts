import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/utils/db";
import { getCurrentUser, requireRole } from "@/utils/auth";
import User from "@/models/user.model";


export async function PATCH(request: NextRequest) {
  try {
    await dbConnect();
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        { status: 401 }
      );
    }

    const authError = requireRole(currentUser, ["admin"]);
    if (authError) return authError;
    const body = await request.json();
    const currentPassword = typeof body.currentPassword === "string"
        ? body.currentPassword
        : "";

    const newPassword = typeof body.newPassword === "string"
        ? body.newPassword
        : "";

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "Current and new passwords are required.",
        },
        { status: 400 }
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message: "Your new password must contain at least 8 characters.",
        },
        { status: 400 }
      );
    }

    if (newPassword.length > 128) {
      return NextResponse.json(
        {
          success: false,
          message: "Your new password cannot exceed 128 characters.",
        },
        { status: 400 }
      );
    }

    if (currentPassword === newPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "Your new password must be different from your current password.",
        },
        { status: 400 }
      );
    }

    const user = await User.findOne({
      _id: currentUser._id,
      isDeleted: false,
    }).select("+password");

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Account not found.",
        },
        { status: 404 }
      );
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Your current password is incorrect.",
        },
        { status: 400 }
      );
    }

    user.password = await bcrypt.hash(newPassword, 12);
    user.firstLogin = false;
    await user.save();
    return NextResponse.json({
      success: true,
      message: "Your password has been changed successfully.",
    });
  } catch (error) {
    console.error("ADMIN PASSWORD UPDATE ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update your password. Please try again.",
      },
      { status: 500 }
    );
  }
}
