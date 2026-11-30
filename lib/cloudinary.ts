import "server-only";
import type { GallerySection } from "@/types/gallery";
import { v2 as cloudinary } from "cloudinary";
import type { UploadApiResponse } from "cloudinary";
import { normalizeGalleryFolder, normalizeCloudinaryName } from "@/utils/gallery";
import streamifier from "streamifier";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const GALLERY_FOLDER_PATHS = {
  churchlife: "gcc/gallery/churchlife",
  youth: "gcc/gallery/youth",
  communityPrograms: "gcc/gallery/community",
  missions: "gcc/gallery/missions",
} as const;

/**
 * Normalizes a Cloudinary public ID while preserving folder separators.
 */
function normalizePublicId(publicId?: string): string | undefined {
  if (!publicId) return undefined;

  return publicId
    .split("/")
    .map((segment) => normalizeCloudinaryName(segment))
    .join("/");
}

/**
 * Retrieves images from a gallery folder.
 * Without a path, retrieves images across the gallery.
 */
export async function getGalleryImages(path?: string) {
  try {
    const expression = path
      ? `folder="${normalizeGalleryFolder(path)}"`
      : "public_id:gcc/gallery/*";

    const response = await cloudinary.search
      .expression(`resource_type:image AND ${expression}`)
      .sort_by("created_at", "desc")
      .max_results(500)
      .execute();

    return response.resources || [];
  } catch (error) {
    console.error("Cloudinary gallery image fetch error:", error);
    return [];
  }
}

/**
 * Returns the total number of gallery images.
 */
export async function getGalleryImageCount() {
  try {
    const response = await cloudinary.search
      .expression("resource_type:image AND public_id:gcc/gallery/*")
      .max_results(1)
      .execute();

    return response.total_count ?? 0;
  } catch (error) {
    console.error("Cloudinary gallery count error:", error);
    return 0;
  }
}

/**
 * Retrieves populated subfolders for a gallery section.
 */
export async function getGallerySubfolders(section: GallerySection) {
  try {
    const rootPath = normalizeGalleryFolder(
      GALLERY_FOLDER_PATHS[section]
    );

    const result = await cloudinary.api.sub_folders(rootPath);
    const folders = result.folders || [];

    const populatedFolders = await Promise.all(
      folders.map(async (folder: { name: string; path: string }) => {
        try {
          const safePath = normalizeGalleryFolder(folder.path);

          const search = await cloudinary.search
            .expression(
              `resource_type:image AND folder="${safePath}"`
            )
            .max_results(1)
            .execute();

          const count = search.total_count ?? 0;

          if (count === 0) return null;

          return {
            name: normalizeCloudinaryName(folder.name),
            path: safePath,
            count,
          };
        } catch (error) {
          console.error("Folder failed:", folder.path, error);
          return null;
        }
      })
    );

    return populatedFolders.filter(
      (folder): folder is NonNullable<typeof folder> => folder !== null
    );
  } catch (error) {
    console.error("Cloudinary subfolder fetch error:", error);
    return [];
  }
}

/**
 * Uploads an image into a gallery section and subfolder.
 */
export async function uploadGalleryImage(
  fileBuffer: Buffer,
  section: GallerySection,
  subfolder: string
): Promise<{
  url: string;
  public_id: string;
}> {
  const safeSubfolder = normalizeCloudinaryName(subfolder);

  const folder = normalizeGalleryFolder(
    `${GALLERY_FOLDER_PATHS[section]}/${safeSubfolder}`
  );

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        overwrite: false,
        invalidate: true,
        transformation: [
          {
            width: 1500,
            crop: "limit",
          },
          {
            quality: "auto",
          },
          {
            fetch_format: "auto",
          },
        ],
      },
      (error, result) => {
        if (error) return reject(error);

        if (!result) {
          return reject(new Error("Upload failed"));
        }

        resolve({
          url: result.secure_url,
          public_id: result.public_id,
        });
      }
    );

    streamifier.createReadStream(fileBuffer).pipe(stream);
  });
}

/**
 * Retrieves images directly inside a folder.
 */
export async function getFolderContents(path: string) {
  try {
    const safePath = normalizeGalleryFolder(path);

    const response = await cloudinary.search
      .expression(
        `resource_type:image AND folder="${safePath}"`
      )
      .sort_by("created_at", "desc")
      .max_results(500)
      .execute();

    return (response.resources || []).map((file: any) => ({
      id: file.public_id,
      name:
        file.display_name ||
        file.original_filename ||
        file.public_id.split("/").pop(),
      url: file.secure_url,
      format: file.format,
      createdAt: file.created_at,
    }));
  } catch (error: any) {
    console.error("Cloudinary folder fetch error:", {
      path,
      message: error?.message,
    });

    return [];
  }
}

/**
 * Deletes one gallery image.
 */
export async function deleteGalleryImage(
  publicId: string
): Promise<boolean> {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
    });

    return result.result === "ok" || result.result === "not found";
  } catch (error: any) {
    console.error("Cloudinary delete error:", {
      publicId,
      message: error?.message,
    });

    return false;
  }
}

/**
 * Deletes multiple gallery images.
 */
export async function deleteGalleryImages(
  publicIds: string[]
): Promise<boolean> {
  try {
    await cloudinary.api.delete_resources(publicIds, {
      resource_type: "image",
    });

    return true;
  } catch (error: any) {
    console.error("Cloudinary bulk delete error:", {
      publicIds,
      message: error?.message,
    });

    return false;
  }
}

/**
 * Uploads a homepage hero slide image.
 */
export async function uploadHeroSlideImage(
  fileBuffer: Buffer,
  publicId?: string
): Promise<{
  url: string;
  public_id: string;
}> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "gcc/carousel",
        resource_type: "image",
        overwrite: true,
        invalidate: true,
        public_id: normalizePublicId(publicId),
        transformation: [
          {
            width: 1600,
            crop: "limit",
          },
          {
            quality: "auto",
          },
          {
            fetch_format: "auto",
          },
        ],
      },
      (error, result) => {
        if (error) return reject(error);

        if (!result) {
          return reject(new Error("Upload failed"));
        }

        resolve({
          url: result.secure_url,
          public_id: result.public_id,
        });
      }
    );

    streamifier.createReadStream(fileBuffer).pipe(stream);
  });
}

/**
 * Uploads a meeting image.
 */
export async function uploadMeetingImage(
  fileBuffer: Buffer,
  publicId?: string
): Promise<{
  url: string;
  public_id: string;
}> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "gcc/events",
        resource_type: "image",
        overwrite: true,
        invalidate: true,
        public_id: normalizePublicId(publicId),
        transformation: [
          {
            width: 1600,
            crop: "limit",
          },
          {
            quality: "auto",
          },
          {
            fetch_format: "auto",
          },
        ],
      },
      (error, result) => {
        if (error) return reject(error);

        if (!result) {
          return reject(new Error("Upload failed"));
        }

        resolve({
          url: result.secure_url,
          public_id: result.public_id,
        });
      }
    );

    streamifier.createReadStream(fileBuffer).pipe(stream);
  });
}

/**
 * General-purpose gallery upload.
 * Folder names and filenames are normalized before upload.
 */
export function uploadBuffer(
  buffer: Buffer,
  options: {
    folder: string;
    originalFilename: string;
  }
): Promise<any> {
  return new Promise((resolve, reject) => {
    let folder: string;
    let filename: string;

    try {
      folder = normalizeGalleryFolder(options.folder);

      const originalName =
        options.originalFilename.split(/[\\/]/).pop()?.trim() || "image";

      const extension = originalName.match(/\.[^.]+$/)?.[0] || "";

      const basename = originalName.slice(
        0,
        originalName.length - extension.length
      );

      filename = `${normalizeCloudinaryName(basename)}${extension.toLowerCase()}`;
    } catch (error) {
      reject(error);
      return;
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        use_filename: true,
        unique_filename: true,
        overwrite: false,
        filename_override: filename,
        transformation: [
          {
            width: 1500,
            crop: "limit",
          },
          {
            quality: "auto",
          },
          {
            fetch_format: "auto",
          },
        ],
      },
      (error, result) => {
        if (error) return reject(error);

        if (!result) {
          return reject(new Error("Cloudinary upload failed."));
        }

        resolve(result);
      }
    );

    uploadStream.end(buffer);
  });
}



export type CloudinaryUploadResult = {
  secure_url: string;
  public_id: string;
};

export const uploadToCloudinary = (
  buffer: Buffer,
  options: {
    folder: string;
    publicId?: string;
    resourceType: "image" | "raw";
    originalFilename: string;
  }
): Promise<CloudinaryUploadResult> => {
  return new Promise<CloudinaryUploadResult>((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder,
        public_id: options.publicId,
        resource_type: options.resourceType,
        use_filename: !options.publicId,
        unique_filename: !options.publicId,
        overwrite: false,
        filename_override: options.originalFilename,
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        if (!result) {
          reject(
            new Error("Cloudinary returned no upload result.")
          );
          return;
        }

        resolve({
          secure_url: result.secure_url,
          public_id: result.public_id,
        });
      }
    );

    uploadStream.end(buffer);
  });
};



export const deleteCloudinaryResource = async (
  publicId: string,
  resourceType: "image" | "raw" | "video" = "image"
) => {
  return cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
    type: "upload",
    invalidate: true,
  });
};



export default cloudinary;
