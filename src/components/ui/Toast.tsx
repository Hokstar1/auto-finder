"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastVariant = "success" | "error" | "info";

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  durationMs?: number;
}

interface ToastItem extends Required<Pick<ToastInput, "title" | "variant">> {
  id: string;
  description?: string;
}

interface ToastContextValue {
  toast: (input: ToastInput) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

/**
 * Provides global toast notifications with racing-accent styling.
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    ({ title, description, variant = "info", durationMs = 4500 }: ToastInput) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);

      if (durationMs > 0) {
        window.setTimeout(() => {
          dismiss(id);
        }, durationMs);
      }
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed bottom-20 right-4 left-4 sm:left-auto sm:w-96 z-50 flex flex-col gap-2.5"
      >
        {toasts.map((item) => (
          <ToastCard key={item.id} item={item} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastCard({
  item,
  onDismiss,
}: {
  item: ToastItem;
  onDismiss: (id: string) => void;
}) {
  const isError = item.variant === "error";
  const isSuccess = item.variant === "success";

  return (
    <div
      role="status"
      className={cn(
        "pointer-events-auto relative flex items-start gap-3 bg-brand-white border border-brand-black/15 p-4 shadow-card-hover overflow-hidden"
      )}
    >
      {/* Left accent stripe */}
      <span
        className={cn(
          "absolute left-0 top-0 bottom-0 w-1.5",
          isError ? "bg-brand-red" : "bg-brand-black"
        )}
        aria-hidden="true"
      />
      <div className="pl-2 pt-0.5 shrink-0">
        {isError ? (
          <AlertCircle className="h-5 w-5 text-brand-red" aria-hidden="true" />
        ) : isSuccess ? (
          <CheckCircle2 className="h-5 w-5 text-brand-black" aria-hidden="true" />
        ) : (
          <Info className="h-5 w-5 text-brand-black" aria-hidden="true" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-display text-base font-bold italic uppercase text-brand-black leading-tight">
          {item.title}
        </p>
        {item.description && (
          <p className="mt-1 text-xs text-brand-muted leading-relaxed">
            {item.description}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label="Dismiss notification"
        className="shrink-0 p-1 text-brand-muted hover:text-brand-red transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

/**
 * Hook to trigger toast notifications from client components.
 */
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
