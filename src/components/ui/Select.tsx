"use client";

import React, { useId } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options?: SelectOption[];
  placeholder?: string;
}

/**
 * Accessible dropdown select with custom chevron and brand error/focus styling.
 */
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      error,
      helperText,
      options,
      placeholder,
      id,
      className,
      required,
      children,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const selectId = id || generatedId;
    const errorId = `${selectId}-error`;
    const helperId = `${selectId}-helper`;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={selectId}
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
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={cn(
              "w-full min-h-[44px] appearance-none bg-brand-white pl-3.5 pr-10 py-2.5 text-sm text-brand-black border transition-colors duration-150 focus:outline-none focus:ring-2",
              error
                ? "border-brand-red focus:border-brand-red focus:ring-brand-red/25"
                : "border-brand-black/25 hover:border-brand-black focus:border-brand-black focus:ring-brand-red/20",
              "disabled:cursor-not-allowed disabled:bg-brand-gray disabled:opacity-60",
              className
            )}
            {...props}
          >
            {placeholder && (
              <option value="" disabled={required}>
                {placeholder}
              </option>
            )}
            {options
              ? options.map((opt) => (
                  <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                    {opt.label}
                  </option>
                ))
              : children}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-black/70"
            aria-hidden="true"
          />
        </div>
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
Select.displayName = "Select";
