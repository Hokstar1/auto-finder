"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  size?: "sm" | "md" | "lg" | "xl";
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const SIZE_CLASSES: Record<NonNullable<ModalProps["size"]>, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

/**
 * Accessible modal dialog with Escape-key dismissal, scroll locking, and brand racing accent.
 */
export function Modal({
  isOpen,
  onClose,
  title,
  description,
  size = "md",
  children,
  footer,
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "modal-title" : undefined}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-brand-black/70 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Dialog panel */}
      <div
        className={cn(
          "relative z-10 w-full bg-brand-white border border-brand-black/15 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col",
          SIZE_CLASSES[size]
        )}
      >
        {/* Top racing accent bar */}
        <div className="flex h-1.5 w-full shrink-0" aria-hidden="true">
          <span className="w-3/4 bg-brand-black" />
          <span className="w-1/4 bg-brand-red" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-brand-gray-border px-5 py-4 shrink-0">
          <div>
            {title && (
              <h2
                id="modal-title"
                className="font-display text-2xl font-bold italic uppercase text-brand-black"
              >
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-1 text-sm text-brand-muted">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center text-brand-black hover:bg-brand-gray hover:text-brand-red transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-5 py-4 text-sm text-brand-black">
          {children}
        </div>

        {/* Optional footer */}
        {footer && (
          <div className="border-t border-brand-gray-border bg-brand-gray px-5 py-3.5 flex flex-wrap items-center justify-end gap-3 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
