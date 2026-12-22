"use client";

import React from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "outline";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonStyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  slanted?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-red text-brand-white hover:bg-brand-red-dark active:bg-brand-black shadow-sm",
  secondary:
    "bg-brand-black text-brand-white hover:bg-brand-red active:bg-brand-red-dark shadow-sm",
  outline:
    "bg-transparent text-brand-black border-2 border-brand-black hover:border-brand-red hover:text-brand-red active:bg-brand-red active:text-brand-white",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-4 py-2 text-xs",
  md: "px-6 py-2.5 text-sm",
  lg: "px-8 py-3.5 text-base",
};

export function getButtonClasses({
  variant = "primary",
  size = "md",
  fullWidth = false,
  slanted = true,
  className,
}: ButtonStyleProps): string {
  return cn(
    "inline-flex items-center justify-center gap-2 font-display font-bold italic uppercase tracking-wider transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer",
    // Outline buttons keep rectangular corners so the 2px border is never clipped unevenly
    slanted && variant !== "outline" ? "clip-slant" : "rounded-sm",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth && "w-full",
    className
  );
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonStyleProps {
  isLoading?: boolean;
}

/**
 * Racing-inspired CTA button with primary (red), secondary (black), and outline variants.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      fullWidth = false,
      slanted = true,
      isLoading = false,
      disabled,
      className,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={getButtonClasses({ variant, size, fullWidth, slanted, className })}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export interface ButtonLinkProps extends ButtonStyleProps {
  href: string;
  children: React.ReactNode;
  external?: boolean;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  ariaLabel?: string;
}

/**
 * Link styled identically to Button for navigation and external WhatsApp/tel actions.
 */
export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  fullWidth = false,
  slanted = true,
  external = false,
  className,
  children,
  onClick,
  ariaLabel,
}: ButtonLinkProps) {
  const classes = getButtonClasses({ variant, size, fullWidth, slanted, className });

  if (external || href.startsWith("http") || href.startsWith("tel:") || href.startsWith("mailto:")) {
    return (
      <a
        href={href}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
        onClick={onClick}
        aria-label={ariaLabel}
        className={classes}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} onClick={onClick} aria-label={ariaLabel} className={classes}>
      {children}
    </Link>
  );
}
