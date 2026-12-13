"use client";

import { useState } from "react";
import { Camera, X, ChevronLeft, ChevronRight } from "lucide-react";

export interface RoboxGalleryPhoto {
  id: string;
  src: string;
  caption: string;
  tag?: string;
}

/**
 * Reserved Right-to-Left (RTL) Photo Flow & Gallery Slot.
 * Populated once the event photos are provided — stays cleanly hidden while empty
 * so no blank placeholders appear on the live public report.
 */
export const ROBOX_EVENT_GALLERY: RoboxGalleryPhoto[] = [];

export function RoboxPhotoShowcase({
  photos = ROBOX_EVENT_GALLERY,
}: {
  photos?: RoboxGalleryPhoto[];
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Kept dormant until official event photos are added
  if (!photos || photos.length === 0) {
    return null;
  }

  const loopPhotos = [...photos, ...photos];
  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <section
      aria-label="ROBOX 2026 Event Photo Showcase"
      className="py-10 sm:py-14 space-y-8 overflow-hidden"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-blue-600">
            <Camera className="h-3.5 w-3.5" />
            <span>Highlights &amp; Event Gallery</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-0.5">
            ROBOX 2026 In Action
          </h2>
        </div>
        <p className="text-xs text-slate-500">
          Moments from SVCE Open Auditorium • 11–12 Dec 2026 (Tap any photo to zoom)
        </p>
      </div>

      {/* Smooth Continuous Right-to-Left Photo Stream */}
      <div className="relative w-full overflow-hidden py-2">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 bg-gradient-to-r from-slate-50 to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 bg-gradient-to-l from-slate-50 to-transparent z-10" />

        <div className="animate-robox-marquee-rtl gap-4 px-2">
          {loopPhotos.map((photo, idx) => {
            const realIndex = idx % photos.length;
            return (
              <button
                key={`${photo.id}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(realIndex)}
                className="group relative h-52 w-72 sm:h-64 sm:w-88 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-sm hover:shadow-xl transition-all"
              >
                <img
                  src={photo.src}
                  alt={photo.caption}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent p-3.5 text-left">
                  {photo.tag && (
                    <span className="inline-block rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-950 mb-1">
                      {photo.tag}
                    </span>
                  )}
                  <p className="text-xs font-bold text-white line-clamp-1">
                    {photo.caption}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full Grid Gallery Below Slider */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
          {photos.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-xs hover:shadow-md transition-all"
            >
              <img
                src={photo.src}
                alt={photo.caption}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activePhoto && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              className="self-end rounded-full bg-white/10 hover:bg-white/20 p-2 text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative w-full flex items-center justify-center">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex - 1 + photos.length) % photos.length)
                }
                className="absolute left-2 rounded-full bg-slate-900/80 hover:bg-slate-800 p-2.5 text-white border border-white/15"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <img
                src={activePhoto.src}
                alt={activePhoto.caption}
                className="max-h-[75vh] w-auto rounded-2xl object-contain shadow-2xl border border-white/10"
              />

              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex + 1) % photos.length)}
                className="absolute right-2 rounded-full bg-slate-900/80 hover:bg-slate-800 p-2.5 text-white border border-white/15"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="text-center text-white space-y-1">
              {activePhoto.tag && (
                <span className="inline-block rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-black uppercase text-slate-950">
                  {activePhoto.tag}
                </span>
              )}
              <p className="text-xs sm:text-sm font-semibold">{activePhoto.caption}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
