"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAdminActivity, requireAdmin } from "@/lib/admin-auth";
import type { RentalRequestStatus } from "@/types/database";

export interface RentalAdminActionResult {
  ok: boolean;
  error?: string;
}

const VALID_STATUSES: RentalRequestStatus[] = [
  "new",
  "contacted",
  "confirmed",
  "completed",
  "cancelled",
];

/**
 * Updates a rental request's status and automatically syncs the linked car's availability:
 * - confirming -> sets car status to 'rented'
 * - completing or cancelling -> returns car status to 'available'
 */
export async function updateRentalRequestStatusAction(input: {
  requestId: string;
  status: RentalRequestStatus;
}): Promise<RentalAdminActionResult> {
  const admin = await requireAdmin();

  if (!VALID_STATUSES.includes(input.status)) {
    return { ok: false, error: "Invalid rental request status." };
  }

  const supabase = await createClient();

  const { data: reqRow, error: fetchError } = await supabase
    .from("rental_requests")
    .select("id, car_id, customer_name, cars(title, slug)")
    .eq("id", input.requestId)
    .maybeSingle();

  if (fetchError || !reqRow) {
    return { ok: false, error: "Rental request not found." };
  }

  const { error: updateError } = await supabase
    .from("rental_requests")
    .update({ status: input.status })
    .eq("id", input.requestId);

  if (updateError) {
    return { ok: false, error: updateError.message };
  }

  // Sync linked car status based on booking lifecycle
  let carStatusSync: "rented" | "available" | null = null;
  if (input.status === "confirmed") {
    carStatusSync = "rented";
  } else if (input.status === "completed" || input.status === "cancelled") {
    carStatusSync = "available";
  }

  const linkedCar = Array.isArray(reqRow.cars) ? reqRow.cars[0] : reqRow.cars;

  if (carStatusSync && reqRow.car_id) {
    const { error: carError } = await supabase
      .from("cars")
      .update({ status: carStatusSync })
      .eq("id", reqRow.car_id);

    if (carError) {
      return { ok: false, error: `Request updated, but failed to update car status: ${carError.message}` };
    }
  }

  await logAdminActivity({
    adminEmail: admin.email,
    action: `rental_request_${input.status}: ${reqRow.customer_name}${
      carStatusSync ? ` (car -> ${carStatusSync})` : ""
    }`,
    entity: "rental_requests",
    entityId: reqRow.id,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/rental-requests");
  revalidatePath("/admin/cars");
  revalidatePath("/rental");
  if (linkedCar?.slug) {
    revalidatePath(`/cars/${linkedCar.slug}`);
  }

  return { ok: true };
}

/**
 * Saves private internal admin notes on a rental request.
 */
export async function saveRentalRequestNotesAction(input: {
  requestId: string;
  adminNotes: string;
}): Promise<RentalAdminActionResult> {
  const admin = await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase
    .from("rental_requests")
    .update({ admin_notes: input.adminNotes.trim() || null })
    .eq("id", input.requestId);

  if (error) {
    return { ok: false, error: error.message };
  }

  await logAdminActivity({
    adminEmail: admin.email,
    action: "updated_rental_request_notes",
    entity: "rental_requests",
    entityId: input.requestId,
  });

  revalidatePath("/admin/rental-requests");
  return { ok: true };
}
