
import { NextRequest, NextResponse } from "next/server";
import cloudinary from "@/utils/cloudinary";
import { getCurrentUser, requireRole } from "@/utils/auth";
import { GALLERY_ROOT } from "@/types/gallery";

export const runtime = "nodejs";

export async function DELETE(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    const authError = requireRole(user, ["admin"]);
    if (authError) return authError;

    const { publicId } = await request.json();

    if (
      typeof publicId !== "string" ||
      !publicId.startsWith(`${GALLERY_ROOT}/`) ||
      publicId.split("/").some(
        (segment: string) =>
          !segment ||
          segment === "." ||
          segment === ".."
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid gallery image." },
        { status: 400 }
      );
    }

    const result = await cloudinary.uploader.destroy(
      publicId,
      {
        resource_type: "image",
        type: "upload",
        invalidate: true,
      }
    );

    if (result.result !== "ok") {
      return NextResponse.json(
        {
          success: false,
          message: "Cloudinary could not delete this image.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Image deleted successfully.",
      publicId,
    });
  } catch (error) {
    console.error("GALLERY IMAGE DELETE ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to delete image.",
      },
      { status: 500 }
    );
  }
}
