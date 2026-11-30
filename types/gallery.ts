
export const GALLERY_ROOT = "gcc/gallery";

export const GALLERY_SECTIONS = {
  churchlife: {
    label: "Church Life",
    subfolders: [
      "celebration",
      "programs",
      "hangouts",
      "sports",
    ],
  },

  youth: {
    label: "Youth",
    subfolders: [
      "celebration",
      "programs",
      "hangouts",
      "sports",
    ],
  },

  communityPrograms: {
    label: "Community Programs",
    subfolders: [
      "education",
      "newton_community_welfare_2024",
      "newton_community_welfare",
      "outreach",
    ],
  },

  missions: {
    label: "Missions",
    subfolders: [
      "ghana",
      "benin",
      "togo",
    ],
  },
} as const;

export type GallerySection =
  keyof typeof GALLERY_SECTIONS;

export type GalleryImage = {
  id: string;
  publicId: string;
  name: string;
  url: string;
  format: string;
  createdAt: string;
  width?: number;
  height?: number;
  bytes?: number;
};

export type GallerySubfolder = {
  name: string;
  path: string;
  count: number;
};

export interface GalleryApiResponse {
  success: boolean;
  message?: string;
  images?: GalleryImage[];
  folders?: GallerySubfolder[];
  nextCursor?: string | null;
}
