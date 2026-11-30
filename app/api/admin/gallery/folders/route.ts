
import { NextRequest, NextResponse } from "next/server";
import cloudinary from "@/utils/cloudinary";
import { getCurrentUser, requireRole } from "@/utils/auth";
import { normalizeGalleryFolder } from "@/utils/gallery";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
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

    const body = await request.json();

    const parent = normalizeGalleryFolder(body.parent);
    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    if (
      !name ||
      name.length > 80 ||
      !/^[a-zA-Z0-9 _-]+$/.test(name) ||
      name === "." ||
      name === ".."
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Enter a valid folder name.",
        },
        { status: 400 }
      );
    }

    const path = normalizeGalleryFolder(`${parent}/${name}`);

    await cloudinary.api.create_folder(path);

    return NextResponse.json(
      {
        success: true,
        message: "Folder created successfully.",
        folder: {
          name,
          path,
          count: 0,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("GALLERY FOLDER CREATE ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error?.message || "Unable to create folder.",
      },
      { status: 500 }
    );
  }
}
