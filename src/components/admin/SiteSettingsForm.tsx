"use client";

import React, { useState, useTransition } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { saveSiteSettingsAction } from "@/app/admin/(protected)/settings/actions";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Input,
  SectionTag,
  Textarea,
  useToast,
} from "@/components/ui";
import type { SiteSettings, TestimonialItem } from "@/types/database";

export interface SiteSettingsFormProps {
  initialSettings: SiteSettings;
}

/**
 * Admin form to edit global contact details, socials, hero text,
 * customer testimonials, and USD/EUR exchange rates.
 */
export function SiteSettingsForm({ initialSettings }: SiteSettingsFormProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [whatsappNumber, setWhatsappNumber] = useState(initialSettings.whatsapp_number);
  const [phone, setPhone] = useState(initialSettings.phone);
  const [email, setEmail] = useState(initialSettings.email);
  const [address, setAddress] = useState(initialSettings.address);
  const [openingHours, setOpeningHours] = useState(initialSettings.opening_hours);

  const [facebook, setFacebook] = useState(initialSettings.social_links?.facebook ?? "");
  const [instagram, setInstagram] = useState(
    initialSettings.social_links?.instagram ?? ""
  );
  const [tiktok, setTiktok] = useState(initialSettings.social_links?.tiktok ?? "");

  const [tagline, setTagline] = useState(initialSettings.hero_text?.tagline ?? "");
  const [subtitle, setSubtitle] = useState(initialSettings.hero_text?.subtitle ?? "");

  const [usdRate, setUsdRate] = useState(String(initialSettings.exchange_rates?.USD ?? 0.014));
  const [eurRate, setEurRate] = useState(String(initialSettings.exchange_rates?.EUR ?? 0.013));

  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(
    initialSettings.testimonials ?? []
  );

  function addTestimonial() {
    setTestimonials((prev) => [...prev, { name: "", location: "", quote: "" }]);
  }

  function updateTestimonial(index: number, field: keyof TestimonialItem, value: string) {
    setTestimonials((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  }

  function removeTestimonial(index: number) {
    setTestimonials((prev) => prev.filter((_, idx) => idx !== index));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveSiteSettingsAction({
        whatsapp_number: whatsappNumber,
        phone,
        email,
        address,
        opening_hours: openingHours,
        social_links: { facebook, instagram, tiktok },
        hero_text: { tagline, subtitle },
        testimonials,
        exchange_rates: {
          USD: Number(usdRate),
          EUR: Number(eurRate),
        },
      });

      if (!res.ok) {
        toast({
          variant: "error",
          title: "Save failed",
          description: res.error,
        });
        return;
      }

      toast({
        variant: "success",
        title: "Site settings saved",
        description: "Public pages now reflect your latest updates.",
      });
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <SectionTag tone="red">Configuration</SectionTag>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold italic uppercase text-brand-black">
            Site <span className="text-brand-red">Settings</span>
          </h1>
          <p className="text-sm text-brand-muted">
            Manage contact details, social links, hero text, testimonials, and diaspora
            exchange rates.
          </p>
        </div>

        <Button type="submit" variant="primary" size="md" isLoading={isPending}>
          <Save className="h-4 w-4" aria-hidden="true" />
          Save Settings
        </Button>
      </div>

      {/* Contact Details */}
      <Card surface="white" accentTop>
        <CardHeader className="border-b border-brand-gray-border">
          <SectionTag>1 · Contact Details</SectionTag>
        </CardHeader>
        <CardContent className="pt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="WhatsApp Number (with country code)"
            required
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            helperText="Example: 2205027721 (no spaces or + needed)"
          />
          <Input
            label="Display Phone Number"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Input
            label="Contact Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="Opening Hours"
            value={openingHours}
            onChange={(e) => setOpeningHours(e.target.value)}
          />
          <div className="sm:col-span-2">
            <Input
              label="Business Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              helperText="Also powers the embedded Google Map on /contact."
            />
          </div>
        </CardContent>
      </Card>

      {/* Social Links */}
      <Card surface="white">
        <CardHeader className="border-b border-brand-gray-border">
          <SectionTag>2 · Social Links</SectionTag>
        </CardHeader>
        <CardContent className="pt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="Facebook URL"
            placeholder="https://facebook.com/..."
            value={facebook}
            onChange={(e) => setFacebook(e.target.value)}
          />
          <Input
            label="Instagram URL"
            placeholder="https://instagram.com/..."
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
          />
          <Input
            label="TikTok URL"
            placeholder="https://tiktok.com/..."
            value={tiktok}
            onChange={(e) => setTiktok(e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Hero Text & Exchange Rates */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card surface="white" className="lg:col-span-7">
          <CardHeader className="border-b border-brand-gray-border">
            <SectionTag>3 · Home Hero Text</SectionTag>
          </CardHeader>
          <CardContent className="pt-5 space-y-4">
            <Input
              label="Hero Tagline"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
            />
            <Textarea
              label="Hero Subtitle"
              rows={3}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
            />
          </CardContent>
        </Card>

        <Card surface="white" className="lg:col-span-5">
          <CardHeader className="border-b border-brand-gray-border">
            <SectionTag tone="red">4 · Exchange Rates (from 1 GMD)</SectionTag>
          </CardHeader>
          <CardContent className="pt-5 space-y-4">
            <Input
              label="GMD to USD Rate"
              type="number"
              step="0.0001"
              min="0.0001"
              required
              value={usdRate}
              onChange={(e) => setUsdRate(e.target.value)}
              helperText="e.g. 1,000,000 GMD × rate = USD estimate"
            />
            <Input
              label="GMD to EUR Rate"
              type="number"
              step="0.0001"
              min="0.0001"
              required
              value={eurRate}
              onChange={(e) => setEurRate(e.target.value)}
              helperText="e.g. 1,000,000 GMD × rate = EUR estimate"
            />
          </CardContent>
        </Card>
      </div>

      {/* Testimonials */}
      <Card surface="white">
        <CardHeader className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-gray-border">
          <SectionTag>5 · Testimonials</SectionTag>
          <Button type="button" variant="secondary" size="sm" onClick={addTestimonial}>
            <Plus className="h-4 w-4" />
            Add Testimonial
          </Button>
        </CardHeader>
        <CardContent className="pt-5 space-y-4">
          {testimonials.length === 0 ? (
            <p className="text-sm text-brand-muted">
              No testimonials yet. Click &ldquo;Add Testimonial&rdquo; to display client
              reviews on the Home page.
            </p>
          ) : (
            testimonials.map((item, idx) => (
              <div
                key={idx}
                className="border border-brand-gray-border bg-brand-gray/50 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold italic uppercase text-brand-black">
                    Testimonial #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeTestimonial(idx)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-red hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Input
                    label="Client Name"
                    value={item.name}
                    onChange={(e) => updateTestimonial(idx, "name", e.target.value)}
                  />
                  <Input
                    label="Location"
                    placeholder="e.g. Serrekunda or UK Diaspora"
                    value={item.location}
                    onChange={(e) => updateTestimonial(idx, "location", e.target.value)}
                  />
                </div>
                <Textarea
                  label="Quote"
                  rows={2}
                  value={item.quote}
                  onChange={(e) => updateTestimonial(idx, "quote", e.target.value)}
                />
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="lg" isLoading={isPending}>
          <Save className="h-4 w-4" aria-hidden="true" />
          Save All Settings
        </Button>
      </div>
    </form>
  );
}
