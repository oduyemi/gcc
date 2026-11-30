
import {
  GALLERY_SECTIONS,
  type GallerySection,
} from "@/types/gallery";

export const GALLERY_ROOT = "gcc/gallery";

export const GALLERY_SECTION_PATHS = {
  churchlife: `${GALLERY_ROOT}/churchlife`,
  youth: `${GALLERY_ROOT}/youth`,
  communityPrograms: `${GALLERY_ROOT}/community`,
  missions: `${GALLERY_ROOT}/missions`,
} as const;

/**
 * Normalize a single Cloudinary folder/file segment.
 * Spaces become underscores and names are lowercase.
 */
export function normalizeCloudinaryName(value: string): string {
  const normalized = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .replace(/-+/g, "-")
    .replace(/^[_-]+|[_-]+$/g, "");

  if (!normalized) {
    throw new Error("Invalid Cloudinary folder or filename.");
  }

  return normalized;
}

/**
 * Normalize an entire folder path without changing its hierarchy.
 */
export function normalizeGalleryFolder(value: string): string {
  if (!value || typeof value !== "string") {
    throw new Error("A valid gallery folder is required.");
  }

  const segments = value
    .replace(/\\/g, "/")
    .split("/")
    .filter(Boolean);

  if (segments.length < 3) {
    throw new Error("Invalid gallery folder path.");
  }

  const normalized = segments
    .map(normalizeCloudinaryName)
    .join("/");

  if (!normalized.startsWith(`${GALLERY_ROOT}/`)) {
    throw new Error("Gallery folder is outside the allowed directory.");
  }

  return normalized;
}

export function getSectionFolder(
  section: GallerySection
): string {
  const folder = GALLERY_SECTION_PATHS[section];

  if (!folder) {
    throw new Error("Invalid gallery section.");
  }

  return normalizeGalleryFolder(folder);
}

export function getGallerySubfolderPath(
  section: GallerySection,
  subfolder: string
): string {
  return normalizeGalleryFolder(
    `${getSectionFolder(section)}/${subfolder}`
  );
}

/**
 * Normalize predefined folder names for Cloudinary.
 */
export function getNormalizedSubfolders(
  section: GallerySection
): string[] {
  return GALLERY_SECTIONS[section].subfolders.map(
    normalizeCloudinaryName
  );
}


export function formatFolderName(name: string): string {
  return name
    .split(/[_-]/)
    .filter(Boolean)
    .map(
      (word) =>
        word.charAt(0).toUpperCase() +
        word.slice(1).toLowerCase()
    )
    .join(" ");
}