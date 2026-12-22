import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthorizedAdmin } from "@/lib/admin-auth";
import { AdminLoginCard } from "@/components/admin/AdminLoginCard";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const admin = await getAuthorizedAdmin();

  if (admin) {
    redirect("/admin");
  }

  return <AdminLoginCard errorType={params.error} />;
}
