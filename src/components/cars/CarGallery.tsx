"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, X, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CarGalleryProps {
  title: string;
  images: string[];
}

/**
 * Mobile swipeable and zoomable vehicle photo gallery with thumbnail strip
 * and full-screen zoom lightbox.
 */
export function CarGallery({ title, images }: CarGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const safeImages = images.length > 0 ? images : ["/placeholders/sale-rav4.svg"];
  const currentUrl = safeImages[activeIndex] ?? safeImages[0];

  const goPrev = () => {
    setActiveIndex((prev) => (prev === 0 ? safeImages.length - 1 : prev - 1));
    setZoomed(false);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev === safeImages.length - 1 ? 0 : prev + 1));
    setZoomed(false);
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) => (prev === 0 ? safeImages.length - 1 : prev - 1));
        setZoomed(false);
      }
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev === safeImages.length - 1 ? 0 : prev + 1));
        setZoomed(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxOpen, safeImages.length]);

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null || safeImages.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(delta) > 40) {
      if (delta > 0) goPrev();
      else goNext();
    }
  }

  return (
    <div className="space-y-3">
      {/* Main Image Frame */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="group relative aspect-[16/10] w-full overflow-hidden border border-brand-gray-border bg-brand-gray select-none"
      >
        <button
          type="button"
          onClick={() => {
            setZoomed(false);
            setLightboxOpen(true);
          }}
          aria-label="Open full-screen photo zoom"
          className="block h-full w-full cursor-zoom-in"
        >
          <Image
            src={currentUrl}
            alt={`${title} — photo ${activeIndex + 1} of ${safeImages.length}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 60vw"
            unoptimized={currentUrl.toLowerCase().endsWith(".svg")}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </button>

        {/* Image Counter & Zoom Trigger */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between">
          <span className="bg-brand-black/80 px-2.5 py-1 text-xs font-semibold text-brand-white">
            {activeIndex + 1} / {safeImages.length}
          </span>
          <span className="inline-flex items-center gap-1.5 bg-brand-black/80 px-2.5 py-1 text-xs font-semibold text-brand-white">
            <Maximize2 className="h-3.5 w-3.5 text-brand-red" aria-hidden="true" />
            Tap to zoom
          </span>
        </div>

        {/* Prev / Next Arrows */}
        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center bg-brand-black/75 text-brand-white hover:bg-brand-red transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center bg-brand-black/75 text-brand-white hover:bg-brand-red transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Strip */}
      {safeImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {safeImages.map((url, idx) => (
            <button
              key={`${url}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View photo ${idx + 1}`}
              className={cn(
                "relative h-16 w-24 shrink-0 overflow-hidden border-2 transition-all",
                idx === activeIndex
                  ? "border-brand-red opacity-100"
                  : "border-transparent opacity-65 hover:opacity-100"
              )}
            >
              <Image
                src={url}
                alt={`${title} — photo ${idx + 1} thumbnail`}
                width={96}
                height={64}
                loading="lazy"
                unoptimized={url.toLowerCase().endsWith(".svg")}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Full-Screen Zoom Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} photo zoom`}
          className="fixed inset-0 z-50 flex flex-col bg-brand-black/95 text-brand-white"
        >
          {/* Top toolbar */}
          <div className="flex items-center justify-between border-b border-brand-white/10 px-4 py-3">
            <span className="font-display text-sm font-bold italic uppercase tracking-wider">
              {title} ({activeIndex + 1}/{safeImages.length})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="inline-flex items-center gap-1.5 border border-brand-white/25 px-3 py-1.5 text-xs font-semibold hover:border-brand-red hover:text-brand-red"
              >
                {zoomed ? (
                  <>
                    <ZoomOut className="h-4 w-4" />
                    Reset Zoom
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-4 w-4" />
                    Zoom 2x
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close lightbox"
                className="inline-flex h-9 w-9 items-center justify-center border border-brand-white/25 hover:border-brand-red hover:bg-brand-red"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Lightbox Image Viewport */}
          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative flex-1 overflow-auto flex items-center justify-center p-4"
          >
            <Image
              src={currentUrl}
              alt={`${title} — enlarged photo ${activeIndex + 1} of ${safeImages.length}`}
              width={1200}
              height={750}
              onClick={() => setZoomed((z) => !z)}
              unoptimized={currentUrl.toLowerCase().endsWith(".svg")}
              className={cn(
                "max-h-[82vh] max-w-full object-contain transition-transform duration-200",
                zoomed ? "scale-150 sm:scale-[2] cursor-zoom-out" : "scale-100 cursor-zoom-in"
              )}
            />

            {safeImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="fixed left-4 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center bg-brand-black/80 border border-brand-white/20 text-brand-white hover:bg-brand-red"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="fixed right-4 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center bg-brand-black/80 border border-brand-white/20 text-brand-white hover:bg-brand-red"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
