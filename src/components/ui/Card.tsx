import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  surface?: "white" | "gray";
  interactive?: boolean;
  accentTop?: boolean;
}

/**
 * Reusable surface card with crisp borders, optional racing top stripe, and hover elevation.
 */
export function Card({
  surface = "white",
  interactive = false,
  accentTop = false,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden border border-brand-gray-border shadow-card transition-all duration-200",
        surface === "gray" ? "bg-brand-gray" : "bg-brand-white",
        interactive &&
          "hover:-translate-y-0.5 hover:border-brand-red/50 hover:shadow-card-hover",
        className
      )}
      {...props}
    >
      {accentTop && (
        <div className="flex h-1 w-full" aria-hidden="true">
          <span className="w-3/4 bg-brand-black" />
          <span className="w-1/4 bg-brand-red" />
        </div>
      )}
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-5 pt-5 pb-3", className)} {...props}>
      {children}
    </div>
  );
}

export function CardContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-5 py-3", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "border-t border-brand-gray-border/80 px-5 py-4 flex items-center justify-between gap-3",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
