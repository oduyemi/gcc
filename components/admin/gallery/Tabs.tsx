
"use client";

import {
  Church,
  HandHeart,
  Globe2,
  Sparkles,
} from "lucide-react";

import type { GallerySection } from "@/types/gallery";
import { GALLERY_SECTIONS } from "@/types/gallery";

const sectionIcons = {
  churchlife: Church,
  youth: Sparkles,
  communityPrograms: HandHeart,
  missions: Globe2,
} satisfies Record<GallerySection, React.ElementType>;

interface Props {
  activeSection: GallerySection;
  onChange: (section: GallerySection) => void;
}

export function GalleryTabs({
  activeSection,
  onChange,
}: Props) {
  return (
    <section className="px-4 ml-16 pb-6 md:px-8 lg:px-12">
    <div className="rounded-xl border border-white/10 bg-transparent p-2">
      <div className="flex gap-2 overflow-x-auto">
        {Object.entries(GALLERY_SECTIONS).map(([key, section]) => {
          const sectionKey = key as GallerySection;
          const Icon = sectionIcons[sectionKey];
          const active = activeSection === sectionKey;

          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(sectionKey)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
                active
                  ? "bg-primary text-white"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={16} />
              {section.label}
            </button>
          );
        })}
      </div>
    </div>
    </section>
  );
}
