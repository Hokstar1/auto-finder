"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { AdminUser } from "@/types/database";

export interface AdminClientGuardProps {
  initialAdmin: AdminUser;
  children: React.ReactNode;
}

/**
 * Client-side protection for all /admin routes.
 * Re-validates the session and allowlist on mount and auth state changes.
 */
export function AdminClientGuard({ initialAdmin, children }: AdminClientGuardProps) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    async function verifyAccess() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user?.email) {
        router.replace("/admin/login");
        return;
      }

      const { data: admin } = await supabase
        .from("admins")
        .select("role")
        .eq("email", user.email.trim().toLowerCase())
        .maybeSingle<{ role: AdminUser["role"] }>();

      if (!active) return;

      if (!admin) {
        await supabase.auth.signOut();
        router.replace("/admin/login?error=unauthorized");
        return;
      }

      if (pathname.startsWith("/admin/team") && admin.role !== "super_admin") {
        router.replace("/admin?denied=team");
      }
    }

    verifyAccess();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        router.replace("/admin/login");
      } else if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
        verifyAccess();
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [pathname, router, initialAdmin.email]);

  return <>{children}</>;
}
