"use client";

import { useEffect, useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type SmartImageProps = React.ImgHTMLAttributes<HTMLImageElement>;

/**
 * Our own photos in /assets/ (not the hand-cut hero layers) have a phone-sized copy, name.800.jpeg,
 * written by scripts/prepare-photos.mjs. Returns the srcset for them, else undefined.
 */
export function photoSrcSet(src: unknown) {
  if (typeof src !== "string" || !src.startsWith("/assets/") || src.startsWith("/assets/hero/")) return undefined;
  const ext = /\.(jpe?g|png|webp)$/i.exec(src);
  if (!ext) return undefined;
  const url = (s: string) => s.replace(/ /g, "%20"); // a space would split a srcset entry
  return `${url(src.slice(0, ext.index))}.800${ext[0]} 800w, ${url(src)} 1600w`;
}

/**
 * Drop-in replacement for a plain <img> (research R8). Until the photo arrives, an Apple-style
 * shimmer fills its slot; the photo then fades in over it. If it fails, a calm "photo didn't load"
 * panel takes its place instead of an empty gap. The parent must be positioned (`relative`) and
 * sized, so space is reserved and nothing shifts — every image wrapper in this app already is.
 *
 * First paint: the static HTML shows the image normally (no opacity:0). Only an image still
 * loading when the page hydrates is faded in, and one already decoded is shown as is.
 *
 * We keep a native <img> (not next/image) to match the existing Unsplash-URL
 * pattern across the site; the lint rule is intentionally suppressed here only.
 */
export default function SmartImage({ className, alt = "", onLoad, onError, ...props }: SmartImageProps) {
  const [state, setState] = useState<"ssr" | "loading" | "loaded" | "error">("ssr");
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    // Only a decoded image counts as loaded. A lazy image that hasn't been fetched yet (for
    // example in a hidden tab panel) also reports `complete` with no pixels: that was the
    // empty-gallery bug, where the placeholder was dropped before the photo ever arrived.
    const next = img.complete && img.naturalWidth > 0 ? "loaded" : "loading";
    setState((s) => (s === "ssr" ? next : s));
  }, []);

  return (
    <>
      {(state === "ssr" || state === "loading") && <Skeleton className="ui-skeleton-photo absolute inset-0 z-0 rounded-none" />}
      {state === "error" && (
        <span className="absolute inset-0 z-[2] flex flex-col items-center justify-center gap-1.5 bg-slate-100 text-slate-500 dark:bg-white/[0.04] dark:text-white/50" role="img" aria-label={alt ? `${alt} (photo didn't load)` : "Photo didn't load"}>
          <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 19l6-9 4 6 2-3 6 6M3 19h18" />
          </svg>
          <span className="font-nav text-xs">Photo didn&apos;t load</span>
        </span>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        alt={alt}
        {...props}
        srcSet={props.srcSet ?? photoSrcSet(props.src)}
        // Full width by default: never blurrier than before; callers that know the slot pass `sizes`.
        sizes={props.sizes ?? "100vw"}
        loading={props.loading ?? "lazy"}
        decoding={props.decoding ?? "async"}
        onLoad={(e) => {
          setState("loaded");
          onLoad?.(e);
        }}
        onError={(e) => {
          setState("error");
          onError?.(e);
        }}
        className={cn(
          "relative z-[1] transition-opacity duration-500 ease-out motion-reduce:transition-none",
          state === "loading" && "opacity-0",
          state === "error" && "invisible",
          className
        )}
      />
    </>
  );
}
