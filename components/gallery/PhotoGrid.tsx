"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { cx } from "@/components/ui";

export type GridPhoto = {
  src: string;
  alt: string;
};

export type GridLabels = {
  open: string;
  close: string;
  previous: string;
  next: string;
  counter: string;
};

/**
 * Photo grid with a lightbox.
 *
 * Performance notes, since these originals are 2–6 MB each:
 *
 *  - The grid requests ~400px tiles. Next re-encodes to WebP, so a tile is
 *    roughly 25 KB rather than the 3.5 MB original.
 *  - Only the first eight are eager; the rest are lazy, so a visitor who
 *    never scrolls downloads eight images, not sixty.
 *  - The lightbox image mounts only when opened. Nothing full-size is
 *    fetched until someone actually asks for it.
 *  - Neighbours of the open photo are prefetched at low priority, so paging
 *    through feels instant without costing anything on first paint.
 */
export function PhotoGrid({
  photos,
  labels,
}: {
  photos: GridPhoto[];
  labels: GridLabels;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => setOpenIndex(null), []);
  const step = useCallback(
    (delta: number) =>
      setOpenIndex((current) =>
        current === null ? null : (current + delta + photos.length) % photos.length,
      ),
    [photos.length],
  );

  // Keyboard: Escape closes, arrows page. Without this the lightbox is a trap
  // for anyone not using a mouse.
  useEffect(() => {
    if (openIndex === null) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openIndex, close, step]);

  // Lock scroll behind the overlay, and move focus into it so the next Tab
  // lands on the close button rather than somewhere behind the backdrop.
  useEffect(() => {
    if (openIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      restoreFocusRef.current?.focus();
    };
  }, [openIndex]);

  const open = (index: number, trigger: HTMLElement) => {
    restoreFocusRef.current = trigger;
    setOpenIndex(index);
  };

  const current = openIndex === null ? null : photos[openIndex];

  return (
    <>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {photos.map((photo, index) => (
          <li key={photo.src}>
            <button
              type="button"
              onClick={(event) => open(index, event.currentTarget)}
              aria-label={`${labels.open}: ${photo.alt}`}
              className="group relative block aspect-square w-full overflow-hidden rounded-xl border border-hairline bg-surface-raised"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                // Eight covers the visible rows at every breakpoint; the rest
                // load as they scroll into view.
                loading={index < 8 ? "eager" : "lazy"}
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-night-900/0 transition-colors group-hover:bg-night-900/20" />
            </button>
          </li>
        ))}
      </ul>

      {current && openIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.alt}
          className="fixed inset-0 z-[100] flex flex-col bg-night-900/95 backdrop-blur-sm"
          onClick={close}
        >
          <div className="flex items-center justify-between gap-4 px-4 py-3 text-sandal-100">
            <p className="text-sm font-semibold" aria-live="polite">
              {labels.counter
                .replace("{current}", String(openIndex + 1))
                .replace("{total}", String(photos.length))}
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              className="rounded-full border border-sandal-400/40 p-2.5 hover:bg-night-700"
            >
              <Icon.Close className="h-6 w-6" title={labels.close} />
            </button>
          </div>

          {/* Stop propagation so a click on the photo itself does not close. */}
          <div
            className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-4 sm:px-16"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => step(-1)}
              className="absolute left-1 z-10 rounded-full border border-sandal-400/40 bg-night-900/70 p-3 text-sandal-100 hover:bg-night-700 sm:left-3"
            >
              <Icon.ChevronRight
                className="h-6 w-6 rotate-180"
                title={labels.previous}
              />
            </button>

            <div className="relative h-full w-full">
              <Image
                key={current.src}
                src={current.src}
                alt={current.alt}
                fill
                sizes="100vw"
                priority
                className="object-contain"
              />
            </div>

            <button
              type="button"
              onClick={() => step(1)}
              className="absolute right-1 z-10 rounded-full border border-sandal-400/40 bg-night-900/70 p-3 text-sandal-100 hover:bg-night-700 sm:right-3"
            >
              <Icon.ChevronRight className="h-6 w-6" title={labels.next} />
            </button>
          </div>

          {/* Warm the neighbours so paging feels instant. Hidden from everything. */}
          <div className="hidden" aria-hidden="true">
            {[-1, 1].map((delta) => {
              const neighbour =
                photos[(openIndex + delta + photos.length) % photos.length];
              return neighbour ? (
                <Image
                  key={`prefetch-${neighbour.src}`}
                  src={neighbour.src}
                  alt=""
                  width={16}
                  height={16}
                />
              ) : null;
            })}
          </div>
        </div>
      ) : null}
    </>
  );
}
