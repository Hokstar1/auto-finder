"use client";

import React, { useMemo, useState, useTransition } from "react";
import { CalendarCheck2, CheckCircle2, ClockAlert, MessageCircle, Send } from "lucide-react";
import { submitRentalRequestAction } from "@/app/cars/[slug]/rental-actions";
import { formatVehiclePrice, type DisplayCurrency } from "@/lib/currency";
import {
  calculateRentalEstimate,
  getTodayIsoDate,
  parseIsoDateUtc,
} from "@/lib/rental-calc";
import {
  Button,
  ButtonLink,
  Card,
  CardContent,
  CardHeader,
  Input,
  SectionTag,
  Select,
  Textarea,
  useToast,
} from "@/components/ui";
import type { Car, ExchangeRates } from "@/types/database";

export interface RentalRequestFormProps {
  car: Car;
  currency: DisplayCurrency;
  exchangeRates: ExchangeRates;
  whatsappNumber: string;
  carPageUrl: string;
}

const PICKUP_LOCATION_OPTIONS = [
  { value: "Banjul International Airport (BJL)", label: "Banjul International Airport (BJL)" },
  { value: "Serrekunda", label: "Serrekunda (Kairaba Ave / Westfield)" },
  { value: "Kololi / Senegambia", label: "Kololi / Senegambia" },
  { value: "Bijilo", label: "Bijilo" },
  { value: "Banjul", label: "Banjul" },
  { value: "Brikama", label: "Brikama" },
  { value: "Other", label: "Other Location in The Gambia" },
];

/**
 * Rental booking request form displayed on rental car detail pages.
 * Hides the form and displays "Currently rented." when status === 'rented'.
 */
export function RentalRequestForm({
  car,
  currency,
  exchangeRates,
  whatsappNumber,
  carPageUrl,
}: RentalRequestFormProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const today = getTodayIsoDate();
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pickupDate, setPickupDate] = useState(today);
  const [returnDate, setReturnDate] = useState("");
  const [pickupSelect, setPickupSelect] = useState(
    "Banjul International Airport (BJL)"
  );
  const [customLocation, setCustomLocation] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedSummary, setConfirmedSummary] = useState<{
    customerName: string;
    phone: string;
    pickupDate: string;
    returnDate: string;
    pickupLocation: string;
    estimateText: string;
  } | null>(null);

  const resolvedLocation =
    pickupSelect === "Other" ? customLocation.trim() : pickupSelect;

  const estimate = useMemo(
    () =>
      calculateRentalEstimate({
        pickupDate,
        returnDate,
        dayRate: car.rental_price_day,
        weekRate: car.rental_price_week,
        monthRate: car.rental_price_month,
      }),
    [
      pickupDate,
      returnDate,
      car.rental_price_day,
      car.rental_price_week,
      car.rental_price_month,
    ]
  );

  // Hide the form completely if the car is currently rented
  if (car.status === "rented") {
    const waDigits = whatsappNumber.replace(/\D/g, "");
    const nextAvailHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
      `Hello S&H Auto Finder, I saw that ${car.title} (${carPageUrl}) is currently rented. When will it be available next?`
    )}`;

    return (
      <Card surface="white" accentTop className="p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-brand-red text-brand-white clip-slant-sm">
            <ClockAlert className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <SectionTag tone="red">Unavailable</SectionTag>
            <h2 className="font-display text-2xl font-extrabold italic uppercase text-brand-black">
              Currently rented.
            </h2>
            <p className="text-sm text-brand-muted">
              This vehicle is currently out with a client. Message us on WhatsApp to check
              when it returns or to reserve a similar rental car.
            </p>
          </div>
        </div>
        <ButtonLink href={nextAvailHref} variant="primary" size="md" external>
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Ask Next Available Dates on WhatsApp
        </ButtonLink>
      </Card>
    );
  }

  // Confirmed state after successful submission
  if (confirmedSummary) {
    const waDigits = whatsappNumber.replace(/\D/g, "");
    const waMessage = [
      `Hello S&H Auto Finder, I just submitted a Request to Rent:`,
      `Vehicle: ${car.title}`,
      `Link: ${carPageUrl}`,
      `Name: ${confirmedSummary.customerName}`,
      `Phone: ${confirmedSummary.phone}`,
      `Pickup Date: ${confirmedSummary.pickupDate}`,
      `Return Date: ${confirmedSummary.returnDate}`,
      `Pickup Location: ${confirmedSummary.pickupLocation}`,
      `Estimated Total: ${confirmedSummary.estimateText} (estimate only)`,
    ].join("\n");

    const waContinueHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
      waMessage
    )}`;

    return (
      <Card surface="white" accentTop className="p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-7 w-7 shrink-0 text-brand-red"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <SectionTag tone="red">Request Received</SectionTag>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold italic uppercase text-brand-black">
              Rental Request Submitted
            </h2>
            <p className="text-sm text-brand-muted">
              Thank you, <strong className="text-brand-black">{confirmedSummary.customerName}</strong>.
              Our team will confirm availability and final pricing shortly.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 border border-brand-gray-border bg-brand-gray p-4 text-sm sm:grid-cols-2">
          <div>
            <span className="text-xs text-brand-muted">Vehicle</span>
            <p className="font-semibold text-brand-black">{car.title}</p>
          </div>
          <div>
            <span className="text-xs text-brand-muted">Pickup Location</span>
            <p className="font-semibold text-brand-black">
              {confirmedSummary.pickupLocation}
            </p>
          </div>
          <div>
            <span className="text-xs text-brand-muted">Pickup &rarr; Return</span>
            <p className="font-semibold text-brand-black">
              {confirmedSummary.pickupDate} &rarr; {confirmedSummary.returnDate}
            </p>
          </div>
          <div>
            <span className="text-xs text-brand-muted">Estimated Total</span>
            <p className="font-display text-lg font-bold italic text-brand-red">
              {confirmedSummary.estimateText}
            </p>
            <p className="text-[11px] text-brand-muted">
              Estimate only, final price confirmed by S&amp;H.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <ButtonLink href={waContinueHref} variant="primary" size="lg" external>
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            Continue on WhatsApp
          </ButtonLink>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => setConfirmedSummary(null)}
          >
            Submit Another Request
          </Button>
        </div>
      </Card>
    );
  }

  function handlePickupChange(nextPickup: string) {
    setPickupDate(nextPickup);
    const pUtc = parseIsoDateUtc(nextPickup);
    const rUtc = parseIsoDateUtc(returnDate);
    if (pUtc !== null && rUtc !== null && rUtc < pUtc) {
      setFieldErrors((prev) => ({
        ...prev,
        returnDate: "Return date cannot be before pickup date.",
      }));
    } else {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy.pickupDate;
        delete copy.returnDate;
        return copy;
      });
    }
  }

  function handleReturnChange(nextReturn: string) {
    setReturnDate(nextReturn);
    const pUtc = parseIsoDateUtc(pickupDate);
    const rUtc = parseIsoDateUtc(nextReturn);
    if (pUtc !== null && rUtc !== null && rUtc < pUtc) {
      setFieldErrors((prev) => ({
        ...prev,
        returnDate: "Return date cannot be before pickup date.",
      }));
    } else {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy.returnDate;
        return copy;
      });
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    const errors: Record<string, string> = {};
    if (!customerName.trim()) errors.customerName = "Please enter your name.";
    if (!phone.trim() || phone.replace(/\D/g, "").length < 7) {
      errors.phone = "Please enter a valid phone or WhatsApp number.";
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    const pUtc = parseIsoDateUtc(pickupDate);
    const rUtc = parseIsoDateUtc(returnDate);
    const tUtc = parseIsoDateUtc(today)!;

    if (pUtc === null) {
      errors.pickupDate = "Select a valid pickup date.";
    } else if (pUtc < tUtc) {
      errors.pickupDate = "Pickup date cannot be in the past.";
    }

    if (rUtc === null) {
      errors.returnDate = "Select a valid return date.";
    } else if (pUtc !== null && rUtc < pUtc) {
      errors.returnDate = "Return date cannot be before pickup date.";
    }

    if (!resolvedLocation) {
      errors.pickupLocation = "Please enter your pickup location.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      toast({
        variant: "error",
        title: "Check rental details",
        description: "Please fix the highlighted fields.",
      });
      return;
    }

    setFieldErrors({});
    startTransition(async () => {
      const result = await submitRentalRequestAction({
        carId: car.id,
        customerName,
        phone,
        email,
        pickupDate,
        returnDate,
        pickupLocation: resolvedLocation,
        message,
        honeypot,
      });

      if (!result.ok) {
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        setSubmitError(result.error || "Unable to submit request.");
        toast({
          variant: "error",
          title: "Request not sent",
          description: result.error,
        });
        return;
      }

      const estimateText =
        estimate && estimate.estimatedGmd !== null
          ? `${formatVehiclePrice(
              estimate.estimatedGmd,
              currency,
              exchangeRates
            )} (${estimate.breakdownLabel})`
          : estimate
            ? estimate.breakdownLabel
            : "To be confirmed";

      setConfirmedSummary({
        customerName: customerName.trim(),
        phone: phone.trim(),
        pickupDate,
        returnDate,
        pickupLocation: resolvedLocation,
        estimateText,
      });

      toast({
        variant: "success",
        title: "Rental request saved",
        description: "You can now continue on WhatsApp to finalize.",
      });
    });
  }

  return (
    <Card surface="white" accentTop>
      <CardHeader className="border-b border-brand-gray-border space-y-1.5">
        <SectionTag tone="red">Book This Vehicle</SectionTag>
        <div className="flex items-center gap-2">
          <CalendarCheck2 className="h-5 w-5 text-brand-red" aria-hidden="true" />
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold italic uppercase text-brand-black">
            Request to Rent
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-brand-muted">
          Choose your dates and pickup spot in The Gambia. No advance card payment needed
          online.
        </p>
      </CardHeader>

      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Honeypot field hidden from real visitors */}
          <div className="hidden" aria-hidden="true">
            <input
              type="text"
              name="company_website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          {submitError && (
            <p
              role="alert"
              className="border-l-4 border-brand-red bg-brand-red/5 p-3 text-xs font-semibold text-brand-red"
            >
              {submitError}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              required
              placeholder="e.g. Lamin Jallow"
              value={customerName}
              error={fieldErrors.customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
            <Input
              label="Phone / WhatsApp"
              type="tel"
              required
              placeholder="e.g. +220 700 0000"
              value={phone}
              error={fieldErrors.phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Pickup Date"
              type="date"
              required
              min={today}
              value={pickupDate}
              error={fieldErrors.pickupDate}
              onChange={(e) => handlePickupChange(e.target.value)}
            />
            <Input
              label="Return Date"
              type="date"
              required
              min={pickupDate || today}
              value={returnDate}
              error={fieldErrors.returnDate}
              onChange={(e) => handleReturnChange(e.target.value)}
            />
            <Input
              label="Email (Optional)"
              type="email"
              placeholder="you@example.com"
              value={email}
              error={fieldErrors.email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Pickup Location"
              required
              value={pickupSelect}
              onChange={(e) => setPickupSelect(e.target.value)}
              options={PICKUP_LOCATION_OPTIONS}
              error={pickupSelect !== "Other" ? fieldErrors.pickupLocation : undefined}
            />
            {pickupSelect === "Other" && (
              <Input
                label="Specify Pickup Location"
                required
                placeholder="Hotel, compound, or landmark"
                value={customLocation}
                error={fieldErrors.pickupLocation}
                onChange={(e) => setCustomLocation(e.target.value)}
              />
            )}
          </div>

          {/* Live Estimated Total Box */}
          {estimate && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border border-brand-black/15 bg-brand-gray p-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Estimated Total ({estimate.breakdownLabel})
                </p>
                <p className="text-xs text-brand-muted">
                  Estimate only, final price confirmed by S&amp;H.
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="font-display text-2xl font-extrabold italic text-brand-red">
                  {estimate.estimatedGmd !== null
                    ? formatVehiclePrice(estimate.estimatedGmd, currency, exchangeRates)
                    : "Confirm on WhatsApp"}
                </p>
                {currency !== "GMD" && estimate.estimatedGmd !== null && (
                  <p className="text-[11px] text-brand-muted">
                    {formatVehiclePrice(estimate.estimatedGmd, "GMD", exchangeRates)}
                  </p>
                )}
              </div>
            </div>
          )}

          <Textarea
            label="Message / Driver Preference (Optional)"
            rows={3}
            placeholder="Flight arrival time, chauffeur request, child seat, or other notes..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <Button type="submit" variant="primary" size="lg" isLoading={isPending}>
            <Send className="h-4 w-4" aria-hidden="true" />
            Submit Rental Request
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
