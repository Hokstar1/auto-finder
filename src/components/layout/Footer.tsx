import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import {
  NAV_LINKS,
  SITE_CONFIG,
  SOCIAL_LINKS,
  buildTelUrl,
  buildWhatsAppUrl,
} from "@/lib/site-config";

/**
 * Shared public site footer with official logo, quick links, Gambian contact details, and socials.
 */
export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-brand-black text-brand-white">
      {/* Top racing stripe border */}
      <div className="flex h-1.5 w-full" aria-hidden="true">
        <span className="w-1/3 bg-brand-red" />
        <span className="w-2/3 bg-brand-black border-t border-brand-white/15" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Summary */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <BrandLogo size="md" framed />
              <div>
                <p className="font-display text-xl font-extrabold italic uppercase tracking-wide text-brand-white">
                  S&amp;H <span className="text-brand-red">AUTO FINDER</span>
                </p>
                <p className="text-xs uppercase tracking-widest text-brand-white/70">
                  {SITE_CONFIG.tagline}
                </p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-brand-white/75">
              Connecting car buyers with verified sellers and providing dependable car rentals
              across {SITE_CONFIG.serviceAreas}.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-lg font-bold italic uppercase tracking-wider text-brand-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-2 text-brand-white/80 hover:text-brand-red transition-colors"
                  >
                    <span className="h-1.5 w-1.5 -skew-x-12 bg-brand-red" aria-hidden="true" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="font-display text-lg font-bold italic uppercase tracking-wider text-brand-white">
              Contact Us
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-brand-white/80">
              <li>
                <a
                  href={buildWhatsAppUrl("Hello S&H Auto Finder, I have an enquiry.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-brand-red transition-colors"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-brand-red" aria-hidden="true" />
                  <span>WhatsApp Chat</span>
                </a>
              </li>
              <li>
                <a
                  href={buildTelUrl()}
                  className="inline-flex items-center gap-2.5 hover:text-brand-red transition-colors"
                >
                  <Phone className="h-4 w-4 shrink-0 text-brand-red" aria-hidden="true" />
                  <span>{SITE_CONFIG.phoneNumber}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="inline-flex items-center gap-2.5 hover:text-brand-red transition-colors"
                >
                  <Mail className="h-4 w-4 shrink-0 text-brand-red" aria-hidden="true" />
                  <span>{SITE_CONFIG.email}</span>
                </a>
              </li>
              <li className="inline-flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-red" aria-hidden="true" />
                <span>{SITE_CONFIG.address}</span>
              </li>
            </ul>
          </div>

          {/* Socials & Hours */}
          <div>
            <h3 className="font-display text-lg font-bold italic uppercase tracking-wider text-brand-white">
              Follow &amp; Hours
            </h3>
            <p className="mt-4 text-sm text-brand-white/75">{SITE_CONFIG.openingHours}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`S&H Auto Finder on ${social.label}`}
                  className="clip-slant-sm border border-brand-white/25 px-3 py-1.5 font-display text-xs font-bold italic uppercase tracking-wider text-brand-white hover:border-brand-red hover:bg-brand-red transition-colors"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-brand-white/15 pt-6 text-xs text-brand-white/60 sm:flex-row">
          <p>
            &copy; {currentYear} {SITE_CONFIG.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy" className="hover:text-brand-red transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-brand-red transition-colors">
              Terms
            </Link>
            <span>{SITE_CONFIG.serviceAreas}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
