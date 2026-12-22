import { requireAdmin } from "@/lib/admin-auth";
import { createClient } from "@/lib/supabase/server";
import { CarsListManager } from "@/components/admin/CarsListManager";
import type { Car } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminCarsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data: cars } = await supabase
    .from("cars")
    .select("*")
    .order("created_at", { ascending: false });

  return <CarsListManager cars={(cars ?? []) as Car[]} />;
}
