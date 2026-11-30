
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  FolderPlus,
  RefreshCw,
  Image as ImageIcon,
  X,
  Loader2,
  ChevronRight,
} from "lucide-react";

import {
  GALLERY_SECTIONS,
  type GalleryImage,
  type GallerySection,
  type GallerySubfolder,
  type GalleryApiResponse,
} from "@/types/gallery";

import { GALLERY_SECTION_PATHS } from "@/utils/gallery";

import { GalleryTabs } from "@/components/admin/gallery/Tabs";
import { GallerySubTabs } from "@/components/admin/gallery/SubTabs";
import { GalleryUpload } from "@/components/admin/gallery/Upload";
import { GalleryGrid } from "@/components/admin/gallery/Grid";
import { GalleryLightbox } from "@/components/admin/gallery/Lightbox";

export default function GalleryPage() {
  const [activeSection, setActiveSection] =
    useState<GallerySection>("churchlife");

  const [activeFolder, setActiveFolder] = useState<string>(
    GALLERY_SECTION_PATHS.churchlife
  );

  const [images, setImages] = useState<GalleryImage[]>([]);
  const [folders, setFolders] = useState<GallerySubfolder[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const [nextCursor, setNextCursor] = useState<string | null>(null);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [createFolderOpen, setCreateFolderOpen] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [folderError, setFolderError] = useState("");

  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  // Track the latest request to prevent stale responses
  // from overwriting the currently selected folder.
  const requestIdRef = useRef(0);

  // Track the current folder independently of async callbacks.
  const activeFolderRef = useRef(activeFolder);
  activeFolderRef.current = activeFolder;

  const sectionRoot = GALLERY_SECTION_PATHS[activeSection];

  const sectionLabel = GALLERY_SECTIONS[activeSection].label;

  const activeFolderLabel = useMemo(() => {
    if (activeFolder === sectionRoot) {
      return "All images";
    }

    return (
      activeFolder
        .split("/")
        .pop()
        ?.split(/[_-]/)
        .map(
          (word) =>
            word.charAt(0).toUpperCase() +
            word.slice(1).toLowerCase()
        )
        .join(" ") ?? ""
    );
  }, [activeFolder, sectionRoot]);

  // Predefined folders are always displayed, even when empty.
  // Cloudinary folders are merged with the predefined folders.
  const displayFolders = useMemo(() => {
    const predefined: GallerySubfolder[] =
      GALLERY_SECTIONS[activeSection].subfolders.map((name) => ({
        name,
        path: `${sectionRoot}/${name}`,
        count: 0,
      }));

    const merged = new Map<string, GallerySubfolder>();

    predefined.forEach((folder) => {
      merged.set(folder.path, folder);
    });

    folders.forEach((folder) => {
      merged.set(folder.path, folder);
    });

    return Array.from(merged.values());
  }, [activeSection, folders, sectionRoot]);

  // Fetch gallery images and subfolders.
  const fetchGallery = useCallback(
    async (
      options?: {
        refresh?: boolean;
        cursor?: string;
        signal?: AbortSignal;
      }
    ) => {
      const refresh = options?.refresh ?? false;
      const cursor = options?.cursor;
      const requestFolder = activeFolder;

      const requestId = ++requestIdRef.current;

      try {
        if (cursor) {
          setLoadingMore(true);
        } else if (refresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const params = new URLSearchParams({
          folder: requestFolder,
        });

        if (cursor) {
          params.set("cursor", cursor);
        }

        const response = await fetch(
          `/api/admin/gallery?${params.toString()}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            signal: options?.signal,
          }
        );

        const result: GalleryApiResponse =
          await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load gallery."
          );
        }

        // Ignore responses belonging to older requests.
        if (
          requestId !== requestIdRef.current ||
          requestFolder !== activeFolderRef.current
        ) {
          return;
        }

        setImages((previous) =>
          cursor
            ? [...previous, ...(result.images ?? [])]
            : result.images ?? []
        );

        setFolders(result.folders ?? []);
        setNextCursor(result.nextCursor ?? null);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        if (
          requestId !== requestIdRef.current ||
          requestFolder !== activeFolderRef.current
        ) {
          return;
        }

        console.error("GALLERY FETCH ERROR:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load gallery."
        );
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
          setRefreshing(false);
          setLoadingMore(false);
        }
      }
    },
    [activeFolder]
  );

  // Automatically load the selected folder.
  useEffect(() => {
    const controller = new AbortController();

    fetchGallery({
      signal: controller.signal,
    });

    return () => {
      controller.abort();
    };
  }, [fetchGallery]);

  // Switch gallery section.
  const handleSectionChange = (section: GallerySection) => {
    const folder = GALLERY_SECTION_PATHS[section];

    // Invalidate any outstanding requests immediately.
    requestIdRef.current += 1;
    activeFolderRef.current = folder;

    setActiveSection(section);
    setActiveFolder(folder);

    setImages([]);
    setFolders([]);
    setNextCursor(null);

    setLightboxOpen(false);
    setSelectedIndex(0);

    setCreateFolderOpen(false);
    setFolderName("");
    setFolderError("");

    setError("");
    setNotice("");
  };

  // Switch between gallery subfolders.
  const handleFolderChange = (path: string) => {
    if (path === activeFolder) return;

    requestIdRef.current += 1;
    activeFolderRef.current = path;

    setActiveFolder(path);

    setImages([]);
    setNextCursor(null);

    setLightboxOpen(false);
    setSelectedIndex(0);

    setError("");
    setNotice("");
  };

  // Open an image in the lightbox.
  const handleImageClick = (image: GalleryImage) => {
    const index = images.findIndex(
      (item) => item.id === image.id
    );

    if (index === -1) return;

    setSelectedIndex(index);
    setLightboxOpen(true);
  };

  // Delete an image from Cloudinary.
  const handleDelete = async (image: GalleryImage) => {
    const confirmed = window.confirm(
      `Delete "${image.name}" permanently from Cloudinary? This cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setError("");
      setNotice("");

      const response = await fetch(
        "/api/admin/gallery/assets",
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            publicId: image.publicId,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to delete image."
        );
      }

      setImages((previous) =>
        previous.filter((item) => item.id !== image.id)
      );

      setLightboxOpen(false);
      setNotice("Image deleted successfully.");
    } catch (err) {
      console.error("GALLERY DELETE ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete image."
      );
    }
  };

  // Create a new folder inside the active gallery section.
  const handleCreateFolder = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const trimmedName = folderName.trim();

    if (!trimmedName) return;

    try {
      setCreatingFolder(true);
      setFolderError("");

      const response = await fetch(
        "/api/admin/gallery/folders",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            parent: sectionRoot,
            name: trimmedName,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to create folder."
        );
      }

      setFolderName("");
      setCreateFolderOpen(false);

      setNotice("Folder created successfully.");

      // Refresh the current folder and retrieve its new subfolders.
      await fetchGallery({ refresh: true });
    } catch (err) {
      console.error("GALLERY FOLDER ERROR:", err);

      setFolderError(
        err instanceof Error
          ? err.message
          : "Unable to create folder."
      );
    } finally {
      setCreatingFolder(false);
    }
  };

  // Refresh after successful uploads.
  const handleUploadComplete = async () => {
    setNotice("Images uploaded successfully.");
    await fetchGallery({ refresh: true });
  };

  // Load the next page of images.
  const loadMore = () => {
    if (!nextCursor || loadingMore || loading) return;

    fetchGallery({
      cursor: nextCursor,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Media Gallery
          </h1>

          <p className="mt-2 max-w-2xl text-slate-400">
            Manage your church images, upload new media,
            organise folders and maintain your Cloudinary gallery.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchGallery({ refresh: true })}
          disabled={loading || refreshing || loadingMore}
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Success feedback */}
      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-400">
          <span>{notice}</span>

          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Error feedback */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Main gallery sections */}
      <GalleryTabs
        activeSection={activeSection}
        onChange={handleSectionChange}
      />

      {/* Section heading and folder controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <span>Gallery</span>

            <ChevronRight size={14} />

            <span className="text-slate-300">
              {sectionLabel}
            </span>

            {activeFolder !== sectionRoot && (
              <>
                <ChevronRight size={14} />

                <span className="text-slate-300">
                  {activeFolderLabel}
                </span>
              </>
            )}
          </div>

          <h2 className="mt-2 text-xl font-semibold text-white">
            {sectionLabel}
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            {images.length} image
            {images.length === 1 ? "" : "s"} loaded
            {nextCursor ? " · More available" : ""}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFolderError("");
            setCreateFolderOpen(true);
          }}
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <FolderPlus size={16} />
          New folder
        </button>
      </div>

      {/* Subfolders */}
      <GallerySubTabs
        folders={displayFolders}
        activePath={activeFolder}
        rootPath={sectionRoot}
        onChange={handleFolderChange}
      />

      {/* Create folder form */}
      {createFolderOpen && (
        <div className="rounded-xl border border-white/10 bg-[#111] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-white">
                Create a folder
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                New folder inside {sectionLabel}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setCreateFolderOpen(false);
                setFolderError("");
              }}
              className="text-slate-500 transition-colors hover:text-white"
              aria-label="Close folder form"
            >
              <X size={18} />
            </button>
          </div>

          <form
            onSubmit={handleCreateFolder}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <input
              value={folderName}
              onChange={(event) =>
                setFolderName(event.target.value)
              }
              placeholder="e.g. Sunday Service"
              maxLength={80}
              required
              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-primary"
            />

            <button
              type="submit"
              disabled={creatingFolder || !folderName.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {creatingFolder && (
                <Loader2
                  size={15}
                  className="animate-spin"
                />
              )}

              Create folder
            </button>
          </form>

          {folderError && (
            <p className="mt-3 text-sm text-red-400">
              {folderError}
            </p>
          )}
        </div>
      )}

      {/* Upload images */}
      <GalleryUpload
        folder={activeFolder}
        onUploaded={handleUploadComplete}
      />

      {/* Image gallery */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <ImageIcon
            size={17}
            className="text-slate-400"
          />

          <h3 className="font-semibold text-white">
            Images
          </h3>

          <span className="text-xs text-slate-500">
            ({images.length})
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={index}
                className="aspect-[4/3] animate-pulse rounded-xl border border-white/5 bg-white/[0.04]"
              />
            ))}
          </div>
        ) : (
          <GalleryGrid
            images={images}
            onImageClick={handleImageClick}
            onDelete={handleDelete}
          />
        )}

        {/* Pagination */}
        {nextCursor && !loading && (
          <div className="flex justify-center pt-3">
            <button
              type="button"
              onClick={loadMore}
              disabled={loadingMore}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
            >
              {loadingMore && (
                <Loader2
                  size={15}
                  className="animate-spin"
                />
              )}

              Load more images
            </button>
          </div>
        )}
      </div>

      {/* Image lightbox */}
      <GalleryLightbox
        images={images}
        open={lightboxOpen}
        selectedIndex={selectedIndex}
        onClose={() => setLightboxOpen(false)}
      />
    </div>
  );
}
