"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAdminActivity, requireAdmin } from "@/lib/admin-auth";
import { generateCarSlug } from "@/lib/car-constants";
import type { CarCondition, CarStatus, ListingType } from "@/types/database";

export interface CarImageInput {
  image_url: string;
  sort_order: number;
}

export interface SaveCarInput {
  id?: string;
  title: string;
  slug: string;
  listing_type: ListingType;
  make: string;
  model: string;
  year: number;
  color: string;
  mileage: number | null;
  fuel_type: string;
  transmission: string;
  engine_size: string;
  body_type: string;
  condition: CarCondition;
  location: string;
  description: string;
  features: string[];
  sale_price: number | null;
  rental_price_day: number | null;
  rental_price_week: number | null;
  rental_price_month: number | null;
  status: CarStatus;
  is_featured: boolean;
  is_published: boolean;
  cover_image_url: string | null;
  images: CarImageInput[];
  removedStorageUrls?: string[];
}

export interface SaveCarResult {
  ok: boolean;
  carId?: string;
  slug?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}

export interface SimpleActionResult {
  ok: boolean;
  error?: string;
}

const STORAGE_PUBLIC_MARKER = "/storage/v1/object/public/car-images/";

function extractStoragePath(url: string): string | null {
  const idx = url.indexOf(STORAGE_PUBLIC_MARKER);
  if (idx === -1) return null;
  return decodeURIComponent(url.slice(idx + STORAGE_PUBLIC_MARKER.length));
}

function validateCarInput(input: SaveCarInput): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.title.trim()) errors.title = "Vehicle title is required.";
  if (!input.make.trim()) errors.make = "Make is required.";
  if (!input.model.trim()) errors.model = "Model is required.";

  const cleanSlug = generateCarSlug(input.slug || input.title);
  if (!cleanSlug) errors.slug = "A valid URL slug is required.";

  const currentMaxYear = new Date().getFullYear() + 1;
  if (!Number.isInteger(input.year) || input.year < 1950 || input.year > currentMaxYear) {
    errors.year = `Enter a valid year between 1950 and ${currentMaxYear}.`;
  }

  if (input.mileage !== null && (Number.isNaN(input.mileage) || input.mileage < 0)) {
    errors.mileage = "Mileage cannot be negative.";
  }

  if (input.listing_type === "sale") {
    if (input.sale_price === null || Number.isNaN(input.sale_price) || input.sale_price <= 0) {
      errors.sale_price = "Enter a valid GMD sale price greater than 0.";
    }
  } else {
    if (
      input.rental_price_day === null ||
      Number.isNaN(input.rental_price_day) ||
      input.rental_price_day <= 0
    ) {
      errors.rental_price_day = "Enter a valid daily rental rate in GMD.";
    }
    if (input.rental_price_week !== null && input.rental_price_week < 0) {
      errors.rental_price_week = "Weekly rate cannot be negative.";
    }
    if (input.rental_price_month !== null && input.rental_price_month < 0) {
      errors.rental_price_month = "Monthly rate cannot be negative.";
    }
  }

  return errors;
}

function revalidateCarPaths() {
  revalidatePath("/admin/cars");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/sale");
  revalidatePath("/rental");
}

/**
 * Creates or updates a car listing along with its ordered gallery images.
 */
export async function saveCarAction(input: SaveCarInput): Promise<SaveCarResult> {
  const admin = await requireAdmin();
  const fieldErrors = validateCarInput(input);

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Please fix the highlighted validation errors.",
      fieldErrors,
    };
  }

  const supabase = await createClient();
  const cleanSlug = generateCarSlug(input.slug || input.title);

  // Check slug uniqueness excluding the current car when editing
  let slugQuery = supabase.from("cars").select("id").eq("slug", cleanSlug);
  if (input.id) {
    slugQuery = slugQuery.neq("id", input.id);
  }
  const { data: conflictingCar } = await slugQuery.maybeSingle();

  if (conflictingCar) {
    return {
      ok: false,
      error: "This URL slug is already used by another vehicle.",
      fieldErrors: { slug: "Slug already in use. Please modify it or regenerate." },
    };
  }

  const orderedImages = [...input.images]
    .filter((img) => Boolean(img.image_url?.trim()))
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img, idx) => ({
      image_url: img.image_url.trim(),
      sort_order: idx,
    }));

  const resolvedCover =
    input.cover_image_url &&
    orderedImages.some((img) => img.image_url === input.cover_image_url)
      ? input.cover_image_url
      : orderedImages[0]?.image_url ?? null;

  const isSale = input.listing_type === "sale";

  const carPayload = {
    title: input.title.trim(),
    slug: cleanSlug,
    listing_type: input.listing_type,
    make: input.make.trim(),
    model: input.model.trim(),
    year: input.year,
    color: input.color.trim() || null,
    mileage: input.mileage,
    fuel_type: input.fuel_type.trim() || null,
    transmission: input.transmission.trim() || null,
    engine_size: input.engine_size.trim() || null,
    body_type: input.body_type.trim() || null,
    condition: input.condition,
    location: input.location.trim() || null,
    description: input.description.trim() || null,
    features: Array.from(new Set(input.features.map((f) => f.trim()).filter(Boolean))),
    sale_price: isSale ? input.sale_price : null,
    rental_price_day: isSale ? null : input.rental_price_day,
    rental_price_week: isSale ? null : input.rental_price_week,
    rental_price_month: isSale ? null : input.rental_price_month,
    status: input.status,
    is_featured: input.is_featured,
    is_published: input.is_published,
    cover_image_url: resolvedCover,
  };

  let carId = input.id;

  if (carId) {
    const { error: updateError } = await supabase
      .from("cars")
      .update(carPayload)
      .eq("id", carId);

    if (updateError) {
      return { ok: false, error: updateError.message };
    }
  } else {
    const { data: insertedCar, error: insertError } = await supabase
      .from("cars")
      .insert({
        ...carPayload,
        created_by: admin.email,
      })
      .select("id")
      .single();

    if (insertError || !insertedCar) {
      return { ok: false, error: insertError?.message || "Failed to create car." };
    }
    carId = insertedCar.id;
  }

  // Sync car_images rows cleanly
  const { error: deleteImgsError } = await supabase
    .from("car_images")
    .delete()
    .eq("car_id", carId);

  if (deleteImgsError) {
    return { ok: false, error: deleteImgsError.message };
  }

  if (orderedImages.length > 0) {
    const { error: insertImgsError } = await supabase.from("car_images").insert(
      orderedImages.map((img) => ({
        car_id: carId,
        image_url: img.image_url,
        sort_order: img.sort_order,
      }))
    );

    if (insertImgsError) {
      return { ok: false, error: insertImgsError.message };
    }
  }

  // Delete any removed storage objects from `car-images` bucket
  if (input.removedStorageUrls && input.removedStorageUrls.length > 0) {
    const pathsToRemove = input.removedStorageUrls
      .map(extractStoragePath)
      .filter((p): p is string => Boolean(p));

    if (pathsToRemove.length > 0) {
      await supabase.storage.from("car-images").remove(pathsToRemove);
    }
  }

  await logAdminActivity({
    adminEmail: admin.email,
    action: input.id
      ? `updated_car: ${carPayload.title} (${carPayload.is_published ? "published" : "draft"})`
      : `added_car: ${carPayload.title} (${carPayload.is_published ? "published" : "draft"})`,
    entity: "cars",
    entityId: carId,
  });

  revalidateCarPaths();
  return { ok: true, carId, slug: cleanSlug };
}

/**
 * Toggles a vehicle between Published and Draft.
 */
export async function toggleCarPublishedAction(
  id: string,
  isPublished: boolean
): Promise<SimpleActionResult> {
  const admin = await requireAdmin();
  const supabase = await createClient();

  const { data: car, error } = await supabase
    .from("cars")
    .update({ is_published: isPublished })
    .eq("id", id)
    .select("title")
    .single();

  if (error) return { ok: false, error: error.message };

  await logAdminActivity({
    adminEmail: admin.email,
    action: `${isPublished ? "published" : "unpublished"}_car: ${car.title}`,
    entity: "cars",
    entityId: id,
  });

  revalidateCarPaths();
  return { ok: true };
}

/**
 * Toggles whether a vehicle is Featured on the home page.
 */
export async function toggleCarFeaturedAction(
  id: string,
  isFeatured: boolean
): Promise<SimpleActionResult> {
  const admin = await requireAdmin();
  const supabase = await createClient();

  const { data: car, error } = await supabase
    .from("cars")
    .update({ is_featured: isFeatured })
    .eq("id", id)
    .select("title")
    .single();

  if (error) return { ok: false, error: error.message };

  await logAdminActivity({
    adminEmail: admin.email,
    action: `${isFeatured ? "featured" : "unfeatured"}_car: ${car.title}`,
    entity: "cars",
    entityId: id,
  });

  revalidateCarPaths();
  return { ok: true };
}

/**
 * Updates vehicle availability status (available, reserved, sold, rented).
 */
export async function updateCarStatusAction(
  id: string,
  status: CarStatus
): Promise<SimpleActionResult> {
  const admin = await requireAdmin();
  const supabase = await createClient();

  const { data: car, error } = await supabase
    .from("cars")
    .update({ status })
    .eq("id", id)
    .select("title")
    .single();

  if (error) return { ok: false, error: error.message };

  await logAdminActivity({
    adminEmail: admin.email,
    action: `changed_car_status (${status}): ${car.title}`,
    entity: "cars",
    entityId: id,
  });

  revalidateCarPaths();
  return { ok: true };
}

/**
 * Duplicates a car listing (and its image references) as an unpublished Draft.
 */
export async function duplicateCarAction(id: string): Promise<SimpleActionResult> {
  const admin = await requireAdmin();
  const supabase = await createClient();

  const { data: source, error: fetchError } = await supabase
    .from("cars")
    .select("*, car_images(image_url, sort_order)")
    .eq("id", id)
    .single();

  if (fetchError || !source) {
    return { ok: false, error: fetchError?.message || "Source car not found." };
  }

  const copyTitle = `${source.title} (Copy)`;
  const copySlug = `${source.slug}-copy-${Date.now().toString(36).slice(-4)}`;

  const { data: created, error: insertError } = await supabase
    .from("cars")
    .insert({
      title: copyTitle,
      slug: copySlug,
      listing_type: source.listing_type,
      make: source.make,
      model: source.model,
      year: source.year,
      color: source.color,
      mileage: source.mileage,
      fuel_type: source.fuel_type,
      transmission: source.transmission,
      engine_size: source.engine_size,
      body_type: source.body_type,
      condition: source.condition,
      location: source.location,
      description: source.description,
      features: source.features ?? [],
      sale_price: source.sale_price,
      rental_price_day: source.rental_price_day,
      rental_price_week: source.rental_price_week,
      rental_price_month: source.rental_price_month,
      status: "available",
      is_featured: false,
      is_published: false,
      cover_image_url: source.cover_image_url,
      created_by: admin.email,
    })
    .select("id")
    .single();

  if (insertError || !created) {
    return { ok: false, error: insertError?.message || "Failed to duplicate car." };
  }

  const sourceImages = (source.car_images ?? []) as CarImageInput[];
  if (sourceImages.length > 0) {
    await supabase.from("car_images").insert(
      sourceImages.map((img) => ({
        car_id: created.id,
        image_url: img.image_url,
        sort_order: img.sort_order,
      }))
    );
  }

  await logAdminActivity({
    adminEmail: admin.email,
    action: `duplicated_car: ${copyTitle}`,
    entity: "cars",
    entityId: created.id,
  });

  revalidateCarPaths();
  return { ok: true };
}

/**
 * Deletes a car listing, cleans up its storage images, and records an activity log entry.
 */
export async function deleteCarAction(id: string): Promise<SimpleActionResult> {
  const admin = await requireAdmin();
  const supabase = await createClient();

  const { data: target, error: fetchError } = await supabase
    .from("cars")
    .select("title, cover_image_url, car_images(image_url)")
    .eq("id", id)
    .single();

  if (fetchError || !target) {
    return { ok: false, error: fetchError?.message || "Car not found." };
  }

  const { error: deleteError } = await supabase.from("cars").delete().eq("id", id);
  if (deleteError) {
    return { ok: false, error: deleteError.message };
  }

  // Clean up storage objects only if no other car (e.g. a duplicate) still references them
  const candidateUrls = new Set<string>();
  if (target.cover_image_url) candidateUrls.add(target.cover_image_url);
  for (const img of (target.car_images ?? []) as { image_url: string }[]) {
    candidateUrls.add(img.image_url);
  }

  if (candidateUrls.size > 0) {
    const urlsList = Array.from(candidateUrls);
    const { data: remainingRefs } = await supabase
      .from("car_images")
      .select("image_url")
      .in("image_url", urlsList);

    const stillUsed = new Set((remainingRefs ?? []).map((r) => r.image_url));
    const pathsToDelete = urlsList
      .filter((u) => !stillUsed.has(u))
      .map(extractStoragePath)
      .filter((p): p is string => Boolean(p));

    if (pathsToDelete.length > 0) {
      await supabase.storage.from("car-images").remove(pathsToDelete);
    }
  }

  await logAdminActivity({
    adminEmail: admin.email,
    action: `deleted_car: ${target.title}`,
    entity: "cars",
    entityId: id,
  });

  revalidateCarPaths();
  return { ok: true };
}
