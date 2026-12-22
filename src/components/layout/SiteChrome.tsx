"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Header, Footer, FloatingWhatsApp } from "@/components/layout";

/**
 * Wraps the app and hides public navigation chrome on /admin and /auth routes.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminOrAuth =
    pathname.startsWith("/admin") || pathname.startsWith("/auth");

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
