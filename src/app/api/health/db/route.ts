import { NextResponse } from "next/server";
import { createAnonClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * Step 2 verification endpoint:
 * 1. Confirms seeded published cars appear via the public anon client.
 * 2. Confirms Row-Level Security blocks public writes to `cars`.
 * 3. Confirms the `car-images` storage bucket is accessible.
 */
export async function GET() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
  ) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local",
      },
      { status: 503 }
    );
  }

  try {
    const supabase = createAnonClient();

    // 1. Read published cars as an unauthenticated public client
    const { data: cars, error: carsError } = await supabase
      .from("cars")
      .select("id, title, slug, listing_type, status, sale_price, rental_price_day")
      .order("listing_type", { ascending: true })
      .order("created_at", { ascending: true });

    if (carsError) {
      return NextResponse.json(
        { ok: false, step: "read_cars", error: carsError.message },
        { status: 500 }
      );
    }

    // 2. Verify public anon client CANNOT write to `cars` (RLS enforcement test)
    const { error: writeError } = await supabase.from("cars").insert({
      title: "RLS Unauthorized Write Test",
      slug: `rls-test-${Date.now()}`,
      listing_type: "sale",
      make: "Test",
      model: "Test",
      year: 2020,
      is_published: false,
    });

    const rlsBlockedPublicWrite = Boolean(writeError);

    // 3. Verify `car-images` bucket exists
    const { error: bucketError } = await supabase.storage.from("car-images").list("", {
      limit: 1,
    });

    const saleCars = (cars ?? []).filter((c) => c.listing_type === "sale");
    const rentalCars = (cars ?? []).filter((c) => c.listing_type === "rental");

    const ok =
      (cars?.length ?? 0) >= 6 &&
      saleCars.length >= 3 &&
      rentalCars.length >= 3 &&
      rlsBlockedPublicWrite &&
      !bucketError;

    return NextResponse.json(
      {
        ok,
        seedData: {
          totalPublishedCars: cars?.length ?? 0,
          saleCarsCount: saleCars.length,
          rentalCarsCount: rentalCars.length,
          cars: cars ?? [],
        },
        security: {
          rlsBlockedPublicWrite,
          writeErrorMessage: writeError?.message ?? null,
        },
        storage: {
          carImagesBucketAccessible: !bucketError,
          bucketError: bucketError?.message ?? null,
        },
      },
      { status: ok ? 200 : 500 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown database error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
