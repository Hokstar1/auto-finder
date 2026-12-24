/**
 * Central SEO constants and canonical URL helpers for the App Router.
 *
 * Canonical URLs always resolve to the production domain so previews and local
 * builds never emit `localhost` or preview URLs into metadata or sitemaps.
 */

const PRODUCTION_FALLBACK_URL = "https://shauto-finder.vercel.app";

function normalizeAbsoluteUrl(value: string): string | null {
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(trimmed)) return null;
  return trimmed;
}

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL
    ? normalizeAbsoluteUrl(process.env.NEXT_PUBLIC_SITE_URL)
    : null;

  if (configured && !/localhost|127\.0\.0\.1/i.test(configured)) {
    return configured;
  }

  // Set automatically by Vercel for every production and preview deployment.
  const vercelProductionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProductionUrl) {
    return `https://${vercelProductionUrl.replace(/^https?:\/\//i, "").replace(/\/+$/, "")}`;
  }

  return PRODUCTION_FALLBACK_URL;
}

export const SITE_URL = getSiteUrl();

export const SITE_TITLE = "S&H Auto Finder | Cars for Sale & Rent in The Gambia";

export const SITE_DESCRIPTION =
  "Find quality cars for sale and rent in The Gambia with S&H Auto Finder. Explore available vehicles, connect with sellers and find your next ride.";

export const DEFAULT_OG_IMAGE = {
  // Percent-encoded so crawlers never misinterpret the "&" in the logo filename.
  url: "/s%26h-logo.png",
  width: 1254,
  height: 1254,
  alt: "S&H Auto Finder logo",
} as const;

export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
