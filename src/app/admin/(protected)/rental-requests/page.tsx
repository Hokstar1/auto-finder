import { requireAdmin } from "@/lib/admin-auth";
import { createClient } from "@/lib/supabase/server";
import {
  RentalRequestsManager,
  type RentalRequestRow,
} from "@/components/admin/RentalRequestsManager";

export const dynamic = "force-dynamic";

export default async function AdminRentalRequestsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from("rental_requests")
    .select(
      "id, car_id, customer_name, phone, email, pickup_date, return_date, pickup_location, message, status, admin_notes, created_at, cars(title, slug, status)"
    )
    .order("created_at", { ascending: false });

  const rows: RentalRequestRow[] = (data ?? []).map((row) => {
    const car = Array.isArray(row.cars) ? row.cars[0] : row.cars;
    return {
      id: row.id,
      car_id: row.car_id,
      customer_name: row.customer_name,
      phone: row.phone,
      email: row.email,
      pickup_date: row.pickup_date,
      return_date: row.return_date,
      pickup_location: row.pickup_location,
      message: row.message,
      status: row.status,
      admin_notes: row.admin_notes,
      created_at: row.created_at,
      car_title: car?.title ?? "Unknown Vehicle",
      car_slug: car?.slug ?? null,
      car_status: car?.status ?? null,
    };
  });

  return <RentalRequestsManager requests={rows} />;
}
