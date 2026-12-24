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

export type SaleSortOption = "newest" | "price_asc" | "price_desc";

export interface SaleFiltersState {
  make: string;
  model: string;
  minYear: string;
  maxYear: string;
  minPrice: string;
  maxPrice: string;
  transmission: string;
  fuel: string;
  bodyType: string;
  maxMileage: string;
  condition: string;
  location: string;
  sort: SaleSortOption;
  page: number;
}

export interface SaleCatalogProps {
  cars: Car[];
  exchangeRates: ExchangeRates;
  initialFilters: Partial<SaleFiltersState>;
  whatsappHref: string;
}

const ITEMS_PER_PAGE = 9;

const EMPTY_FILTERS: SaleFiltersState = {
  make: "",
  model: "",
  minYear: "",
  maxYear: "",
  minPrice: "",
  maxPrice: "",
  transmission: "",
  fuel: "",
  bodyType: "",
  maxMileage: "",
  condition: "",
  location: "",
  sort: "newest",
  page: 1,
};

/**
 * Interactive /sale catalog with combined 10-field filtering, sorting, pagination,
 * currency switcher, and a friendly empty state linking to Request a Car.
 */
export function SaleCatalog({
  cars,
  exchangeRates,
  initialFilters,
  whatsappHref,
}: SaleCatalogProps) {
  const [filters, setFilters] = useState<SaleFiltersState>({
    ...EMPTY_FILTERS,
    ...initialFilters,
    page: Math.max(1, Number(initialFilters.page) || 1),
  });
  const [currency, setCurrency] = useState<DisplayCurrency>("GMD");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL query params cleanly without triggering full server reloads
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.make) params.set("make", filters.make);
    if (filters.model) params.set("model", filters.model);
    if (filters.minYear) params.set("minYear", filters.minYear);
    if (filters.maxYear) params.set("maxYear", filters.maxYear);
    if (filters.minPrice) params.set("minPrice", filters.minPrice);
    if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
    if (filters.transmission) params.set("transmission", filters.transmission);
    if (filters.fuel) params.set("fuel", filters.fuel);
    if (filters.bodyType) params.set("bodyType", filters.bodyType);
    if (filters.maxMileage) params.set("maxMileage", filters.maxMileage);
    if (filters.condition) params.set("condition", filters.condition);
    if (filters.location) params.set("location", filters.location);
    if (filters.sort !== "newest") params.set("sort", filters.sort);
    if (filters.page > 1) params.set("page", String(filters.page));

    const query = params.toString();
    const nextUrl = query ? `/sale?${query}` : "/sale";
    window.history.replaceState(null, "", nextUrl);
  }, [filters]);

  // Dynamic facet lists derived from published inventory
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

  const years = useMemo(
    () => Array.from(new Set(cars.map((c) => c.year))).sort((a, b) => b - a),
    [cars]
  );

  // Combine all active filters + sorting
  const filteredAndSorted = useMemo(() => {
    const minYearNum = filters.minYear ? Number(filters.minYear) : null;
    const maxYearNum = filters.maxYear ? Number(filters.maxYear) : null;
    const minPriceNum = filters.minPrice ? Number(filters.minPrice) : null;
    const maxPriceNum = filters.maxPrice ? Number(filters.maxPrice) : null;
    const maxMileageNum = filters.maxMileage ? Number(filters.maxMileage) : null;

    const matched = cars.filter((car) => {
      if (filters.make && car.make.toLowerCase() !== filters.make.toLowerCase()) {
        return false;
      }
      if (filters.model && car.model.toLowerCase() !== filters.model.toLowerCase()) {
        return false;
      }
      if (minYearNum !== null && car.year < minYearNum) return false;
      if (maxYearNum !== null && car.year > maxYearNum) return false;

      if (minPriceNum !== null && (car.sale_price === null || car.sale_price < minPriceNum)) {
        return false;
      }
      if (maxPriceNum !== null && (car.sale_price === null || car.sale_price > maxPriceNum)) {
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
        maxMileageNum !== null &&
        (car.mileage === null || car.mileage > maxMileageNum)
      ) {
        return false;
      }
      if (filters.condition && car.condition !== filters.condition) {
        return false;
      }
      if (
        filters.location &&
        (car.location || "").toLowerCase() !== filters.location.toLowerCase()
      ) {
        return false;
      }

      return true;
    });

    return [...matched].sort((a, b) => {
      if (filters.sort === "price_asc") {
        return (a.sale_price ?? Number.MAX_SAFE_INTEGER) - (b.sale_price ?? Number.MAX_SAFE_INTEGER);
      }
      if (filters.sort === "price_desc") {
        return (b.sale_price ?? 0) - (a.sale_price ?? 0);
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
    filters.minYear,
    filters.maxYear,
    filters.minPrice,
    filters.maxPrice,
    filters.transmission,
    filters.fuel,
    filters.bodyType,
    filters.maxMileage,
    filters.condition,
    filters.location,
  ].filter(Boolean).length;

  function updateFilter<K extends keyof SaleFiltersState>(
    key: K,
    value: SaleFiltersState[K]
  ) {
    setFilters((prev) => {
      const next: SaleFiltersState = {
        ...prev,
        [key]: value,
        page: key === "page" ? (value as number) : 1,
      };
      // Reset model if make changes and current model doesn't belong to new make
      if (key === "make") {
        next.model = "";
      }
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
          Filter Inventory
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

      <div className="grid grid-cols-2 gap-2.5">
        <Select
          label="Min Year"
          value={filters.minYear}
          onChange={(e) => updateFilter("minYear", e.target.value)}
          options={[
            { value: "", label: "Any" },
            ...[...years].reverse().map((y) => ({ value: String(y), label: String(y) })),
          ]}
        />
        <Select
          label="Max Year"
          value={filters.maxYear}
          onChange={(e) => updateFilter("maxYear", e.target.value)}
          options={[
            { value: "", label: "Any" },
            ...years.map((y) => ({ value: String(y), label: String(y) })),
          ]}
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Input
          label="Min GMD"
          type="number"
          min="0"
          step="50000"
          placeholder="0"
          value={filters.minPrice}
          onChange={(e) => updateFilter("minPrice", e.target.value)}
        />
        <Input
          label="Max GMD"
          type="number"
          min="0"
          step="50000"
          placeholder="Any"
          value={filters.maxPrice}
          onChange={(e) => updateFilter("maxPrice", e.target.value)}
        />
      </div>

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
        label="Max Mileage"
        value={filters.maxMileage}
        onChange={(e) => updateFilter("maxMileage", e.target.value)}
        options={[
          { value: "", label: "Any Mileage" },
          { value: "50000", label: "Under 50,000 km" },
          { value: "80000", label: "Under 80,000 km" },
          { value: "120000", label: "Under 120,000 km" },
          { value: "160000", label: "Under 160,000 km" },
        ]}
      />

      <Select
        label="Condition"
        value={filters.condition}
        onChange={(e) => updateFilter("condition", e.target.value)}
        options={[
          { value: "", label: "New & Used" },
          { value: "used", label: "Used" },
          { value: "new", label: "New" },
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
            <SectionTag tone="red">Verified Vehicles</SectionTag>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold italic uppercase">
              Cars for <span className="text-brand-red">Sale</span>
            </h1>
            <p className="text-sm sm:text-base text-brand-white/75 max-w-2xl">
              Browse inspected cars for sale across Banjul, Serrekunda, and Brikama. Every
              listing includes verified details and transparent GMD pricing.
            </p>
          </div>

          <ButtonLink href="/contact?type=car_request" variant="primary" size="md">
            Request a Specific Car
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
            <h2 className="sr-only">Available cars for sale in The Gambia</h2>
            {/* Top Controls Bar */}
            <Card surface="white" className="p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-medium text-brand-black">
                    Showing{" "}
                    <strong className="font-display text-base italic text-brand-red">
                      {filteredAndSorted.length}
                    </strong>{" "}
                    {filteredAndSorted.length === 1 ? "vehicle" : "vehicles"}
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
                  <div className="w-44">
                    <Select
                      aria-label="Sort cars"
                      value={filters.sort}
                      onChange={(e) =>
                        updateFilter("sort", e.target.value as SaleSortOption)
                      }
                      options={[
                        { value: "newest", label: "Newest First" },
                        { value: "price_asc", label: "Price: Low to High" },
                        { value: "price_desc", label: "Price: High to Low" },
                      ]}
                    />
                  </div>
                </div>
              </div>

              {/* Mobile Collapsible Filter Panel */}
              {mobileFiltersOpen && (
                <div className="mt-4 border-t border-brand-gray-border pt-4 lg:hidden">
                  {filterControls}
                </div>
              )}
            </Card>

            {/* Cars Grid or Empty State */}
            {paginatedCars.length === 0 ? (
              <Card surface="white" accentTop className="p-8 sm:p-12 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center bg-brand-gray text-brand-red clip-slant-sm">
                  <SearchX className="h-7 w-7" aria-hidden="true" />
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold italic uppercase text-brand-black">
                  No matching cars found
                </h2>
                <p className="mx-auto max-w-md text-sm text-brand-muted">
                  We source vehicles to order across The Gambia. Tell us the exact make,
                  model, and GMD budget you want and S&amp;H Auto Finder will track it down
                  for you.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  {activeFilterCount > 0 && (
                    <Button variant="outline" size="md" onClick={clearAllFilters}>
                      Clear All Filters
                    </Button>
                  )}
                  <ButtonLink href="/contact?type=car_request" variant="primary" size="md">
                    Request a Car
                  </ButtonLink>
                  <ButtonLink href={whatsappHref} variant="secondary" size="md" external>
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

                {/* Pagination */}
                {totalPages > 1 && (
                  <nav
                    aria-label="Sale pagination"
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
