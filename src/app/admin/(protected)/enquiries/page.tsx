import { requireAdmin } from "@/lib/admin-auth";
import { createClient } from "@/lib/supabase/server";
import {
  EnquiriesManager,
  type EnquiryRow,
} from "@/components/admin/EnquiriesManager";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from("enquiries")
    .select(
      "id, car_id, name, phone, email, message, type, wanted_make, wanted_model, wanted_budget, wanted_year_from, wanted_year_to, status, created_at, cars(title)"
    )
    .order("created_at", { ascending: false });

  const rows: EnquiryRow[] = (data ?? []).map((row) => {
    const car = Array.isArray(row.cars) ? row.cars[0] : row.cars;
    return {
      id: row.id,
      car_id: row.car_id,
      name: row.name,
      phone: row.phone,
      email: row.email,
      message: row.message,
      type: row.type,
      wanted_make: row.wanted_make,
      wanted_model: row.wanted_model,
      wanted_budget: row.wanted_budget,
      wanted_year_from: row.wanted_year_from,
      wanted_year_to: row.wanted_year_to,
      status: row.status,
      created_at: row.created_at,
      car_title: car?.title ?? null,
    };
  });

  return <EnquiriesManager enquiries={rows} />;
}
