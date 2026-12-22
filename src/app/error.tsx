"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button, ButtonLink, SectionTag } from "@/components/ui";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error boundary caught:", error);
  }, [error]);

  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-brand-gray px-4 py-16">
      <div className="max-w-lg border border-brand-gray-border bg-brand-white p-8 text-center shadow-card space-y-4">
        <AlertTriangle className="mx-auto h-10 w-10 text-brand-red" aria-hidden="true" />
        <SectionTag tone="red">Something Went Wrong</SectionTag>
        <h1 className="font-display text-3xl font-extrabold italic uppercase text-brand-black">
          Unable to Load Page
        </h1>
        <p className="text-sm text-brand-muted">
          A temporary issue occurred while loading this page. Please try again or reach us
          directly on WhatsApp.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button variant="primary" size="md" onClick={reset}>
            Try Again
          </Button>
          <ButtonLink href="/" variant="outline" size="md">
            Go Home
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
