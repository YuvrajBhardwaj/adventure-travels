"use client";

import { useState } from "react";
import SmartImage from "@/components/SmartImage";
import { EmptyState } from "@/components/ui/empty-state";
import MediaViewer from "@/components/MediaViewer";

/** A tour's photo grid with a full-screen viewer (arrows, swipe, Esc), like the trek Photo Gallery tab. */
export default function TourGallery({ name, photos }: { name: string; photos: readonly string[] }) {
  // The index is kept after closing so the viewer can animate out on the photo it showed.
  const [viewer, setViewer] = useState({ index: 0, open: false });

  if (photos.length === 0) {
    return (
      <EmptyState
        className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-12"
        icon={
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v13.5a1.5 1.5 0 001.5 1.5z" />
          </svg>
        }
        title="Photos from this tour are coming soon."
        description="Ask us on WhatsApp and we'll send pictures from our recent trips."
      />
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {photos.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={() => setViewer({ index: i, open: true })}
            aria-label={`View photo ${i + 1} of ${photos.length}`}
            className="group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-xl"
          >
            <SmartImage
              src={src}
              alt={`${name}, photo ${i + 1}`}
              className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          </button>
        ))}
      </div>

      <MediaViewer
        open={viewer.open}
        onClose={() => setViewer((v) => ({ ...v, open: false }))}
        start={viewer.index}
        items={photos.map((src, i) => ({ src, alt: `${name}, photo ${i + 1}` }))}
        label={`${name} photos`}
      />
    </>
  );
}
