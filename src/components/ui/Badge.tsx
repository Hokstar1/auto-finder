import React from "react";
import { cn } from "@/lib/utils";

export type CarStatus = "available" | "reserved" | "sold" | "rented";

export interface BadgeProps {
  status: CarStatus;
  className?: string;
}

const STATUS_STYLES: Record<CarStatus, { label: string; classes: string }> = {
  available: {
    label: "Available",
    classes: "bg-brand-black text-brand-white",
  },
  reserved: {
    label: "Reserved",
    classes: "bg-brand-gray text-brand-black border border-brand-black/25",
  },
  sold: {
    label: "Sold",
    classes: "bg-brand-red text-brand-white",
  },
  rented: {
    label: "Rented",
    classes: "bg-brand-red text-brand-white",
  },
};

/**
 * Status badge for vehicles (Available, Reserved, Sold, Rented) using brand colors.
 */
export function Badge({ status, className }: BadgeProps) {
  const { label, classes } = STATUS_STYLES[status];

  return (
    <span
      className={cn(
        "clip-slant-sm inline-flex items-center px-3 py-1 font-display text-xs font-bold italic uppercase tracking-wider",
        classes,
        className
      )}
    >
      {label}
    </span>
  );
}
