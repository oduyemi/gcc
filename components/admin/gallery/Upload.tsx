
"use client";

import { useRef, useState } from "react";
import {
  ImagePlus,
  Upload,
  X,
  Loader2,
} from "lucide-react";

interface Props {
  folder: string;
  onUploaded: () => void;
}

export function GalleryUpload({
  folder,
  onUploaded,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFiles = (selected: FileList | null) => {
    if (!selected) return;

    const validFiles = Array.from(selected).filter(
      (file) => file.type.startsWith("image/")
    );

    setFiles((previous) =>
      [...previous, ...validFiles].slice(0, 10)
    );
    setError("");
  };

  const removeFile = (index: number) => {
    setFiles((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const upload = async () => {
    if (!files.length) return;

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();

      formData.append("folder", folder);

      files.forEach((file) => {
        formData.append("files", file);
      });

      const response = await fetch("/api/admin/gallery", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Image upload failed."
        );
      }

      setFiles([]);

      if (inputRef.current) {
        inputRef.current.value = "";
      }

      onUploaded();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload images."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-xl border border-white/10 bg-[#111] p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ImagePlus size={19} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">
              Upload images
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Upload up to 10 images, maximum 10MB each.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
        >
          <ImagePlus size={16} />
          Choose images
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(event) => handleFiles(event.target.files)}
      />

      {files.length > 0 && (
        <div className="mt-4 border-t border-white/10 pt-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-300">
              {files.length} selected
            </p>

            <button
              type="button"
              onClick={() => setFiles([])}
              className="text-xs text-slate-500 hover:text-white"
            >
              Clear all
            </button>
          </div>

          <div className="space-y-2">
            {files.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className="flex items-center justify-between gap-3 rounded-lg bg-white/[0.04] px-3 py-2"
              >
                <span className="min-w-0 truncate text-xs text-slate-300">
                  {file.name}
                </span>

                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="shrink-0 text-slate-500 hover:text-red-400"
                  aria-label={`Remove ${file.name}`}
                >
                  <X size={15} />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={upload}
            disabled={uploading}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Upload size={16} />
            )}

            {uploading ? "Uploading..." : "Upload images"}
          </button>
        </div>
      )}

      {error && (
        <p className="mt-3 text-sm text-red-400">{error}</p>
      )}
    </div>
  );
}
