import { redirect } from "next/navigation";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import type { AdminUser } from "@/types/database";

/**
 * Seeds initial Super Admin account(s) from INITIAL_SUPER_ADMIN_EMAIL (supports comma-separated emails)
 * if they are not already present in `public.admins`. Requires SUPABASE_SERVICE_ROLE_KEY on the server.
 */
export async function ensureInitialSuperAdmin(): Promise<void> {
  const rawEmails = process.env.INITIAL_SUPER_ADMIN_EMAIL;
  const hasServerSecret = Boolean(
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
  );
  if (!rawEmails || !hasServerSecret) {
    return;
  }

  const emails = Array.from(
    new Set(
      rawEmails
        .split(",")
        .map((e) => e.trim().toLowerCase())
        .filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))
    )
  );

  if (emails.length === 0) {
    return;
  }

  try {
    const serviceClient = createServiceRoleClient();
    await serviceClient.from("admins").upsert(
      emails.map((email) => ({
        email,
        role: "super_admin",
        added_by: "env:INITIAL_SUPER_ADMIN_EMAIL",
      })),
      { onConflict: "email", ignoreDuplicates: true }
    );
  } catch (err) {
    console.error("Failed to bootstrap initial super admin(s):", err);
  }
}

/**
 * Verifies the current authenticated user is in the `admins` allowlist.
 * Returns null if unauthenticated or not listed in `admins`.
 */
export async function getAuthorizedAdmin(): Promise<AdminUser | null> {
  await ensureInitialSuperAdmin();

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user?.email) {
    return null;
  }

  const normalizedEmail = user.email.trim().toLowerCase();
  const { data: admin, error: adminError } = await supabase
    .from("admins")
    .select("id, email, role, added_by, created_at")
    .eq("email", normalizedEmail)
    .maybeSingle<AdminUser>();

  if (adminError || !admin) {
    return null;
  }

  return admin;
}

/**
 * Server guard for all /admin routes and actions.
 * Signs out unauthorized users and redirects to /admin/login.
 */
export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAuthorizedAdmin();

  if (!admin) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      await supabase.auth.signOut();
      redirect("/admin/login?error=unauthorized");
    }

    redirect("/admin/login");
  }

  return admin;
}

/**
 * Server guard for Super Admin-only pages and actions (e.g., Team Access).
 */
export async function requireSuperAdmin(): Promise<AdminUser> {
  const admin = await requireAdmin();

  if (admin.role !== "super_admin") {
    redirect("/admin?denied=team");
  }

  return admin;
}

/**
 * Records an admin audit entry in `activity_log`.
 */
export async function logAdminActivity(params: {
  adminEmail: string;
  action: string;
  entity: string;
  entityId?: string | null;
}): Promise<void> {
  const supabase = await createClient();
  await supabase.from("activity_log").insert({
    admin_email: params.adminEmail.toLowerCase(),
    action: params.action,
    entity: params.entity,
    entity_id: params.entityId ?? null,
  });
}
