"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, MessageCircle, Phone, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { ButtonLink } from "@/components/ui";
import { NAV_LINKS, SITE_CONFIG, buildTelUrl, buildWhatsAppUrl } from "@/lib/site-config";
import { cn } from "@/lib/utils";

/**
 * Sticky responsive site header with official logo, navigation links,
 * red "WhatsApp Us" CTA button, and mobile hamburger menu.
 */
export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
    setIsHidden(false);
  }, [pathname]);

  // Smoothly hide navbar when scrolling away from the Home page hero
  useEffect(() => {
    if (pathname !== "/") {
      setIsHidden(false);
      return;
    }

    let lastY = window.scrollY;
    const handleScroll = () => {
      const currentY = window.scrollY;
      if (mobileMenuOpen) {
        setIsHidden(false);
        lastY = currentY;
        return;
      }

      if (currentY <= 80) {
        setIsHidden(false);
      } else if (currentY > lastY && currentY > 140) {
        // Scrolling down away from the hero -> hide navbar
        setIsHidden(true);
      } else if (currentY < lastY && currentY < window.innerHeight * 0.7) {
        // Returned near top/hero while scrolling up -> show navbar
        setIsHidden(false);
      }

      lastY = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname, mobileMenuOpen]);

  // Close mobile menu on Escape key
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const whatsappUrl = buildWhatsAppUrl(
    "Hello S&H Auto Finder, I would like to buy or rent a car."
  );

  return (
    <header
      className={cn(
        "fixed top-5 left-[20px] right-[20px] z-40 transition-all duration-300 ease-in-out",
        isHidden && "-translate-y-[140%] opacity-0 pointer-events-none"
      )}
    >
      <div className="mx-auto w-full max-w-7xl overflow-hidden border border-brand-gray-border bg-brand-white/95 backdrop-blur-md shadow-card-hover">
        {/* Top thin racing stripe accent */}
        <div className="flex h-1 w-full" aria-hidden="true">
          <span className="w-2/3 bg-brand-black" />
          <span className="w-1/3 bg-brand-red" />
        </div>

        <div className="flex h-16 sm:h-[72px] items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] px-4 sm:px-6 lg:px-8">
        {/* Brand Logo + Wordmark */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 justify-self-start focus-visible:outline-none"
          aria-label="S&H Auto Finder Home"
        >
          <BrandLogo size="md" priority />
          <div className="flex flex-col leading-none">
            <span className="font-display text-lg sm:text-xl font-extrabold italic tracking-wide text-brand-black group-hover:text-brand-red transition-colors">
              S&amp;H <span className="text-brand-red">AUTO FINDER</span>
            </span>
            <span className="text-[10px] sm:text-[11px] font-medium uppercase tracking-widest text-brand-muted">
              The Gambia
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative py-1 font-display text-base font-bold italic uppercase tracking-wider transition-colors",
                  isActive
                    ? "text-brand-red"
                    : "text-brand-black hover:text-brand-red"
                )}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-brand-red -skew-x-12"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right CTA + Mobile Hamburger */}
        <div className="flex items-center gap-3 justify-self-end">
          <div className="hidden md:block">
            <ButtonLink href={whatsappUrl} variant="primary" size="md" external>
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp Us
            </ButtonLink>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex md:hidden h-11 w-11 items-center justify-center border border-brand-black/15 bg-brand-white text-brand-black hover:border-brand-red hover:text-brand-red transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden border-t border-brand-gray-border bg-brand-white px-4 pb-6 pt-4 shadow-lg"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center justify-between px-3 py-3 font-display text-lg font-bold italic uppercase tracking-wider border-l-4 transition-colors",
                    isActive
                      ? "border-brand-red bg-brand-gray text-brand-red"
                      : "border-transparent text-brand-black hover:bg-brand-gray hover:text-brand-red"
                  )}
                >
                  <span>{item.label}</span>
                  <span
                    className={cn(
                      "h-2 w-2 -skew-x-12",
                      isActive ? "bg-brand-red" : "bg-brand-black/20"
                    )}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-brand-gray-border pt-4">
            <ButtonLink href={whatsappUrl} variant="primary" size="md" fullWidth external>
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp Us
            </ButtonLink>
            <ButtonLink
              href={buildTelUrl()}
              variant="outline"
              size="md"
              fullWidth
              external
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call {SITE_CONFIG.phoneNumber}
            </ButtonLink>
          </div>
        </div>
      )}
      </div>
    </header>
  );
}
