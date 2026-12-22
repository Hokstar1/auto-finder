import { requireSuperAdmin } from "@/lib/admin-auth";
import { createClient } from "@/lib/supabase/server";
import { TeamAccessManager } from "@/components/admin/TeamAccessManager";
import { SectionTag } from "@/components/ui";
import type { AdminUser } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function TeamAccessPage() {
  const actor = await requireSuperAdmin();
  const supabase = await createClient();

  const { data: members } = await supabase
    .from("admins")
    .select("id, email, role, added_by, created_at")
    .order("created_at", { ascending: true });

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <SectionTag tone="red">Super Admin Only</SectionTag>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold italic uppercase text-brand-black">
          Team <span className="text-brand-red">Access</span>
        </h1>
        <p className="text-sm text-brand-muted">
          Control which Google / Gmail accounts can sign in to the S&amp;H Auto Finder Admin
          Dashboard.
        </p>
      </div>

      <TeamAccessManager
        currentAdminEmail={actor.email}
        members={(members ?? []) as AdminUser[]}
      />
    </div>
  );
}
