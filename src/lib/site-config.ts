/**
 * Public site configuration sourced from environment variables.
 * Never store secrets or private credentials in this file.
 */
export const SITE_CONFIG = {
  name: "S&H Auto Finder",
  shortName: "S&H",
  tagline: "Find It. Drive It. Love It",
  description:
    "Trusted car agent service in The Gambia connecting buyers with verified sellers and offering reliable car rentals across Banjul, Serrekunda, and Brikama.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2205027721").replace(/\D/g, ""),
  phoneNumber: process.env.NEXT_PUBLIC_PHONE_NUMBER || "+220-835027721",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "shauto36@gmail.com",
  address: process.env.NEXT_PUBLIC_BUSINESS_ADDRESS || "Kairaba Avenue, Serrekunda, The Gambia",
  serviceAreas: "Banjul, Serrekunda, Brikama & surroundings",
  openingHours: "Mon - Sat: 8:30 AM - 6:30 PM",
} as const;

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Sale", href: "/sale" },
  { label: "Rental", href: "/rental" },
  { label: "Contact", href: "/contact" },
] as const;

export const SOCIAL_LINKS = [
  { label: "Facebook", href: "https://facebook.com", handle: "@shautofinder" },
  { label: "Instagram", href: "https://www.instagram.com/sh_auto4?hvrq=MWVseDF5MXo5dXZybQ==", handle: "@sh_auto4" },
  { label: "TikTok", href: "https://www.tiktok.com/@sh_auto4?_r=1&_t=ZS-9CS6fvhvp9I", handle: "@sh_auto4" },
] as const;

/**
 * Builds a wa.me click-to-chat URL with an optional prefilled message.
 */
export function buildWhatsAppUrl(
  message = "Hello S&H Auto Finder, I would like to enquire about a vehicle."
): string {
  const digits = SITE_CONFIG.whatsappNumber;
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${digits}?text=${encodedMessage}`;
}

/**
 * Builds a tel: click-to-call URI from the configured phone number.
 */
export function buildTelUrl(phone = SITE_CONFIG.phoneNumber): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
