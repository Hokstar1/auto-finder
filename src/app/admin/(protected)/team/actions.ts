"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAdminActivity, requireSuperAdmin } from "@/lib/admin-auth";
import type { AdminRole, AdminUser } from "@/types/database";

export interface TeamActionResult {
  ok: boolean;
  error?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Adds a Gmail/Google account to the `admins` allowlist (Super Admin only).
 */
export async function addTeamMemberAction(input: {
  email: string;
  role: AdminRole;
}): Promise<TeamActionResult> {
  const actor = await requireSuperAdmin();
  const normalizedEmail = input.email.trim().toLowerCase();

  if (!EMAIL_REGEX.test(normalizedEmail)) {
    return { ok: false, error: "Please enter a valid Gmail or Google email address." };
  }

  if (input.role !== "staff" && input.role !== "super_admin") {
    return { ok: false, error: "Invalid role selected." };
  }

  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("admins")
    .select("id")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (existing) {
    return { ok: false, error: "That email address is already on the team allowlist." };
  }

  const { data: inserted, error } = await supabase
    .from("admins")
    .insert({
      email: normalizedEmail,
      role: input.role,
      added_by: actor.email,
    })
    .select("id")
    .single();

  if (error) {
    return { ok: false, error: error.message };
  }

  await logAdminActivity({
    adminEmail: actor.email,
    action: `added_admin (${input.role}): ${normalizedEmail}`,
    entity: "admins",
    entityId: inserted.id,
  });

  revalidatePath("/admin/team");
  return { ok: true };
}

/**
 * Updates an existing team member's role (Super Admin only).
 */
export async function updateTeamMemberRoleAction(input: {
  id: string;
  role: AdminRole;
}): Promise<TeamActionResult> {
  const actor = await requireSuperAdmin();

  if (input.role !== "staff" && input.role !== "super_admin") {
    return { ok: false, error: "Invalid role." };
  }

  const supabase = await createClient();
  const { data: target } = await supabase
    .from("admins")
    .select("id, email, role")
    .eq("id", input.id)
    .maybeSingle<Pick<AdminUser, "id" | "email" | "role">>();

  if (!target) {
    return { ok: false, error: "Team member not found." };
  }

  // Prevent demoting yourself or removing the final super_admin
  if (target.email === actor.email && input.role !== "super_admin") {
    return { ok: false, error: "You cannot demote your own Super Admin account." };
  }

  if (target.role === "super_admin" && input.role === "staff") {
    const { count } = await supabase
      .from("admins")
      .select("id", { count: "exact", head: true })
      .eq("role", "super_admin");

    if ((count ?? 0) <= 1) {
      return { ok: false, error: "At least one Super Admin must remain." };
    }
  }

  const { error } = await supabase
    .from("admins")
    .update({ role: input.role })
    .eq("id", input.id);

  if (error) {
    return { ok: false, error: error.message };
  }

  await logAdminActivity({
    adminEmail: actor.email,
    action: `updated_admin_role (${input.role}): ${target.email}`,
    entity: "admins",
    entityId: target.id,
  });

  revalidatePath("/admin/team");
  return { ok: true };
}

/**
 * Removes an email from the `admins` allowlist (Super Admin only).
 */
export async function removeTeamMemberAction(id: string): Promise<TeamActionResult> {
  const actor = await requireSuperAdmin();
  const supabase = await createClient();

  const { data: target } = await supabase
    .from("admins")
    .select("id, email, role")
    .eq("id", id)
    .maybeSingle<Pick<AdminUser, "id" | "email" | "role">>();

  if (!target) {
    return { ok: false, error: "Team member not found." };
  }

  if (target.email === actor.email) {
    return { ok: false, error: "You cannot remove your own active account." };
  }

  if (target.role === "super_admin") {
    const { count } = await supabase
      .from("admins")
      .select("id", { count: "exact", head: true })
      .eq("role", "super_admin");

    if ((count ?? 0) <= 1) {
      return { ok: false, error: "Cannot remove the last Super Admin." };
    }
  }

  const { error } = await supabase.from("admins").delete().eq("id", id);

  if (error) {
    return { ok: false, error: error.message };
  }

  await logAdminActivity({
    adminEmail: actor.email,
    action: `removed_admin: ${target.email}`,
    entity: "admins",
    entityId: target.id,
  });

  revalidatePath("/admin/team");
  return { ok: true };
}
