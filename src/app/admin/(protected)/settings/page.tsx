import { requireAdmin } from "@/lib/admin-auth";
import { getPublicSiteSettings } from "@/lib/public-data";
import { SiteSettingsForm } from "@/components/admin/SiteSettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAdmin();
  const settings = await getPublicSiteSettings();

  return <SiteSettingsForm initialSettings={settings} />;
}
