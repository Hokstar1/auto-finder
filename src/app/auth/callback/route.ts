import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ensureInitialSuperAdmin, logAdminActivity } from "@/lib/admin-auth";

/**
 * Handles Google OAuth callback from Supabase, enforces the `admins` allowlist,
 * and signs out unauthorized accounts immediately.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const oauthError = searchParams.get("error");

  if (oauthError || !code) {
    return NextResponse.redirect(`${origin}/admin/login?error=oauth_failed`);
  }

  const supabase = await createClient();
  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

  if (exchangeError) {
    return NextResponse.redirect(`${origin}/admin/login?error=oauth_failed`);
  }

  // Bootstrap initial super admin from INITIAL_SUPER_ADMIN_EMAIL if needed
  await ensureInitialSuperAdmin();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const email = user?.email?.trim().toLowerCase();
  if (!email) {
    await supabase.auth.signOut();
    return NextResponse.redirect(`${origin}/admin/login?error=unauthorized`);
  }

  const { data: admin } = await supabase
    .from("admins")
    .select("id, email, role")
    .eq("email", email)
    .maybeSingle();

  if (!admin) {
    await supabase.auth.signOut();
    return NextResponse.redirect(`${origin}/admin/login?error=unauthorized`);
  }

  await logAdminActivity({
    adminEmail: admin.email,
    action: "admin_login",
    entity: "admins",
    entityId: admin.id,
  });

  return NextResponse.redirect(`${origin}/admin`);
}
