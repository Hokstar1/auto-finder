import React from "react";
import { cn } from "@/lib/utils";

export interface RacingDividerProps {
  className?: string;
}

/**
 * Angled racing stripe divider echoing the bottom bars of the S&H Auto Finder logo.
 */
export function RacingDivider({ className }: RacingDividerProps) {
  return (
    <div
      className={cn("flex items-center gap-1.5 w-full overflow-hidden", className)}
      aria-hidden="true"
    >
      <span className="h-1.5 flex-1 bg-brand-black clip-slant-right" />
      <span className="h-1.5 w-4 -skew-x-12 bg-brand-black" />
      <span className="h-1.5 w-3 -skew-x-12 bg-brand-red" />
      <span className="h-1.5 w-2 -skew-x-12 bg-brand-red" />
      <span className="h-1.5 w-1 -skew-x-12 bg-brand-red/70" />
    </div>
  );
}
