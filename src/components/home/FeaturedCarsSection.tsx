"use client";

import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { DisplayCurrency } from "@/lib/currency";
import { ButtonLink, SectionTag } from "@/components/ui";
import { CarCard } from "@/components/public/CarCard";
import { CurrencyToggle } from "@/components/public/CurrencyToggle";
import type { Car, ExchangeRates } from "@/types/database";

export interface FeaturedCarsSectionProps {
  cars: Car[];
  exchangeRates: ExchangeRates;
}

/**
 * Home page Featured Cars grid loaded from Supabase with GMD/USD/EUR diaspora toggle.
 */
export function FeaturedCarsSection({
  cars,
  exchangeRates,
}: FeaturedCarsSectionProps) {
  const [currency, setCurrency] = useState<DisplayCurrency>("GMD");

  return (
    <section className="bg-brand-gray py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header Row */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <SectionTag tone="red">Featured Fleet</SectionTag>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold italic uppercase text-brand-black">
              Featured <span className="text-brand-red">Cars</span>
            </h2>
            <p className="text-sm text-brand-muted max-w-xl">
              Hand-picked vehicles for sale and daily rental in The Gambia.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                Currency:
              </span>
              <CurrencyToggle value={currency} onChange={setCurrency} />
            </div>
          </div>
        </div>

        {/* Cars Grid */}
        {cars.length === 0 ? (
          <div className="border border-brand-gray-border bg-brand-white p-8 text-center space-y-3">
            <p className="font-display text-2xl font-bold italic uppercase text-brand-black">
              Featured listings coming soon
            </p>
            <p className="text-sm text-brand-muted">
              Browse all available sale and rental vehicles or message us directly on
              WhatsApp.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {cars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                currency={currency}
                exchangeRates={exchangeRates}
                surface="white"
              />
            ))}
          </div>
        )}

        {/* Bottom Browse Links */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
          <ButtonLink href="/sale" variant="secondary" size="md">
            Browse Cars for Sale
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
          <ButtonLink href="/rental" variant="outline" size="md">
            Explore Car Rentals
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
