"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  SearchX,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { DisplayCurrency } from "@/lib/currency";
import {
  Button,
  ButtonLink,
  Card,
  Input,
  SectionTag,
  Select,
} from "@/components/ui";
import { CarCard } from "@/components/public/CarCard";
import { CurrencyToggle } from "@/components/public/CurrencyToggle";
import type { Car, ExchangeRates } from "@/types/database";

export type RentalSortOption = "newest" | "rate_asc" | "rate_desc";

export interface RentalFiltersState {
  make: string;
  model: string;
  maxPrice: string;
  transmission: string;
  fuel: string;
  bodyType: string;
  location: string;
  availability: string;
  sort: RentalSortOption;
  page: number;
}

export interface RentalCatalogProps {
  cars: Car[];
  exchangeRates: ExchangeRates;
  initialFilters: Partial<RentalFiltersState>;
  whatsappHref: string;
}

const ITEMS_PER_PAGE = 9;

const EMPTY_FILTERS: RentalFiltersState = {
  make: "",
  model: "",
  maxPrice: "",
  transmission: "",
  fuel: "",
  bodyType: "",
  location: "",
  availability: "",
  sort: "newest",
  page: 1,
};

/**
 * Interactive /rental catalog showing daily, weekly, and monthly GMD rates
 * with combined filters, sorting, pagination, and currency toggle.
 */
export function RentalCatalog({
  cars,
  exchangeRates,
  initialFilters,
  whatsappHref,
}: RentalCatalogProps) {
  const [filters, setFilters] = useState<RentalFiltersState>({
    ...EMPTY_FILTERS,
    ...initialFilters,
    page: Math.max(1, Number(initialFilters.page) || 1),
  });
  const [currency, setCurrency] = useState<DisplayCurrency>("GMD");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.make) params.set("make", filters.make);
    if (filters.model) params.set("model", filters.model);
    if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
    if (filters.transmission) params.set("transmission", filters.transmission);
    if (filters.fuel) params.set("fuel", filters.fuel);
    if (filters.bodyType) params.set("bodyType", filters.bodyType);
    if (filters.location) params.set("location", filters.location);
    if (filters.availability) params.set("availability", filters.availability);
    if (filters.sort !== "newest") params.set("sort", filters.sort);
    if (filters.page > 1) params.set("page", String(filters.page));

    const query = params.toString();
    const nextUrl = query ? `/rental?${query}` : "/rental";
    window.history.replaceState(null, "", nextUrl);
  }, [filters]);

  const makes = useMemo(
    () =>
      Array.from(new Set(cars.map((c) => c.make).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [cars]
  );

  const models = useMemo(() => {
    const scoped = filters.make
      ? cars.filter((c) => c.make.toLowerCase() === filters.make.toLowerCase())
      : cars;
    return Array.from(new Set(scoped.map((c) => c.model).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b)
    );
  }, [cars, filters.make]);

  const bodyTypes = useMemo(
    () =>
      Array.from(
        new Set(cars.map((c) => c.body_type).filter((v): v is string => Boolean(v)))
      ).sort((a, b) => a.localeCompare(b)),
    [cars]
  );

  const transmissions = useMemo(
    () =>
      Array.from(
        new Set(cars.map((c) => c.transmission).filter((v): v is string => Boolean(v)))
      ).sort((a, b) => a.localeCompare(b)),
    [cars]
  );

  const fuelTypes = useMemo(
    () =>
      Array.from(
        new Set(cars.map((c) => c.fuel_type).filter((v): v is string => Boolean(v)))
      ).sort((a, b) => a.localeCompare(b)),
    [cars]
  );

  const locations = useMemo(
    () =>
      Array.from(
        new Set(cars.map((c) => c.location).filter((v): v is string => Boolean(v)))
      ).sort((a, b) => a.localeCompare(b)),
    [cars]
  );

  const filteredAndSorted = useMemo(() => {
    const maxPriceNum = filters.maxPrice ? Number(filters.maxPrice) : null;

    const matched = cars.filter((car) => {
      if (filters.make && car.make.toLowerCase() !== filters.make.toLowerCase()) {
        return false;
      }
      if (filters.model && car.model.toLowerCase() !== filters.model.toLowerCase()) {
        return false;
      }
      if (
        maxPriceNum !== null &&
        (car.rental_price_day === null || car.rental_price_day > maxPriceNum)
      ) {
        return false;
      }
      if (
        filters.transmission &&
        (car.transmission || "").toLowerCase() !== filters.transmission.toLowerCase()
      ) {
        return false;
      }
      if (
        filters.fuel &&
        (car.fuel_type || "").toLowerCase() !== filters.fuel.toLowerCase()
      ) {
        return false;
      }
      if (
        filters.bodyType &&
        (car.body_type || "").toLowerCase() !== filters.bodyType.toLowerCase()
      ) {
        return false;
      }
      if (
        filters.location &&
        (car.location || "").toLowerCase() !== filters.location.toLowerCase()
      ) {
        return false;
      }
      if (filters.availability && car.status !== filters.availability) {
        return false;
      }

      return true;
    });

    return [...matched].sort((a, b) => {
      if (filters.sort === "rate_asc") {
        return (
          (a.rental_price_day ?? Number.MAX_SAFE_INTEGER) -
          (b.rental_price_day ?? Number.MAX_SAFE_INTEGER)
        );
      }
      if (filters.sort === "rate_desc") {
        return (b.rental_price_day ?? 0) - (a.rental_price_day ?? 0);
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [cars, filters]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE));
  const safePage = Math.min(filters.page, totalPages);
  const paginatedCars = filteredAndSorted.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const activeFilterCount = [
    filters.make,
    filters.model,
    filters.maxPrice,
    filters.transmission,
    filters.fuel,
    filters.bodyType,
    filters.location,
    filters.availability,
  ].filter(Boolean).length;

  function updateFilter<K extends keyof RentalFiltersState>(
    key: K,
    value: RentalFiltersState[K]
  ) {
    setFilters((prev) => {
      const next: RentalFiltersState = {
        ...prev,
        [key]: value,
        page: key === "page" ? (value as number) : 1,
      };
      if (key === "make") next.model = "";
      return next;
    });
  }

  function clearAllFilters() {
    setFilters(EMPTY_FILTERS);
  }

  function goToPage(nextPage: number) {
    updateFilter("page", nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const filterControls = (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-brand-gray-border pb-3">
        <span className="font-display text-lg font-bold italic uppercase text-brand-black">
          Filter Rentals
        </span>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-red hover:underline"
          >
            <X className="h-3.5 w-3.5" />
            Clear ({activeFilterCount})
          </button>
        )}
      </div>

      <Select
        label="Make"
        value={filters.make}
        onChange={(e) => updateFilter("make", e.target.value)}
        options={[
          { value: "", label: "All Makes" },
          ...makes.map((m) => ({ value: m, label: m })),
        ]}
      />

      <Select
        label="Model"
        value={filters.model}
        onChange={(e) => updateFilter("model", e.target.value)}
        options={[
          { value: "", label: "All Models" },
          ...models.map((m) => ({ value: m, label: m })),
        ]}
      />

      <Input
        label="Max Daily Rate (GMD)"
        type="number"
        min="0"
        step="500"
        placeholder="e.g. 6000"
        value={filters.maxPrice}
        onChange={(e) => updateFilter("maxPrice", e.target.value)}
      />

      <Select
        label="Availability"
        value={filters.availability}
        onChange={(e) => updateFilter("availability", e.target.value)}
        options={[
          { value: "", label: "All Vehicles" },
          { value: "available", label: "Available Now" },
          { value: "rented", label: "Currently Rented" },
        ]}
      />

      <Select
        label="Transmission"
        value={filters.transmission}
        onChange={(e) => updateFilter("transmission", e.target.value)}
        options={[
          { value: "", label: "Any Transmission" },
          ...transmissions.map((t) => ({ value: t, label: t })),
        ]}
      />

      <Select
        label="Fuel Type"
        value={filters.fuel}
        onChange={(e) => updateFilter("fuel", e.target.value)}
        options={[
          { value: "", label: "Any Fuel" },
          ...fuelTypes.map((f) => ({ value: f, label: f })),
        ]}
      />

      <Select
        label="Body Type"
        value={filters.bodyType}
        onChange={(e) => updateFilter("bodyType", e.target.value)}
        options={[
          { value: "", label: "Any Body Type" },
          ...bodyTypes.map((b) => ({ value: b, label: b })),
        ]}
      />

      <Select
        label="Location"
        value={filters.location}
        onChange={(e) => updateFilter("location", e.target.value)}
        options={[
          { value: "", label: "All Locations" },
          ...locations.map((loc) => ({ value: loc, label: loc })),
        ]}
      />

      {activeFilterCount > 0 && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          fullWidth
          onClick={clearAllFilters}
        >
          Clear All Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="bg-brand-gray min-h-screen">
      {/* Page Header Band */}
      <section className="bg-brand-black text-brand-white py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <SectionTag tone="red">Daily · Weekly · Monthly</SectionTag>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold italic uppercase">
              Cars for <span className="text-brand-red">Rent</span>
            </h1>
            <p className="text-sm sm:text-base text-brand-white/75 max-w-2xl">
              Clean, dependable sedans and 4x4 SUVs ready for Banjul Airport pickups,
              business travel, and family visits across The Gambia.
            </p>
          </div>

          <ButtonLink href={whatsappHref} variant="primary" size="md" external>
            Ask on WhatsApp
          </ButtonLink>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3">
            <Card surface="white" accentTop className="p-5 sticky top-24">
              {filterControls}
            </Card>
          </aside>

          {/* Results Column */}
          <div className="lg:col-span-9 space-y-6">
            <h2 className="sr-only">Available rental cars in The Gambia</h2>
            {/* Top Controls Bar */}
            <Card surface="white" className="p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-medium text-brand-black">
                    Showing{" "}
                    <strong className="font-display text-base italic text-brand-red">
                      {filteredAndSorted.length}
                    </strong>{" "}
                    {filteredAndSorted.length === 1 ? "rental car" : "rental cars"}
                  </p>

                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen((prev) => !prev)}
                    className="inline-flex lg:hidden items-center gap-2 border border-brand-black px-3 py-1.5 font-display text-xs font-bold italic uppercase tracking-wider text-brand-black hover:border-brand-red hover:text-brand-red"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <CurrencyToggle value={currency} onChange={setCurrency} />
                  <div className="w-48">
                    <Select
                      aria-label="Sort rental cars"
                      value={filters.sort}
                      onChange={(e) =>
                        updateFilter("sort", e.target.value as RentalSortOption)
                      }
                      options={[
                        { value: "newest", label: "Newest First" },
                        { value: "rate_asc", label: "Daily Rate: Low to High" },
                        { value: "rate_desc", label: "Daily Rate: High to Low" },
                      ]}
                    />
                  </div>
                </div>
              </div>

              {mobileFiltersOpen && (
                <div className="mt-4 border-t border-brand-gray-border pt-4 lg:hidden">
                  {filterControls}
                </div>
              )}
            </Card>

            {/* Rental Cars Grid or Empty State */}
            {paginatedCars.length === 0 ? (
              <Card surface="white" accentTop className="p-8 sm:p-12 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center bg-brand-gray text-brand-red clip-slant-sm">
                  <SearchX className="h-7 w-7" aria-hidden="true" />
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold italic uppercase text-brand-black">
                  No matching rentals found
                </h2>
                <p className="mx-auto max-w-md text-sm text-brand-muted">
                  Need a specific 4x4, sedan, or driver-included rental? Clear filters or
                  message us on WhatsApp and we will arrange one for your dates.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  {activeFilterCount > 0 && (
                    <Button variant="outline" size="md" onClick={clearAllFilters}>
                      Clear All Filters
                    </Button>
                  )}
                  <ButtonLink href={whatsappHref} variant="primary" size="md" external>
                    Message on WhatsApp
                  </ButtonLink>
                </div>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {paginatedCars.map((car) => (
                    <CarCard
                      key={car.id}
                      car={car}
                      currency={currency}
                      exchangeRates={exchangeRates}
                      surface="white"
                    />
                  ))}
                </div>

                {totalPages > 1 && (
                  <nav
                    aria-label="Rental pagination"
                    className="flex items-center justify-center gap-2 pt-4"
                  >
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => goToPage(safePage - 1)}
                      className="inline-flex h-10 items-center gap-1 border border-brand-black/20 bg-brand-white px-3 text-xs font-semibold text-brand-black hover:border-brand-red hover:text-brand-red disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Prev
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => goToPage(pageNum)}
                        aria-current={pageNum === safePage ? "page" : undefined}
                        className={`h-10 w-10 font-display text-sm font-bold italic transition-colors ${
                          pageNum === safePage
                            ? "bg-brand-red text-brand-white clip-slant-sm"
                            : "border border-brand-black/20 bg-brand-white text-brand-black hover:border-brand-red"
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}

                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => goToPage(safePage + 1)}
                      className="inline-flex h-10 items-center gap-1 border border-brand-black/20 bg-brand-white px-3 text-xs font-semibold text-brand-black hover:border-brand-red hover:text-brand-red disabled:opacity-40"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
