import { createAnonClient } from "@/lib/supabase/server";
import { SITE_CONFIG } from "@/lib/site-config";
import type { Car, CarWithImages, ListingType, SiteSettings } from "@/types/database";

const FALLBACK_SITE_SETTINGS: SiteSettings = {
  id: 1,
  whatsapp_number: SITE_CONFIG.whatsappNumber,
  phone: SITE_CONFIG.phoneNumber,
  email: SITE_CONFIG.email,
  address: SITE_CONFIG.address,
  opening_hours: SITE_CONFIG.openingHours,
  social_links: {
    facebook: "https://facebook.com",
    instagram: "https://instagram.com",
    tiktok: "https://tiktok.com",
  },
  hero_text: {
    tagline: SITE_CONFIG.tagline,
    subtitle:
      "Trusted car sourcing, verified vehicles for sale, and reliable car rentals across Banjul, Serrekunda, and Brikama.",
  },
  testimonials: [
    {
      name: "Modou Lamin S.",
      location: "Serrekunda",
      quote:
        "S&H Auto Finder inspected three cars before recommending my Toyota RAV4. Transparent pricing and smooth transfer paperwork.",
    },
    {
      name: "Fatou B.",
      location: "Banjul / UK Diaspora",
      quote:
        "Arranged a family SUV from abroad via WhatsApp. Clear videos, honest condition report, and ready on arrival.",
    },
    {
      name: "Ebrima J.",
      location: "Brikama",
      quote:
        "Rented a clean sedan for a week of business meetings. Delivered on time in Kololi with zero hassle.",
    },
  ],
  exchange_rates: { USD: 0.014, EUR: 0.013 },
  updated_at: new Date(0).toISOString(),
};

/**
 * Fetches global site settings from Supabase with safe fallback defaults.
 */
export async function getPublicSiteSettings(): Promise<SiteSettings> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return FALLBACK_SITE_SETTINGS;
  }

  try {
    const supabase = createAnonClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle<SiteSettings>();

    if (error || !data) {
      return FALLBACK_SITE_SETTINGS;
    }

    return data;
  } catch {
    return FALLBACK_SITE_SETTINGS;
  }
}

/**
 * Fetches published featured vehicles from Supabase for the Home page.
 */
export async function getFeaturedCars(limit = 6): Promise<Car[]> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return [];
  }

  try {
    const supabase = createAnonClient();
    const { data, error } = await supabase
      .from("cars")
      .select("*")
      .eq("is_published", true)
      .eq("is_featured", true)
      .order("updated_at", { ascending: false })
      .limit(limit);

    if (error) {
      return [];
    }

    return (data ?? []) as Car[];
  } catch {
    return [];
  }
}

/**
 * Fetches distinct car makes among published listings for quick search filters.
 */
export async function getPublishedCarMakes(): Promise<string[]> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return ["Toyota", "Mercedes-Benz", "Hyundai", "Kia"];
  }

  try {
    const supabase = createAnonClient();
    const { data, error } = await supabase
      .from("cars")
      .select("make")
      .eq("is_published", true);

    if (error || !data) {
      return [];
    }

    const makes = Array.from(
      new Set(data.map((row) => row.make?.trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    return makes;
  } catch {
    return [];
  }
}

/**
 * Fetches all published vehicles for a given listing type ('sale' or 'rental').
 */
export async function getPublishedCarsByType(
  listingType: ListingType
): Promise<Car[]> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return [];
  }

  try {
    const supabase = createAnonClient();
    const { data, error } = await supabase
      .from("cars")
      .select("*")
      .eq("is_published", true)
      .eq("listing_type", listingType)
      .order("created_at", { ascending: false });

    if (error || !data) {
      return [];
    }

    return data as Car[];
  } catch {
    return [];
  }
}

/**
 * Fetches a single published vehicle by slug along with its ordered gallery images.
 */
export async function getPublishedCarBySlug(
  slug: string
): Promise<CarWithImages | null> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return null;
  }

  try {
    const supabase = createAnonClient();
    const { data, error } = await supabase
      .from("cars")
      .select("*, car_images(id, car_id, image_url, sort_order)")
      .eq("is_published", true)
      .eq("slug", slug)
      .maybeSingle<CarWithImages>();

    if (error || !data) {
      return null;
    }

    const sortedImages = [...(data.car_images ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    );

    return {
      ...data,
      car_images: sortedImages,
    };
  } catch {
    return null;
  }
}

/**
 * Fetches up to 3 similar published vehicles matching listing type and prioritizing same make or body type.
 */
export async function getSimilarPublishedCars(
  car: Car,
  limit = 3
): Promise<Car[]> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return [];
  }

  try {
    const supabase = createAnonClient();
    const { data, error } = await supabase
      .from("cars")
      .select("*")
      .eq("is_published", true)
      .eq("listing_type", car.listing_type)
      .neq("id", car.id)
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(12);

    if (error || !data) {
      return [];
    }

    const candidates = data as Car[];
    const scored = candidates
      .map((item) => {
        let score = 0;
        if (item.make.toLowerCase() === car.make.toLowerCase()) score += 2;
        if (
          item.body_type &&
          car.body_type &&
          item.body_type.toLowerCase() === car.body_type.toLowerCase()
        ) {
          score += 1;
        }
        return { item, score };
      })
      .sort((a, b) => b.score - a.score);

    return scored.slice(0, limit).map((s) => s.item);
  } catch {
    return [];
  }
}
