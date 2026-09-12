"use client";

import { useState, useCallback, useEffect, useRef } from "react";

interface CarouselSliderProps {
  /** All image URLs to display */
  images: string[];
  /** Alt text for the images */
  alt: string;
  /** Optional extra className for the outer wrapper */
  className?: string;
}

export default function CarouselSlider({
  images,
  alt,
  className = "",
}: CarouselSliderProps) {
  const [current, setCurrent] = useState(0);
  const touchStartX = useRef<number | null>(null);

  // Single-image shortcut — just render the img directly
  if (images.length <= 1) {
    return (
      <img
        src={images[0]}
        alt={alt}
        className={`w-full h-full object-cover ${className}`}
        referrerPolicy="no-referrer"
      />
    );
  }

  const total = images.length;

  const prev = useCallback(() => {
    setCurrent((c) => (c - 1 + total) % total);
  }, [total]);

  const next = useCallback(() => {
    setCurrent((c) => (c + 1) % total);
  }, [total]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next]);

  // Touch / swipe support
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - e.changedTouches[0].clientX;
    if (delta > 40) next();
    else if (delta < -40) prev();
    touchStartX.current = null;
  };

  return (
    <div
      className={`relative w-full h-full select-none ${className}`}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      role="region"
      aria-label="Image carousel"
    >
      {/* Images */}
      <div className="relative w-full h-full overflow-hidden">
        {images.map((src, i) => (
          <div
            key={i}
            aria-hidden={i !== current}
            style={{
              position: "absolute",
              inset: 0,
              opacity: i === current ? 1 : 0,
              transition: "opacity 0.35s ease",
              pointerEvents: i === current ? "auto" : "none",
            }}
          >
            <img
              src={src}
              alt={i === 0 ? alt : `${alt} — photo ${i + 1}`}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              loading={i === 0 ? "eager" : "lazy"}
            />
          </div>
        ))}
      </div>

      {/* Prev button */}
      <button
        onClick={prev}
        aria-label="Previous image"
        className="
          absolute left-2 top-1/2 -translate-y-1/2 z-10
          w-8 h-8 flex items-center justify-center
          bg-white/80 hover:bg-white
          border border-zinc-200 hover:border-black
          transition-all duration-150
          shadow-sm
        "
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>

      {/* Next button */}
      <button
        onClick={next}
        aria-label="Next image"
        className="
          absolute right-2 top-1/2 -translate-y-1/2 z-10
          w-8 h-8 flex items-center justify-center
          bg-white/80 hover:bg-white
          border border-zinc-200 hover:border-black
          transition-all duration-150
          shadow-sm
        "
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>

      {/* Dot indicators */}
      <div
        className="
          absolute bottom-3 left-0 right-0 z-10
          flex items-center justify-center gap-1.5
        "
        role="tablist"
        aria-label="Carousel position"
      >
        {images.map((_, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={i === current}
            aria-label={`Go to image ${i + 1}`}
            onClick={() => setCurrent(i)}
            className={`
              rounded-full transition-all duration-200
              ${
                i === current
                  ? "w-2.5 h-2.5 bg-black"
                  : "w-2 h-2 bg-black/30 hover:bg-black/60"
              }
            `}
          />
        ))}
      </div>

      {/* Counter badge (top-right, shows e.g. "2 / 4") */}
      <span
        className="
          absolute top-2 right-2 z-10
          text-[10px] font-semibold tracking-wider
          bg-black/60 text-white
          px-1.5 py-0.5
          pointer-events-none
        "
      >
        {current + 1} / {total}
      </span>
    </div>
  );
}
