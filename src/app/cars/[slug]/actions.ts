"use server";

import { createAnonClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendAdminNotificationEmail } from "@/lib/notifications";

export interface SubmitEnquiryInput {
  carId: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  honeypot?: string;
}

export interface SubmitEnquiryResult {
  ok: boolean;
  error?: string;
}

/**
 * Saves a public vehicle enquiry into `public.enquiries` with honeypot spam check.
 */
export async function submitCarEnquiryAction(
  input: SubmitEnquiryInput
): Promise<SubmitEnquiryResult> {
  // Honeypot trap: silently succeed for automated bots
  if (input.honeypot && input.honeypot.trim().length > 0) {
    return { ok: true };
  }

  // Rate limit public enquiries (5 per 15 minutes per IP)
  const limit = await checkRateLimit("car_enquiry", 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return {
      ok: false,
      error: `Too many enquiries sent. Please wait ${Math.ceil(
        limit.retryAfterSeconds / 60
      )} minute(s) or contact us on WhatsApp.`,
    };
  }

  const name = input.name.trim();
  const phone = input.phone.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  if (!name) {
    return { ok: false, error: "Please enter your name." };
  }
  if (!phone || phone.replace(/\D/g, "").length < 7) {
    return { ok: false, error: "Please enter a valid phone or WhatsApp number." };
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (!message) {
    return { ok: false, error: "Please enter a short message." };
  }

  const supabase = createAnonClient();
  const { error } = await supabase.from("enquiries").insert({
    car_id: input.carId || null,
    name,
    phone,
    email: email || null,
    message,
    type: "general",
    status: "new",
  });

  if (error) {
    return { ok: false, error: "Could not send your enquiry right now. Please try WhatsApp." };
  }

  await sendAdminNotificationEmail({
    subject: `New Vehicle Enquiry from ${name}`,
    heading: "A new vehicle enquiry has been submitted.",
    lines: [
      { label: "Name", value: name },
      { label: "Phone / WhatsApp", value: phone },
      { label: "Email", value: email || "—" },
      { label: "Message", value: message },
    ],
  });

  return { ok: true };
}
