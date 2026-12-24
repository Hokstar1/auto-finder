import type { MetadataRoute } from "next";
import { createAnonClient } from "@/lib/supabase/server";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_URL;
  const now = new Date();

  // Only routes that actually exist on the public site.
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/sale`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/rental`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/terms`, changeFrequency: "yearly", priority: 0.3 },
  ];

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
  ) {
    return staticRoutes;
  }

  try {
    const supabase = createAnonClient();
    const { data: cars } = await supabase
      .from("cars")
      .select("slug, updated_at")
      .eq("is_published", true);

    const carRoutes: MetadataRoute.Sitemap = (cars ?? []).map((car) => ({
      url: `${baseUrl}/cars/${car.slug}`,
      lastModified: car.updated_at ? new Date(car.updated_at) : now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    return [...staticRoutes, ...carRoutes];
  } catch {
    return staticRoutes;
  }
}
