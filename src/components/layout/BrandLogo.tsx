"use client";

import React, { useState } from "react";
import Image from "next/image";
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

const SIZE_PIXELS: Record<NonNullable<BrandLogoProps["size"]>, number> = {
  sm: 44,
  md: 56,
  lg: 80,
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
        <Image
          src="/s&h-logo.png"
          alt="S&H Auto Finder official logo"
          width={SIZE_PIXELS[size]}
          height={SIZE_PIXELS[size]}
          priority={priority}
          loading={priority ? undefined : "lazy"}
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
