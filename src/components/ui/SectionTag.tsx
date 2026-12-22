import React from "react";
import { cn } from "@/lib/utils";

export interface SectionTagProps {
  children: React.ReactNode;
  tone?: "dark" | "red";
  className?: string;
}

/**
 * Slanted racing section tag echoing the S&H Auto Finder banner and trailing stripes.
 */
export function SectionTag({ children, tone = "dark", className }: SectionTagProps) {
  const isRed = tone === "red";

  return (
    <div className={cn("inline-flex items-center gap-1.5 select-none", className)}>
      <span
        className={cn(
          "clip-slant inline-flex items-center px-4 py-1 font-display text-xs font-bold italic uppercase tracking-widest text-brand-white",
          isRed ? "bg-brand-red" : "bg-brand-black"
        )}
      >
        {children}
      </span>
      {/* Trailing angled racing stripes mirroring the official logo */}
      <span className="flex items-center gap-1" aria-hidden="true">
        <span
          className={cn(
            "h-5 w-1.5 -skew-x-12",
            isRed ? "bg-brand-black" : "bg-brand-red"
          )}
        />
        <span
          className={cn(
            "h-5 w-1 -skew-x-12",
            isRed ? "bg-brand-black/70" : "bg-brand-red/75"
          )}
        />
        <span
          className={cn(
            "h-5 w-0.5 -skew-x-12",
            isRed ? "bg-brand-black/40" : "bg-brand-red/50"
          )}
        />
      </span>
    </div>
  );
}
