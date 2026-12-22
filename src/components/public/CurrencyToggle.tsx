"use client";

import React from "react";
import type { DisplayCurrency } from "@/lib/currency";
import { cn } from "@/lib/utils";

export interface CurrencyToggleProps {
  value: DisplayCurrency;
  onChange: (currency: DisplayCurrency) => void;
  className?: string;
}

const CURRENCIES: DisplayCurrency[] = ["GMD", "USD", "EUR"];

/**
 * Compact currency switcher for local GMD and diaspora USD/EUR buyers.
 */
export function CurrencyToggle({ value, onChange, className }: CurrencyToggleProps) {
  return (
    <div
      role="group"
      aria-label="Display currency"
      className={cn(
        "inline-flex items-center border border-brand-black/20 bg-brand-white p-0.5",
        className
      )}
    >
      {CURRENCIES.map((code) => {
        const active = value === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => onChange(code)}
            aria-pressed={active}
            className={cn(
              "px-3 py-1.5 font-display text-xs font-bold italic uppercase tracking-wider transition-colors",
              active
                ? "bg-brand-red text-brand-white"
                : "text-brand-black hover:text-brand-red"
            )}
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}
