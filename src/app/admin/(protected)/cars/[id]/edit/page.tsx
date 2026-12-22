import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { createClient } from "@/lib/supabase/server";
import { CarForm } from "@/components/admin/CarForm";
import type { CarWithImages } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function EditAdminCarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const supabase = await createClient();
  const { data: car, error } = await supabase
    .from("cars")
    .select("*, car_images(id, car_id, image_url, sort_order)")
    .eq("id", id)
    .maybeSingle<CarWithImages>();

  if (error || !car) {
    notFound();
  }

  return <CarForm initialCar={car} />;
}
