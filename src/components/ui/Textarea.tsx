"use client";

import React, { useId } from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

/**
 * Accessible multi-line textarea styled consistently with Input and Select.
 */
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helperText, id, className, required, rows = 4, ...props }, ref) => {
    const generatedId = useId();
    const textareaId = id || generatedId;
    const errorId = `${textareaId}-error`;
    const helperId = `${textareaId}-helper`;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-sm font-semibold text-brand-black"
          >
            {label}
            {required && (
              <span className="ml-1 text-brand-red" aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={cn(
            "w-full bg-brand-white px-3.5 py-2.5 text-sm text-brand-black placeholder:text-brand-muted/70 border transition-colors duration-150 focus:outline-none focus:ring-2 resize-y",
            error
              ? "border-brand-red focus:border-brand-red focus:ring-brand-red/25"
              : "border-brand-black/25 hover:border-brand-black focus:border-brand-black focus:ring-brand-red/20",
            "disabled:cursor-not-allowed disabled:bg-brand-gray disabled:opacity-60",
            className
          )}
          {...props}
        />
        {error && (
          <p id={errorId} role="alert" className="text-xs font-medium text-brand-red">
            {error}
          </p>
        )}
        {!error && helperText && (
          <p id={helperId} className="text-xs text-brand-muted">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";
