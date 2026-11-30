export const GALLERY_FOLDERS = {
    "church-life":
      "gcc/gallery/churchlife",
  
    "local-missions":
      "gcc/gallery/community",
  
    "international-missions":
      "gcc/gallery/missions",
  
    "youth":
      "gcc/gallery/youth",
  } as const;
  
  export type GalleryCategory =
    keyof typeof GALLERY_FOLDERS;