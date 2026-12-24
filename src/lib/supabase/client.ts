import { createBrowserClient } from "@supabase/ssr";

/**
 * Short-lived marker used only to recognize a Google OAuth code that Supabase
 * delivered to the site root (Site URL fallback) instead of /auth/callback.
 */
export const OAUTH_PENDING_STORAGE_KEY = "sh_oauth_pending";

/**
 * Creates a Supabase client for use in Client Components.
 * Uses only public anon credentials governed by Row-Level Security.
 */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables."
    );
  }

  return createBrowserClient(url, anonKey);
}
