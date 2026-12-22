"use client";

import React, { useState, useTransition } from "react";
import {
  Car,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import {
  submitCarRequestAction,
  submitContactEnquiryAction,
} from "@/app/contact/actions";
import { buildTelUrl } from "@/lib/site-config";
import {
  Button,
  ButtonLink,
  Card,
  CardContent,
  CardHeader,
  Input,
  SectionTag,
  Textarea,
  useToast,
} from "@/components/ui";
import { cn } from "@/lib/utils";
import type { SiteSettings } from "@/types/database";

export interface ContactPageClientProps {
  settings: SiteSettings;
  initialTab: "contact" | "car_request";
}

/**
 * Public /contact page with editable contact info, embedded Gambia map,
 * general contact form, and dedicated "Request a Car" sourcing form.
 */
export function ContactPageClient({ settings, initialTab }: ContactPageClientProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<"contact" | "car_request">(initialTab);
  const [submittedType, setSubmittedType] = useState<"contact" | "car_request" | null>(
    null
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");

  // Shared contact fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  // General message
  const [message, setMessage] = useState("");

  // Request a Car fields
  const [wantedMake, setWantedMake] = useState("");
  const [wantedModel, setWantedModel] = useState("");
  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");
  const [budgetGmd, setBudgetGmd] = useState("");
  const [color, setColor] = useState("");
  const [notes, setNotes] = useState("");

  const waDigits = settings.whatsapp_number.replace(/\D/g, "");
  const whatsappHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    "Hello S&H Auto Finder, I would like to get in touch."
  )}`;

  const mapQuery = encodeURIComponent(
    settings.address || "Kairaba Avenue, Serrekunda, The Gambia"
  );

  const socials = [
    { label: "Facebook", href: settings.social_links?.facebook },
    { label: "Instagram", href: settings.social_links?.instagram },
    { label: "TikTok", href: settings.social_links?.tiktok },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));

  function handleGeneralSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    startTransition(async () => {
      const res = await submitContactEnquiryAction({
        name,
        phone,
        email,
        message,
        honeypot,
      });

      if (!res.ok) {
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        setFormError(res.error || "Unable to send message.");
        toast({ variant: "error", title: "Message not sent", description: res.error });
        return;
      }

      setSubmittedType("contact");
      setMessage("");
      toast({
        variant: "success",
        title: "Message sent",
        description: "Our team received your enquiry and will respond shortly.",
      });
    });
  }

  function handleCarRequestSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    startTransition(async () => {
      const res = await submitCarRequestAction({
        name,
        phone,
        email,
        wantedMake,
        wantedModel,
        yearFrom,
        yearTo,
        budgetGmd,
        color,
        notes,
        honeypot,
      });

      if (!res.ok) {
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        setFormError(res.error || "Unable to submit car request.");
        toast({ variant: "error", title: "Request not sent", description: res.error });
        return;
      }

      setSubmittedType("car_request");
      toast({
        variant: "success",
        title: "Car request submitted",
        description: "We will search our trusted network and contact you on WhatsApp.",
      });
    });
  }

  return (
    <div className="bg-brand-gray min-h-screen">
      {/* Header Band */}
      <section className="bg-brand-black text-brand-white py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-2">
          <SectionTag tone="red">Get In Touch</SectionTag>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold italic uppercase">
            Contact <span className="text-brand-red">S&amp;H Auto Finder</span>
          </h1>
          <p className="text-sm sm:text-base text-brand-white/80 max-w-2xl">
            Reach us directly on WhatsApp or phone, send a message, or tell us the exact
            vehicle you want us to source in The Gambia.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Contact Info + Map */}
          <div className="lg:col-span-5 space-y-6">
            <Card surface="white" accentTop className="p-6 space-y-5">
              <SectionTag>Contact Details</SectionTag>

              <div className="space-y-4 text-sm">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 group"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-brand-red text-brand-white clip-slant-sm">
                    <MessageCircle className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                      WhatsApp (Fastest Response)
                    </p>
                    <p className="font-semibold text-brand-black group-hover:text-brand-red">
                      +{waDigits}
                    </p>
                  </div>
                </a>

                <a
                  href={buildTelUrl(settings.phone)}
                  className="flex items-start gap-3 group"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-brand-black text-brand-white clip-slant-sm">
                    <Phone className="h-5 w-5 text-brand-red" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                      Phone
                    </p>
                    <p className="font-semibold text-brand-black group-hover:text-brand-red">
                      {settings.phone}
                    </p>
                  </div>
                </a>

                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-start gap-3 group"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-brand-black text-brand-white clip-slant-sm">
                    <Mail className="h-5 w-5 text-brand-red" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                      Email
                    </p>
                    <p className="font-semibold text-brand-black group-hover:text-brand-red">
                      {settings.email}
                    </p>
                  </div>
                </a>

                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-brand-gray text-brand-black clip-slant-sm">
                    <MapPin className="h-5 w-5 text-brand-red" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                      Address
                    </p>
                    <p className="font-semibold text-brand-black">{settings.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-brand-gray text-brand-black clip-slant-sm">
                    <Clock className="h-5 w-5 text-brand-red" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                      Opening Hours
                    </p>
                    <p className="font-semibold text-brand-black">
                      {settings.opening_hours}
                    </p>
                  </div>
                </div>
              </div>

              {socials.length > 0 && (
                <div className="border-t border-brand-gray-border pt-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                    Social Links
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {socials.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="clip-slant-sm border border-brand-black px-3 py-1.5 font-display text-xs font-bold italic uppercase tracking-wider text-brand-black hover:border-brand-red hover:bg-brand-red hover:text-brand-white transition-colors"
                      >
                        {s.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <ButtonLink href={whatsappHref} variant="primary" size="md" fullWidth external>
                <MessageCircle className="h-4 w-4" />
                Start WhatsApp Chat
              </ButtonLink>
            </Card>

            {/* Embedded Map */}
            <Card surface="white" className="overflow-hidden">
              <div className="aspect-[16/10] w-full bg-brand-gray">
                <iframe
                  title="S&H Auto Finder location map"
                  src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </Card>
          </div>

          {/* Right Column: Tabs for General Contact & Request a Car */}
          <div className="lg:col-span-7">
            <Card surface="white" accentTop>
              <CardHeader className="border-b border-brand-gray-border space-y-4">
                <div className="grid grid-cols-2 border border-brand-black/20 bg-brand-gray p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("contact");
                      setSubmittedType(null);
                      setFormError(null);
                      setFieldErrors({});
                    }}
                    className={cn(
                      "min-h-[42px] font-display text-sm sm:text-base font-bold italic uppercase tracking-wider transition-colors",
                      activeTab === "contact"
                        ? "bg-brand-black text-brand-white"
                        : "text-brand-black hover:text-brand-red"
                    )}
                  >
                    General Message
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("car_request");
                      setSubmittedType(null);
                      setFormError(null);
                      setFieldErrors({});
                    }}
                    className={cn(
                      "min-h-[42px] font-display text-sm sm:text-base font-bold italic uppercase tracking-wider transition-colors inline-flex items-center justify-center gap-1.5",
                      activeTab === "car_request"
                        ? "bg-brand-red text-brand-white"
                        : "text-brand-black hover:text-brand-red"
                    )}
                  >
                    <Car className="h-4 w-4" aria-hidden="true" />
                    Request a Car
                  </button>
                </div>

                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold italic uppercase text-brand-black">
                    {activeTab === "car_request"
                      ? "Tell Us What Car You Want"
                      : "Send Us a Message"}
                  </h2>
                  <p className="text-sm text-brand-muted">
                    {activeTab === "car_request"
                      ? "Share your target make, model, year range, and GMD budget—our agents will find it for you."
                      : "Questions about buying, renting, or diaspora car sourcing? Drop us a note below."}
                  </p>
                </div>
              </CardHeader>

              <CardContent className="p-6">
                {submittedType ? (
                  <div className="space-y-4 py-6 text-center">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-brand-red" />
                    <h3 className="font-display text-2xl font-extrabold italic uppercase text-brand-black">
                      {submittedType === "car_request"
                        ? "Car Request Received!"
                        : "Message Sent!"}
                    </h3>
                    <p className="mx-auto max-w-md text-sm text-brand-muted">
                      Thank you, <strong>{name}</strong>. Your submission has been saved
                      and our team in The Gambia will reach out shortly.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                      <ButtonLink href={whatsappHref} variant="primary" size="md" external>
                        <MessageCircle className="h-4 w-4" />
                        Chat on WhatsApp
                      </ButtonLink>
                      <Button
                        variant="outline"
                        size="md"
                        onClick={() => setSubmittedType(null)}
                      >
                        Send Another
                      </Button>
                    </div>
                  </div>
                ) : activeTab === "contact" ? (
                  <form onSubmit={handleGeneralSubmit} noValidate className="space-y-4">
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
                      <p
                        role="alert"
                        className="border-l-4 border-brand-red bg-brand-red/5 p-3 text-xs font-semibold text-brand-red"
                      >
                        {formError}
                      </p>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Input
                        label="Full Name"
                        required
                        placeholder="e.g. Fatou Jallow"
                        value={name}
                        error={fieldErrors.name}
                        onChange={(e) => setName(e.target.value)}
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

                    <Input
                      label="Email (Optional)"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      error={fieldErrors.email}
                      onChange={(e) => setEmail(e.target.value)}
                    />

                    <Textarea
                      label="Message"
                      required
                      rows={5}
                      placeholder="How can S&H Auto Finder help you today?"
                      value={message}
                      error={fieldErrors.message}
                      onChange={(e) => setMessage(e.target.value)}
                    />

                    <Button type="submit" variant="primary" size="lg" isLoading={isPending}>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      Send Message
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleCarRequestSubmit} noValidate className="space-y-4">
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
                      <p
                        role="alert"
                        className="border-l-4 border-brand-red bg-brand-red/5 p-3 text-xs font-semibold text-brand-red"
                      >
                        {formError}
                      </p>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Input
                        label="Preferred Make"
                        required
                        placeholder="e.g. Toyota"
                        value={wantedMake}
                        error={fieldErrors.wantedMake}
                        onChange={(e) => setWantedMake(e.target.value)}
                      />
                      <Input
                        label="Preferred Model"
                        placeholder="e.g. RAV4 or Prado"
                        value={wantedModel}
                        onChange={(e) => setWantedModel(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <Input
                        label="Year From"
                        type="number"
                        min="1980"
                        max={new Date().getFullYear() + 1}
                        placeholder="e.g. 2016"
                        value={yearFrom}
                        error={fieldErrors.yearFrom}
                        onChange={(e) => setYearFrom(e.target.value)}
                      />
                      <Input
                        label="Year To"
                        type="number"
                        min="1980"
                        max={new Date().getFullYear() + 1}
                        placeholder="e.g. 2022"
                        value={yearTo}
                        error={fieldErrors.yearTo}
                        onChange={(e) => setYearTo(e.target.value)}
                      />
                      <Input
                        label="Budget (GMD)"
                        type="number"
                        min="0"
                        step="50000"
                        placeholder="e.g. 1500000"
                        value={budgetGmd}
                        error={fieldErrors.budgetGmd}
                        onChange={(e) => setBudgetGmd(e.target.value)}
                      />
                    </div>

                    <Input
                      label="Preferred Color (Optional)"
                      placeholder="e.g. White, Black, or Silver"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                    />

                    <Textarea
                      label="Additional Notes"
                      rows={3}
                      placeholder="Transmission preference, fuel type, deadline, or diaspora delivery notes..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />

                    <div className="border-t border-brand-gray-border pt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <Input
                        label="Your Name"
                        required
                        placeholder="Full name"
                        value={name}
                        error={fieldErrors.name}
                        onChange={(e) => setName(e.target.value)}
                      />
                      <Input
                        label="Phone / WhatsApp"
                        type="tel"
                        required
                        placeholder="+220 700 0000"
                        value={phone}
                        error={fieldErrors.phone}
                        onChange={(e) => setPhone(e.target.value)}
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

                    <Button type="submit" variant="primary" size="lg" isLoading={isPending}>
                      <Car className="h-4 w-4" aria-hidden="true" />
                      Submit Car Request
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
