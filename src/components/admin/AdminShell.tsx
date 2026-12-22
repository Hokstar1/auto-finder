"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Car,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Users,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { BrandLogo } from "@/components/layout";
import { cn } from "@/lib/utils";
import type { AdminUser } from "@/types/database";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  superAdminOnly?: boolean;
}

const ADMIN_NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Cars", href: "/admin/cars", icon: Car },
  { label: "Rental Requests", href: "/admin/rental-requests", icon: ClipboardList },
  { label: "Enquiries", href: "/admin/enquiries", icon: MessageSquare },
  { label: "Team Access", href: "/admin/team", icon: Users, superAdminOnly: true },
  { label: "Site Settings", href: "/admin/settings", icon: Settings },
  { label: "Activity Log", href: "/admin/activity-log", icon: Activity },
];

export interface AdminShellProps {
  admin: AdminUser;
  children: React.ReactNode;
}

/**
 * Shared Admin Dashboard shell with responsive sidebar, signed-in email/role, and logout.
 */
export function AdminShell({ admin, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const visibleItems = ADMIN_NAV_ITEMS.filter(
    (item) => !item.superAdminOnly || admin.role === "super_admin"
  );

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  async function handleLogout() {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-brand-black text-brand-white">
      {/* Brand header */}
      <div className="flex items-center gap-3 border-b border-brand-white/10 px-5 py-5">
        <BrandLogo size="sm" framed />
        <div className="min-w-0">
          <p className="font-display text-lg font-extrabold italic uppercase tracking-wide leading-none">
            S&amp;H <span className="text-brand-red">ADMIN</span>
          </p>
          <p className="mt-1 text-[11px] uppercase tracking-widest text-brand-white/60">
            Control Panel
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visibleItems.map((item) => {
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-colors border-l-4",
                isActive
                  ? "border-brand-red bg-brand-white/10 text-brand-white font-semibold"
                  : "border-transparent text-brand-white/75 hover:bg-brand-white/5 hover:text-brand-white"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  isActive ? "text-brand-red" : "text-brand-white/60"
                )}
              />
              <span className="font-display text-base italic uppercase tracking-wider">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Signed-in user & logout */}
      <div className="border-t border-brand-white/10 p-4 space-y-3">
        <div className="bg-brand-white/5 p-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-wider text-brand-white/60">
              Signed in as
            </span>
            <span
              className={cn(
                "clip-slant-sm px-2 py-0.5 font-display text-[11px] font-bold italic uppercase tracking-wider",
                admin.role === "super_admin"
                  ? "bg-brand-red text-brand-white"
                  : "bg-brand-white text-brand-black"
              )}
            >
              {admin.role === "super_admin" ? "Super Admin" : "Staff"}
            </span>
          </div>
          <p className="truncate text-xs font-medium text-brand-white" title={admin.email}>
            {admin.email}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="flex-1 inline-flex items-center justify-center gap-1.5 border border-brand-white/20 px-3 py-2 text-xs font-medium text-brand-white/80 hover:border-brand-white hover:text-brand-white transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="flex-1 inline-flex items-center justify-center gap-1.5 bg-brand-red px-3 py-2 font-display text-xs font-bold italic uppercase tracking-wider text-brand-white hover:bg-brand-red-dark transition-colors disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            {signingOut ? "Exiting..." : "Logout"}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-gray flex flex-col lg:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-brand-gray-border bg-brand-black px-4 py-3 text-brand-white lg:hidden">
        <div className="flex items-center gap-2.5">
          <BrandLogo size="sm" framed />
          <span className="font-display text-lg font-extrabold italic uppercase">
            S&amp;H <span className="text-brand-red">ADMIN</span>
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close admin menu" : "Open admin menu"}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center border border-brand-white/20 text-brand-white hover:border-brand-red hover:text-brand-red"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile sidebar drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-brand-black/60"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main content area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
