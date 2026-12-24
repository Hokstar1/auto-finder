"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import { OAUTH_PENDING_STORAGE_KEY } from "@/lib/supabase/client";
import { Header, Footer, FloatingWhatsApp } from "@/components/layout";

/**
 * Wraps the app and hides public navigation chrome on /admin and /auth routes.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminOrAuth =
    pathname.startsWith("/admin") || pathname.startsWith("/auth");

  // If Supabase falls back to its configured Site URL (the homepage) after
  // Google sign-in, forward the authorization code to the real callback route.
  // Codes are only relayed after a sign-in initiated on this tab, and the
  // callback still performs the PKCE exchange and admins allowlist check.
  useEffect(() => {
    if (isAdminOrAuth) return;

    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    if (!code || params.has("error")) return;

    try {
      if (window.sessionStorage.getItem(OAUTH_PENDING_STORAGE_KEY) !== "1") {
        return;
      }
      window.sessionStorage.removeItem(OAUTH_PENDING_STORAGE_KEY);
    } catch {
      return;
    }

    window.location.replace(`/auth/callback?code=${encodeURIComponent(code)}`);
  }, [isAdminOrAuth, pathname]);

  if (isAdminOrAuth) {
    return <>{children}</>;
  }

  const isHome = pathname === "/";

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className={isHome ? "flex-1" : "flex-1 pt-[96px] sm:pt-[104px]"}>
        {children}
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
