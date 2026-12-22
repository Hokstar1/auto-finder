import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin-auth";
import { AdminClientGuard } from "@/components/admin/AdminClientGuard";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: {
    default: "Admin Dashboard",
    template: "%s | S&H Admin",
  },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <AdminClientGuard initialAdmin={admin}>
      <AdminShell admin={admin}>{children}</AdminShell>
    </AdminClientGuard>
  );
}
