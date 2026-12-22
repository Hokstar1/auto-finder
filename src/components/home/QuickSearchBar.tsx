"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button, Card, Select } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { ListingType } from "@/types/database";

export interface QuickSearchBarProps {
  makes: string[];
}

const SALE_PRICE_OPTIONS = [
  { value: "", label: "Any Budget (GMD)" },
  { value: "800000", label: "Up to GMD 800,000" },
  { value: "1250000", label: "Up to GMD 1,250,000" },
  { value: "1750000", label: "Up to GMD 1,750,000" },
  { value: "2500000", label: "Up to GMD 2,500,000" },
];

const RENTAL_PRICE_OPTIONS = [
  { value: "", label: "Any Daily Rate (GMD)" },
  { value: "4000", label: "Up to GMD 4,000 / day" },
  { value: "6000", label: "Up to GMD 6,000 / day" },
  { value: "8500", label: "Up to GMD 8,500 / day" },
  { value: "12000", label: "Up to GMD 12,000 / day" },
];

/**
 * Quick search bar allowing visitors to toggle Sale/Rent, pick a make & budget,
 * and jump directly into filtered inventory.
 */
export function QuickSearchBar({ makes }: QuickSearchBarProps) {
  const router = useRouter();
  const [listingType, setListingType] = useState<ListingType>("sale");
  const [make, setMake] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  function handleTypeSwitch(nextType: ListingType) {
    setListingType(nextType);
    setMaxPrice("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (make) params.set("make", make);
    if (maxPrice) params.set("maxPrice", maxPrice);

    const basePath = listingType === "sale" ? "/sale" : "/rental";
    const query = params.toString();
    router.push(query ? `${basePath}?${query}` : basePath);
  }

  const makeOptions = [
    { value: "", label: "All Makes" },
    ...makes.map((m) => ({ value: m, label: m })),
  ];

  return (
    <div className="relative z-20 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-12">
      <Card surface="white" accentTop className="p-4 sm:p-6 shadow-card-hover">
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end"
        >
          {/* Sale / Rent Toggle */}
          <div className="md:col-span-3 space-y-1.5">
            <span className="block text-sm font-semibold text-brand-black">
              I want to
            </span>
            <div className="grid grid-cols-2 border border-brand-black/20 bg-brand-gray p-1">
              <button
                type="button"
                onClick={() => handleTypeSwitch("sale")}
                className={cn(
                  "min-h-[38px] font-display text-sm font-bold italic uppercase tracking-wider transition-colors",
                  listingType === "sale"
                    ? "bg-brand-black text-brand-white"
                    : "text-brand-black hover:text-brand-red"
                )}
              >
                Buy
              </button>
              <button
                type="button"
                onClick={() => handleTypeSwitch("rental")}
                className={cn(
                  "min-h-[38px] font-display text-sm font-bold italic uppercase tracking-wider transition-colors",
                  listingType === "rental"
                    ? "bg-brand-red text-brand-white"
                    : "text-brand-black hover:text-brand-red"
                )}
              >
                Rent
              </button>
            </div>
          </div>

          {/* Make */}
          <div className="md:col-span-3">
            <Select
              label="Make"
              value={make}
              onChange={(e) => setMake(e.target.value)}
              options={makeOptions}
            />
          </div>

          {/* Price Range */}
          <div className="md:col-span-4">
            <Select
              label={listingType === "sale" ? "Max Price (GMD)" : "Max Daily Rate"}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              options={
                listingType === "sale" ? SALE_PRICE_OPTIONS : RENTAL_PRICE_OPTIONS
              }
            />
          </div>

          {/* Submit */}
          <div className="md:col-span-2">
            <Button type="submit" variant="primary" size="md" fullWidth className="h-[44px]">
              <Search className="h-4 w-4" aria-hidden="true" />
              Search
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
