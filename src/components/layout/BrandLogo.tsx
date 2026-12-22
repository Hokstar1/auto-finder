"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

export interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  framed?: boolean;
  priority?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps["size"]>, string> = {
  sm: "h-11 w-11",
  md: "h-14 w-14",
  lg: "h-20 w-20",
};

/**
 * Official S&H Auto Finder logo component.
 * Serves `/s&h-logo.png` from `public/` (so builds never fail on relative imports)
 * and falls back cleanly to a crisp brand mark if the PNG isn't in `public/` yet.
 */
export function BrandLogo({
  size = "md",
  framed = false,
  priority = false,
  className,
}: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-brand-white",
        framed && "p-1.5 ring-1 ring-brand-white/20 shadow-sm",
        SIZE_CLASSES[size],
        className
      )}
    >
      {!imgFailed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/s&h-logo.png"
          alt="S&H Auto Finder official logo"
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain"
        />
      ) : (
        <span className="font-display text-lg font-extrabold italic tracking-tight text-brand-black">
          S<span className="text-brand-red">&amp;H</span>
        </span>
      )}
    </span>
  );
}
