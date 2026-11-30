"use client";
import type { GallerySubfolder } from "@/types/gallery";
import { formatFolderName } from "@/utils/gallery";

interface Props {
  folders: GallerySubfolder[];
  activePath: string;
  rootPath: string;
  onChange: (path: string) => void;
}

export function GallerySubTabs({
  folders,
  activePath,
  rootPath,
  onChange,
}: Props) {
  return (
    <section className="ml-16 px-4 pb-10 md:px-8 lg:px-12">
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => onChange(rootPath)}
        className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
          activePath === rootPath
            ? "bg-white/10 text-white"
            : "text-slate-700 hover:bg-white/5 hover:text-slate-500"
        }`}
      >
        All images
      </button>

      {folders.map((folder) => (
        <button
          key={folder.path}
          type="button"
          onClick={() => onChange(folder.path)}
          className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
            activePath === folder.path
              ? "bg-white/10 text-[#333]"
              : "text-slate-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          {formatFolderName(folder.name)}
          {folder.count > 0 && (
            <span className="ml-2 text-xs text-slate-500">
              {folder.count}
            </span>
          )}
        </button>
      ))}
    </div>
    </section>
  );
}
