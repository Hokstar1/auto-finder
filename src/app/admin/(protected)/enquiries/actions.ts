"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAdminActivity, requireAdmin } from "@/lib/admin-auth";
import type { EnquiryStatus } from "@/types/database";

const VALID_STATUSES: EnquiryStatus[] = ["new", "contacted", "closed"];

/**
 * Updates an enquiry status (`new`, `contacted`, `closed`).
 */
export async function updateEnquiryStatusAction(input: {
  id: string;
  status: EnquiryStatus;
}): Promise<{ ok: boolean; error?: string }> {
  const admin = await requireAdmin();

  if (!VALID_STATUSES.includes(input.status)) {
    return { ok: false, error: "Invalid enquiry status." };
  }

  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("enquiries")
    .update({ status: input.status })
    .eq("id", input.id)
    .select("name")
    .single();

  if (error) {
    return { ok: false, error: error.message };
  }

  await logAdminActivity({
    adminEmail: admin.email,
    action: `enquiry_${input.status}: ${row.name}`,
    entity: "enquiries",
    entityId: input.id,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/enquiries");
  return { ok: true };
}
