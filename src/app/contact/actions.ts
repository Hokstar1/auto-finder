"use server";

import { createAnonClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendAdminNotificationEmail } from "@/lib/notifications";

export interface PublicFormResult {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
}

/**
 * Saves a general contact message to `public.enquiries` (`type = 'general'`).
 */
export async function submitContactEnquiryAction(input: {
  name: string;
  phone: string;
  email: string;
  message: string;
  honeypot?: string;
}): Promise<PublicFormResult> {
  if (input.honeypot && input.honeypot.trim().length > 0) {
    return { ok: true };
  }

  const limit = await checkRateLimit("contact_enquiry", 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return {
      ok: false,
      error: `Too many messages sent. Please wait ${Math.ceil(
        limit.retryAfterSeconds / 60
      )} minute(s) or chat on WhatsApp.`,
    };
  }

  const name = input.name.trim();
  const phone = input.phone.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  const fieldErrors: Record<string, string> = {};
  if (!name) fieldErrors.name = "Please enter your name.";
  if (!phone || phone.replace(/\D/g, "").length < 7) {
    fieldErrors.phone = "Enter a valid phone or WhatsApp number.";
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fieldErrors.email = "Enter a valid email address.";
  }
  if (!message) fieldErrors.message = "Please enter your message.";

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
  }

  const supabase = createAnonClient();
  const { error } = await supabase.from("enquiries").insert({
    name,
    phone,
    email: email || null,
    message,
    type: "general",
    status: "new",
  });

  if (error) {
    return { ok: false, error: "Could not send your message. Please try WhatsApp." };
  }

  await sendAdminNotificationEmail({
    subject: `New Contact Message from ${name}`,
    heading: "A new general enquiry was submitted via /contact.",
    lines: [
      { label: "Name", value: name },
      { label: "Phone / WhatsApp", value: phone },
      { label: "Email", value: email || "—" },
      { label: "Message", value: message },
    ],
  });

  return { ok: true };
}

/**
 * Saves a custom "Request a Car" sourcing submission to `public.enquiries` (`type = 'car_request'`).
 */
export async function submitCarRequestAction(input: {
  name: string;
  phone: string;
  email: string;
  wantedMake: string;
  wantedModel: string;
  yearFrom: string;
  yearTo: string;
  budgetGmd: string;
  color: string;
  notes: string;
  honeypot?: string;
}): Promise<PublicFormResult> {
  if (input.honeypot && input.honeypot.trim().length > 0) {
    return { ok: true };
  }

  const limit = await checkRateLimit("car_request", 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return {
      ok: false,
      error: `Too many requests submitted. Please wait ${Math.ceil(
        limit.retryAfterSeconds / 60
      )} minute(s) or chat on WhatsApp.`,
    };
  }

  const name = input.name.trim();
  const phone = input.phone.trim();
  const email = input.email.trim();
  const wantedMake = input.wantedMake.trim();
  const wantedModel = input.wantedModel.trim();
  const color = input.color.trim();
  const notes = input.notes.trim();

  const fieldErrors: Record<string, string> = {};
  if (!name) fieldErrors.name = "Please enter your name.";
  if (!phone || phone.replace(/\D/g, "").length < 7) {
    fieldErrors.phone = "Enter a valid phone or WhatsApp number.";
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fieldErrors.email = "Enter a valid email address.";
  }
  if (!wantedMake) fieldErrors.wantedMake = "Tell us the car make you want.";

  const parsedYearFrom = input.yearFrom.trim() ? Number(input.yearFrom) : null;
  const parsedYearTo = input.yearTo.trim() ? Number(input.yearTo) : null;
  const parsedBudget = input.budgetGmd.trim() ? Number(input.budgetGmd) : null;

  if (parsedYearFrom !== null && (Number.isNaN(parsedYearFrom) || parsedYearFrom < 1950)) {
    fieldErrors.yearFrom = "Enter a valid start year.";
  }
  if (parsedYearTo !== null && (Number.isNaN(parsedYearTo) || parsedYearTo < 1950)) {
    fieldErrors.yearTo = "Enter a valid end year.";
  }
  if (parsedYearFrom !== null && parsedYearTo !== null && parsedYearTo < parsedYearFrom) {
    fieldErrors.yearTo = "End year cannot be earlier than start year.";
  }
  if (parsedBudget !== null && (Number.isNaN(parsedBudget) || parsedBudget <= 0)) {
    fieldErrors.budgetGmd = "Enter a valid GMD budget.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
  }

  const combinedMessage = [
    color ? `Preferred color: ${color}` : null,
    notes || null,
  ]
    .filter(Boolean)
    .join("\n");

  const supabase = createAnonClient();
  const { error } = await supabase.from("enquiries").insert({
    name,
    phone,
    email: email || null,
    type: "car_request",
    wanted_make: wantedMake,
    wanted_model: wantedModel || null,
    wanted_year_from: parsedYearFrom,
    wanted_year_to: parsedYearTo,
    wanted_budget: parsedBudget,
    message: combinedMessage || null,
    status: "new",
  });

  if (error) {
    return { ok: false, error: "Could not submit your request. Please try WhatsApp." };
  }

  await sendAdminNotificationEmail({
    subject: `New Car Request: ${wantedMake} ${wantedModel}`.trim(),
    heading: "A buyer submitted a custom Request a Car form.",
    lines: [
      { label: "Name", value: name },
      { label: "Phone / WhatsApp", value: phone },
      { label: "Email", value: email || "—" },
      { label: "Wanted Vehicle", value: `${wantedMake} ${wantedModel}`.trim() },
      {
        label: "Year Range",
        value: `${parsedYearFrom ?? "Any"} – ${parsedYearTo ?? "Any"}`,
      },
      {
        label: "Budget (GMD)",
        value: parsedBudget ? `GMD ${parsedBudget.toLocaleString()}` : "Flexible",
      },
      { label: "Preferred Color", value: color || "Any" },
      { label: "Notes", value: notes || "—" },
    ],
  });

  return { ok: true };
}
