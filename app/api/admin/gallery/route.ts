import { NextRequest, NextResponse } from "next/server";
import cloudinary, { uploadBuffer } from "@/lib/cloudinary";
import { getCurrentUser, requireRole } from "@/utils/auth";
import { getSectionFolder, normalizeGalleryFolder } from "@/utils/gallery";
import { GALLERY_SECTIONS, type GalleryImage, type GallerySection } from "@/types/gallery";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_FILES = 10;
const PAGE_SIZE = 100;

async function authorizeAdmin() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      {
        success: false,
        message: "Authentication required.",
      },
      { status: 401 }
    );
  }

  return requireRole(user, ["admin"]);
}

function isGallerySection(
  value: string
): value is GallerySection {
  return Object.prototype.hasOwnProperty.call(
    GALLERY_SECTIONS,
    value
  );
}

function mapCloudinaryImage(
  resource: any
): GalleryImage {
  return {
    id: resource.asset_id || resource.public_id,
    publicId: resource.public_id,

    name:
      resource.display_name ||
      resource.original_filename ||
      resource.filename ||
      resource.public_id.split("/").pop() ||
      "Untitled image",

    url: resource.secure_url,
    format: resource.format,
    createdAt: resource.created_at,

    width: resource.width,
    height: resource.height,
    bytes: resource.bytes,
  };
}

function getResourceFolder(resource: any): string {
  return (
    resource.asset_folder ||
    resource.folder ||
    resource.public_id.split("/").slice(0, -1).join("/")
  );
}

function isImageFile(value: FormDataEntryValue): value is File {
  return (
    typeof value !== "string" &&
    typeof value.arrayBuffer === "function"
  );
}

/**
 * GET /api/admin/gallery?folder=gcc/gallery/churchlife
 *
 * Optional:
 * ?cursor=...
 */
export async function GET(request: NextRequest) {
  try {
    const authError = await authorizeAdmin();

    if (authError) return authError;

    const { searchParams } = new URL(request.url);

    const requestedFolder = searchParams.get("folder");
    const requestedSection = searchParams.get("section");
    const cursor = searchParams.get("cursor");

    let folder: string;

    try {
      if (requestedFolder) {
        folder = normalizeGalleryFolder(requestedFolder);
      } else if (
        requestedSection &&
        isGallerySection(requestedSection)
      ) {
        folder = getSectionFolder(requestedSection);
      } else {
        return NextResponse.json(
          {
            success: false,
            message: "A valid gallery folder is required.",
          },
          { status: 400 }
        );
      }
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid gallery folder.",
        },
        { status: 400 }
      );
    }

    /*
     * Search both legacy folders and dynamic asset folders.
     * The direct-folder filter below excludes nested subfolders.
     */
    const expression = [
      "resource_type:image",
      `folder:"${folder}" OR asset_folder:"${folder}"`,
    ].join(" AND ");

    const [resourceResult, folderResult] = await Promise.all([
      cloudinary.search
        .expression(expression)
        .sort_by("created_at", "desc")
        .max_results(PAGE_SIZE)
        .next_cursor(cursor || undefined)
        .execute(),

      cloudinary.api
        .sub_folders(folder, {
          max_results: 500,
        })
        .catch((error: unknown) => {
          console.error(
            "GALLERY SUBFOLDER FETCH ERROR:",
            error
          );

          return { folders: [] };
        }),
    ]);

    const directResources = (
      resourceResult.resources || []
    ).filter((resource: any) => {
      return getResourceFolder(resource) === folder;
    });

    const images: GalleryImage[] = directResources.map(
      mapCloudinaryImage
    );

    const folders = (
      folderResult.folders || []
    ).map((item: any) => ({
      name: item.name,
      path: item.path,
      count: item.resource_count ?? 0,
    }));

    return NextResponse.json({
      success: true,
      images,
      folders,
      nextCursor: resourceResult.next_cursor ?? null,
    });
  } catch (error) {
    console.error("GALLERY GET ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to load gallery.",
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/gallery
 *
 * FormData:
 * folder: gcc/gallery/churchlife
 * files: one or more image files
 */
export async function POST(request: NextRequest) {
  try {
    const authError = await authorizeAdmin();

    if (authError) return authError;

    const formData = await request.formData();

    const folderValue = formData.get("folder");

    if (typeof folderValue !== "string") {
      return NextResponse.json(
        {
          success: false,
          message: "A destination folder is required.",
        },
        { status: 400 }
      );
    }

    let folder: string;

    try {
      folder = normalizeGalleryFolder(folderValue);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid gallery destination folder.",
        },
        { status: 400 }
      );
    }

    const fileEntries = formData.getAll("files");

    if (
      !fileEntries.length ||
      fileEntries.length > MAX_FILES
    ) {
      return NextResponse.json(
        {
          success: false,
          message: `Select between 1 and ${MAX_FILES} images.`,
        },
        { status: 400 }
      );
    }

    // Validate all files before uploading anything.
    const files: File[] = [];

    for (const item of fileEntries) {
      if (!isImageFile(item)) {
        return NextResponse.json(
          {
            success: false,
            message: "One or more uploaded files are invalid.",
          },
          { status: 400 }
        );
      }

      if (!item.type.startsWith("image/")) {
        return NextResponse.json(
          {
            success: false,
            message: `${item.name} is not a supported image.`,
          },
          { status: 400 }
        );
      }

      if (item.size === 0) {
        return NextResponse.json(
          {
            success: false,
            message: `${item.name} is empty.`,
          },
          { status: 400 }
        );
      }

      if (item.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          {
            success: false,
            message: `${item.name} exceeds the 10MB file limit.`,
          },
          { status: 400 }
        );
      }

      files.push(item);
    }

    const uploaded: GalleryImage[] = [];

    // Upload sequentially to avoid unnecessarily large memory spikes.
    for (const file of files) {
      const buffer = Buffer.from(
        await file.arrayBuffer()
      );

      const result = await uploadBuffer(buffer, {
        folder,
        originalFilename: file.name,
      });

      uploaded.push(mapCloudinaryImage(result));
    }

    return NextResponse.json(
      {
        success: true,
        message: `${uploaded.length} image(s) uploaded successfully.`,
        images: uploaded,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("GALLERY UPLOAD ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to upload images.",
      },
      { status: 500 }
    );
  }
}
