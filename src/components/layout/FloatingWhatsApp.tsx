"use client";

import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/site-config";

/**
 * Persistent floating WhatsApp click-to-chat button visible on every public page.
 */
export function FloatingWhatsApp() {
  const href = buildWhatsAppUrl(
    "Hello S&H Auto Finder, I'm visiting your website and would like some assistance."
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with S&H Auto Finder on WhatsApp"
      className="fixed bottom-5 right-4 sm:right-6 z-40 inline-flex items-center gap-2 bg-brand-red px-4 py-3 text-brand-white shadow-card-hover transition-transform duration-200 hover:scale-105 hover:bg-brand-red-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-black focus-visible:ring-offset-2 clip-slant"
    >
      <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="font-display text-sm font-bold italic uppercase tracking-wider">
        WhatsApp
      </span>
    </a>
  );
}
