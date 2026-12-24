"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import {
  Check,
  ChevronRight,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Send,
} from "lucide-react";
import { submitCarEnquiryAction } from "@/app/cars/[slug]/actions";
import { formatVehiclePrice, type DisplayCurrency } from "@/lib/currency";
import { buildTelUrl } from "@/lib/site-config";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  CardContent,
  Input,
  Modal,
  SectionTag,
  Textarea,
  useToast,
} from "@/components/ui";
import { CurrencyToggle } from "@/components/public/CurrencyToggle";
import { CarGallery } from "@/components/cars/CarGallery";
import { RentalRequestForm } from "@/components/cars/RentalRequestForm";
import type { CarWithImages, ExchangeRates } from "@/types/database";

export interface CarDetailClientProps {
  car: CarWithImages;
  exchangeRates: ExchangeRates;
  whatsappNumber: string;
  phoneNumber: string;
  carPageUrl: string;
}

/**
 * Interactive vehicle detail layout: gallery, price with currency toggle,
 * specs, features, WhatsApp/Call/Enquire actions, and Enquiry Modal.
 */
export function CarDetailClient({
  car,
  exchangeRates,
  whatsappNumber,
  phoneNumber,
  carPageUrl,
}: CarDetailClientProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [currency, setCurrency] = useState<DisplayCurrency>("GMD");
  const [enquireOpen, setEnquireOpen] = useState(false);

  // Enquiry modal form state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(
    `Hello S&H Auto Finder, I would like to enquire about the ${car.title}.`
  );
  const [honeypot, setHoneypot] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const isRental = car.listing_type === "rental";
  const galleryImages = Array.from(
    new Set(
      [
        ...car.car_images.map((i) => i.image_url),
        ...(car.cover_image_url ? [car.cover_image_url] : []),
      ].filter(Boolean)
    )
  );

  const primaryPrice = isRental
    ? formatVehiclePrice(car.rental_price_day, currency, exchangeRates)
    : formatVehiclePrice(car.sale_price, currency, exchangeRates);

  // Prefilled WhatsApp message containing both the car name and page link
  const waDigits = whatsappNumber.replace(/\D/g, "");
  const whatsappMessage = `Hello S&H Auto Finder, I am interested in the ${car.title} (${carPageUrl}). Is it still available?`;
  const whatsappHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  const specs = [
    { label: "Make", value: car.make },
    { label: "Model", value: car.model },
    { label: "Year", value: String(car.year) },
    {
      label: "Condition",
      value: car.condition === "new" ? "New" : "Used",
    },
    { label: "Transmission", value: car.transmission || "—" },
    { label: "Fuel Type", value: car.fuel_type || "—" },
    {
      label: "Mileage",
      value:
        car.mileage !== null && car.mileage !== undefined
          ? `${car.mileage.toLocaleString()} km`
          : "—",
    },
    { label: "Engine Size", value: car.engine_size || "—" },
    { label: "Body Type", value: car.body_type || "—" },
    { label: "Color", value: car.color || "—" },
    { label: "Location", value: car.location || "The Gambia" },
  ];

  function handleEnquirySubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!name.trim() || !phone.trim() || !message.trim()) {
      setFormError("Please enter your name, phone/WhatsApp number, and message.");
      return;
    }

    startTransition(async () => {
      const result = await submitCarEnquiryAction({
        carId: car.id,
        name,
        phone,
        email,
        message,
        honeypot,
      });

      if (!result.ok) {
        setFormError(result.error || "Unable to submit enquiry.");
        return;
      }

      setEnquireOpen(false);
      setName("");
      setPhone("");
      setEmail("");
      toast({
        variant: "success",
        title: "Enquiry Sent",
        description: "S&H Auto Finder received your enquiry and will reach out shortly.",
      });
    });
  }

  return (
    <div className="space-y-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-brand-muted">
        <Link href="/" className="hover:text-brand-red">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link
          href={isRental ? "/rental" : "/sale"}
          className="hover:text-brand-red"
        >
          {isRental ? "Car Rentals" : "Cars for Sale"}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-semibold text-brand-black truncate">{car.title}</span>
      </nav>

      {/* Top Grid: Gallery + Summary Card */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <CarGallery title={car.title} images={galleryImages} />
        </div>

        <div className="lg:col-span-5">
          <Card surface="white" accentTop className="p-6 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge status={car.status} />
                <span className="clip-slant-sm bg-brand-gray px-2.5 py-1 font-display text-xs font-bold italic uppercase text-brand-black">
                  {car.condition === "new" ? "Brand New" : "Used"}
                </span>
                <span className="clip-slant-sm bg-brand-black px-2.5 py-1 font-display text-xs font-bold italic uppercase text-brand-white">
                  {isRental ? "Rental" : "For Sale"}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-extrabold italic uppercase text-brand-black leading-tight">
                {car.title}
              </h1>

              {car.location && (
                <p className="inline-flex items-center gap-1.5 text-sm text-brand-muted">
                  <MapPin className="h-4 w-4 text-brand-red" aria-hidden="true" />
                  {car.location}, The Gambia
                </p>
              )}
            </div>

            {/* Price + Currency Switcher */}
            <div className="border-y border-brand-gray-border py-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  {isRental ? "Rental Rates" : "Asking Price"}
                </span>
                <CurrencyToggle value={currency} onChange={setCurrency} />
              </div>

              <div>
                <p className="font-display text-4xl font-extrabold italic text-brand-red leading-none">
                  {primaryPrice}
                  {isRental && (
                    <span className="ml-1.5 text-base font-semibold not-italic text-brand-muted">
                      / day
                    </span>
                  )}
                </p>

                {currency !== "GMD" && (
                  <p className="mt-1.5 text-xs text-brand-muted">
                    Base price:{" "}
                    <strong className="text-brand-black">
                      {formatVehiclePrice(
                        isRental ? car.rental_price_day : car.sale_price,
                        "GMD",
                        exchangeRates
                      )}
                    </strong>{" "}
                    (converted using reference rate)
                  </p>
                )}

                {isRental && (car.rental_price_week || car.rental_price_month) && (
                  <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold text-brand-black">
                    {car.rental_price_week && (
                      <span className="bg-brand-gray px-2.5 py-1">
                        Weekly:{" "}
                        <span className="text-brand-red">
                          {formatVehiclePrice(
                            car.rental_price_week,
                            currency,
                            exchangeRates
                          )}
                        </span>
                      </span>
                    )}
                    {car.rental_price_month && (
                      <span className="bg-brand-gray px-2.5 py-1">
                        Monthly:{" "}
                        <span className="text-brand-red">
                          {formatVehiclePrice(
                            car.rental_price_month,
                            currency,
                            exchangeRates
                          )}
                        </span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons: WhatsApp, Call, Enquire */}
            <div className="space-y-3">
              <ButtonLink
                href={whatsappHref}
                variant="primary"
                size="lg"
                fullWidth
                external
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Chat on WhatsApp
              </ButtonLink>

              <div className="grid grid-cols-2 gap-3">
                <ButtonLink
                  href={buildTelUrl(phoneNumber)}
                  variant="secondary"
                  size="md"
                  fullWidth
                  external
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call Us
                </ButtonLink>

                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  fullWidth
                  onClick={() => setEnquireOpen(true)}
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  Enquire
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Specifications, Features & Description */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Spec Table */}
        <Card surface="white" className="lg:col-span-6 p-6 space-y-4">
          <h2 className="sr-only">Vehicle specifications</h2>
          <SectionTag>Specifications</SectionTag>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 divide-y sm:divide-y-0">
            {specs.map((spec) => (
              <div
                key={spec.label}
                className="flex items-center justify-between border-b border-brand-gray-border py-2.5 text-sm"
              >
                <dt className="text-brand-muted">{spec.label}</dt>
                <dd className="font-semibold text-brand-black">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        {/* Description & Features */}
        <div className="lg:col-span-6 space-y-6">
          {car.description && (
            <Card surface="white" className="p-6 space-y-3">
              <h2 className="sr-only">Vehicle overview</h2>
              <SectionTag tone="red">Vehicle Overview</SectionTag>
              <p className="text-sm text-brand-black leading-relaxed whitespace-pre-line">
                {car.description}
              </p>
            </Card>
          )}

          {car.features && car.features.length > 0 && (
            <Card surface="white" className="p-6 space-y-4">
              <h2 className="sr-only">Key features</h2>
              <SectionTag>Key Features</SectionTag>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {car.features.map((feat) => (
                  <div
                    key={feat}
                    className="flex items-center gap-2 bg-brand-gray px-3 py-2 text-sm font-medium text-brand-black"
                  >
                    <Check className="h-4 w-4 shrink-0 text-brand-red" aria-hidden="true" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Rental Request Section (for rental vehicles only) */}
      {isRental && (
        <RentalRequestForm
          car={car}
          currency={currency}
          exchangeRates={exchangeRates}
          whatsappNumber={whatsappNumber}
          carPageUrl={carPageUrl}
        />
      )}

      {/* Enquire Modal */}
      <Modal
        isOpen={enquireOpen}
        onClose={() => setEnquireOpen(false)}
        title={`Enquire: ${car.title}`}
        description="Send your contact details and our team in The Gambia will get back to you quickly."
        size="md"
      >
        <form onSubmit={handleEnquirySubmit} noValidate className="space-y-4">
          {/* Honeypot field hidden from real users */}
          <div className="hidden" aria-hidden="true">
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          {formError && (
            <p role="alert" className="border-l-4 border-brand-red bg-brand-red/5 p-3 text-xs font-semibold text-brand-red">
              {formError}
            </p>
          )}

          <Input
            label="Your Name"
            required
            placeholder="e.g. Lamin Jallow"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Phone / WhatsApp Number"
            type="tel"
            required
            placeholder="e.g. +220 700 0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Input
            label="Email (Optional)"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Textarea
            label="Message"
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setEnquireOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" isLoading={isPending}>
              <Send className="h-4 w-4" aria-hidden="true" />
              Send Enquiry
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
