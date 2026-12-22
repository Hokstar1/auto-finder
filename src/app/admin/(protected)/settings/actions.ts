"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAdminActivity, requireAdmin } from "@/lib/admin-auth";
import type { TestimonialItem } from "@/types/database";

export interface SaveSiteSettingsInput {
  whatsapp_number: string;
  phone: string;
  email: string;
  address: string;
  opening_hours: string;
  social_links: {
    facebook: string;
    instagram: string;
    tiktok: string;
  };
  hero_text: {
    tagline: string;
    subtitle: string;
  };
  testimonials: TestimonialItem[];
  exchange_rates: {
    USD: number;
    EUR: number;
  };
}

/**
 * Updates global site configuration in `public.site_settings` (id = 1)
 * and revalidates public pages.
 */
export async function saveSiteSettingsAction(
  input: SaveSiteSettingsInput
): Promise<{ ok: boolean; error?: string }> {
  const admin = await requireAdmin();

  const whatsapp = input.whatsapp_number.replace(/\D/g, "");
  if (!whatsapp || whatsapp.length < 7) {
    return { ok: false, error: "Enter a valid WhatsApp number (digits only or with country code)." };
  }
  if (!input.phone.trim()) {
    return { ok: false, error: "Phone number is required." };
  }
  if (!input.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    return { ok: false, error: "Enter a valid contact email address." };
  }
  if (
    Number.isNaN(input.exchange_rates.USD) ||
    input.exchange_rates.USD <= 0 ||
    Number.isNaN(input.exchange_rates.EUR) ||
    input.exchange_rates.EUR <= 0
  ) {
    return { ok: false, error: "USD and EUR exchange rates must be positive numbers." };
  }

  const cleanTestimonials = input.testimonials
    .map((t) => ({
      name: t.name.trim(),
      location: t.location.trim(),
      quote: t.quote.trim(),
    }))
    .filter((t) => t.name && t.quote);

  const supabase = await createClient();
  const { error } = await supabase.from("site_settings").upsert(
    {
      id: 1,
      whatsapp_number: whatsapp,
      phone: input.phone.trim(),
      email: input.email.trim(),
      address: input.address.trim(),
      opening_hours: input.opening_hours.trim(),
      social_links: {
        facebook: input.social_links.facebook.trim(),
        instagram: input.social_links.instagram.trim(),
        tiktok: input.social_links.tiktok.trim(),
      },
      hero_text: {
        tagline: input.hero_text.tagline.trim(),
        subtitle: input.hero_text.subtitle.trim(),
      },
      testimonials: cleanTestimonials,
      exchange_rates: {
        USD: input.exchange_rates.USD,
        EUR: input.exchange_rates.EUR,
      },
    },
    { onConflict: "id" }
  );

  if (error) {
    return { ok: false, error: error.message };
  }

  await logAdminActivity({
    adminEmail: admin.email,
    action: "updated_site_settings",
    entity: "site_settings",
    entityId: "1",
  });

  revalidatePath("/");
  revalidatePath("/sale");
  revalidatePath("/rental");
  revalidatePath("/contact");
  revalidatePath("/admin/settings");

  return { ok: true };
}
