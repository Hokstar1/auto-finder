import { requireAdmin } from "@/lib/admin-auth";
import { CarForm } from "@/components/admin/CarForm";

export const dynamic = "force-dynamic";

export default async function NewAdminCarPage() {
  await requireAdmin();
  return <CarForm />;
}
