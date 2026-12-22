"use server";

import { createAnonClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { getTodayIsoDate, parseIsoDateUtc } from "@/lib/rental-calc";
import { sendAdminNotificationEmail } from "@/lib/notifications";

export interface SubmitRentalRequestInput {
  carId: string;
  customerName: string;
  phone: string;
  email: string;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  message: string;
  honeypot?: string;
}

export interface SubmitRentalRequestResult {
  ok: boolean;
  requestId?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}

/**
 * Validates and persists a customer rental request to `public.rental_requests`
 * with honeypot spam check, IP rate limiting, and strict date validation.
 */
export async function submitRentalRequestAction(
  input: SubmitRentalRequestInput
): Promise<SubmitRentalRequestResult> {
  // 1. Honeypot spam protection
  if (input.honeypot && input.honeypot.trim().length > 0) {
    return { ok: true };
  }

  // 2. Rate limiting (5 requests per 15 minutes per IP)
  const limit = await checkRateLimit("rental_request", 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return {
      ok: false,
      error: `Too many rental requests submitted. Please wait ${Math.ceil(
        limit.retryAfterSeconds / 60
      )} minute(s) or contact us on WhatsApp.`,
    };
  }

  // 3. Field & Date validation
  const fieldErrors: Record<string, string> = {};
  const customerName = input.customerName.trim();
  const phone = input.phone.trim();
  const email = input.email.trim();
  const pickupLocation = input.pickupLocation.trim();
  const message = input.message.trim();

  if (!customerName) {
    fieldErrors.customerName = "Your full name is required.";
  }

  if (!phone || phone.replace(/\D/g, "").length < 7) {
    fieldErrors.phone = "Enter a valid phone or WhatsApp number.";
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fieldErrors.email = "Enter a valid email address.";
  }

  const pickupUtc = parseIsoDateUtc(input.pickupDate);
  const returnUtc = parseIsoDateUtc(input.returnDate);
  const todayUtc = parseIsoDateUtc(getTodayIsoDate())!;

  if (pickupUtc === null) {
    fieldErrors.pickupDate = "Select a valid pickup date.";
  } else if (pickupUtc < todayUtc) {
    fieldErrors.pickupDate = "Pickup date cannot be in the past.";
  }

  if (returnUtc === null) {
    fieldErrors.returnDate = "Select a valid return date.";
  } else if (pickupUtc !== null && returnUtc < pickupUtc) {
    fieldErrors.returnDate = "Return date cannot be before pickup date.";
  }

  if (!pickupLocation) {
    fieldErrors.pickupLocation = "Please specify a pickup location.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  // 4. Verify car exists, is published for rental, and is not currently rented
  const supabase = createAnonClient();
  const { data: car, error: carError } = await supabase
    .from("cars")
    .select("id, title, listing_type, is_published, status")
    .eq("id", input.carId)
    .maybeSingle();

  if (carError || !car || !car.is_published || car.listing_type !== "rental") {
    return {
      ok: false,
      error: "This rental vehicle is currently unavailable.",
    };
  }

  if (car.status === "rented") {
    return {
      ok: false,
      error: "This vehicle is currently rented.",
    };
  }

  // 5. Insert rental request (public INSERT permitted by Step 2 RLS)
  const { data: inserted, error: insertError } = await supabase
    .from("rental_requests")
    .insert({
      car_id: car.id,
      customer_name: customerName,
      phone,
      email: email || null,
      pickup_date: input.pickupDate,
      return_date: input.returnDate,
      pickup_location: pickupLocation,
      message: message || null,
      status: "new",
    })
    .select("id")
    .single();

  if (insertError || !inserted) {
    return {
      ok: false,
      error: "Could not save your rental request. Please try WhatsApp.",
    };
  }

  await sendAdminNotificationEmail({
    subject: `New Rental Request: ${car.title}`,
    heading: "A new customer rental request has been submitted.",
    lines: [
      { label: "Vehicle", value: car.title },
      { label: "Customer", value: customerName },
      { label: "Phone / WhatsApp", value: phone },
      { label: "Email", value: email || "—" },
      { label: "Pickup Date", value: input.pickupDate },
      { label: "Return Date", value: input.returnDate },
      { label: "Pickup Location", value: pickupLocation },
      { label: "Message", value: message || "—" },
    ],
  });

  return { ok: true, requestId: inserted.id };
}
