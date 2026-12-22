"use client";

import { useRef, useState, type RefObject } from "react";
import SwipePager, { type SwipePagerHandle } from "@/components/SwipePager";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type ViewerMedia = {
  src: string;
  alt: string;
  /** Set for a video: the still shown until it plays, and while it waits beside the current slide. */
  poster?: string;
};

const CONTROL =
  "absolute z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/45 text-white ring-1 ring-white/25 transition-colors duration-150 ease-out hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const MEDIA = "max-h-[85dvh] max-w-full select-none rounded-xl object-contain shadow-2xl";

/**
 * The site's one full-screen photo and video viewer (tours, camping, trek and course videos).
 * Swipe sideways to move, pull down or tap outside to close, ← / → and Esc on a keyboard.
 */
export default function MediaViewer({
  open,
  onClose,
  items,
  start,
  label,
}: {
  open: boolean;
  onClose: () => void;
  items: readonly ViewerMedia[];
  /** The item to open on. */
  start: number;
  /** Spoken name of the viewer, e.g. "Kuari Pass videos". */
  label: string;
}) {
  const pager = useRef<SwipePagerHandle>(null);
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      {/* The body mounts with the dialog, so every opening starts on the item that was tapped. */}
      <DialogContent
        size="full"
        tone="dark"
        title={label}
        hideTitle
        hideClose
        onKeyDown={(e) => {
          if (e.target instanceof HTMLVideoElement) return; // the player's own keys: seek, volume
          if (e.key === "ArrowRight") pager.current?.step(1);
          else if (e.key === "ArrowLeft") pager.current?.step(-1);
        }}
      >
        <ViewerBody pager={pager} items={items} start={start} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}

function ViewerBody({
  pager,
  items,
  start,
  onClose,
}: {
  pager: RefObject<SwipePagerHandle | null>;
  items: readonly ViewerMedia[];
  start: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(start);
  const many = items.length > 1;

  return (
    <div className="relative h-full w-full">
      <DialogClose aria-label="Close viewer" className={cn(CONTROL, "right-4 top-4")}>
        <Icon d="M6 18L18 6M6 6l12 12" />
      </DialogClose>
      <SwipePager
        ref={pager}
        count={items.length}
        initialIndex={start}
        onIndexChange={setIndex}
        onDismiss={onClose}
        onTapBackdrop={onClose}
        renderSlide={(i, active) => {
          const item = items[i];
          return (
            <div className="flex h-full w-full items-center justify-center p-4">
              {item.poster && active ? (
                <video
                  src={item.src}
                  poster={item.poster}
                  aria-label={item.alt}
                  controls
                  controlsList="nodownload"
                  autoPlay
                  muted
                  playsInline
                  preload="metadata"
                  // The bottom strip is the player's own scrubber: dragging there seeks, it doesn't swipe.
                  onPointerDownCapture={(e) => {
                    const box = e.currentTarget.getBoundingClientRect();
                    if (e.clientY > box.bottom - 72) e.stopPropagation();
                  }}
                  className={MEDIA}
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.poster ?? item.src} alt={active ? item.alt : ""} draggable={false} className={MEDIA} />
              )}
            </div>
          );
        }}
      />
      {many && (
        <>
          <button type="button" onClick={() => pager.current?.step(-1)} aria-label="Previous" className={cn(CONTROL, "left-2 top-1/2 -translate-y-1/2 sm:left-4")}>
            <Icon d="M15.75 19.5L8.25 12l7.5-7.5" />
          </button>
          <button type="button" onClick={() => pager.current?.step(1)} aria-label="Next" className={cn(CONTROL, "right-2 top-1/2 -translate-y-1/2 sm:right-4")}>
            <Icon d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </button>
          <div
            className="pointer-events-none absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-10 -translate-x-1/2 rounded-full bg-black/45 px-3 py-1 text-sm font-medium tabular-nums text-white"
            aria-live="polite"
          >
            {index + 1} / {items.length}
          </div>
        </>
      )}
    </div>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d={d} />
    </svg>
  );
}
