
"use client";

import { Image as ImageIcon, Trash2 } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface Props {
  images: GalleryImage[];
  onImageClick: (image: GalleryImage) => void;
  onDelete: (image: GalleryImage) => void;
}

export function GalleryGrid({
  images,
  onImageClick,
  onDelete,
}: Props) {
  if (!images.length) {
    return (
      <div className="rounded-xl border border-dashed border-white/10 bg-[#111] py-20 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-white/5">
          <ImageIcon size={25} className="text-slate-500" />
        </div>

        <h3 className="mt-4 font-semibold text-white">
          No images found
        </h3>

        <p className="mt-2 text-sm text-slate-400">
          This folder is currently empty. Upload images to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {images.map((image) => (
        <div
          key={image.id}
          className="group overflow-hidden rounded-xl border border-white/10 bg-[#111] transition-colors hover:border-white/20"
        >
          <button
            type="button"
            onClick={() => onImageClick(image)}
            className="relative block aspect-[4/3] w-full overflow-hidden bg-white/[0.03]"
            aria-label={`Preview ${image.name}`}
          >
            <img
              src={image.url}
              alt={image.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />

            <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
              <span className="rounded-lg bg-black/60 px-3 py-2 text-xs font-semibold text-white">
                Preview image
              </span>
            </div>
          </button>

          <div className="flex items-center justify-between gap-2 p-3">
            <div className="min-w-0">
              <p
                className="truncate text-xs font-medium text-slate-200"
                title={image.name}
              >
                {image.name}
              </p>

              <p className="mt-1 text-[10px] uppercase text-slate-500">
                {image.format}
                {image.width && image.height
                  ? ` · ${image.width} × ${image.height}`
                  : ""}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onDelete(image)}
              className="shrink-0 rounded-lg p-2 text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-400"
              aria-label={`Delete ${image.name}`}
              title="Delete image"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
