"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, RefreshCw, Save } from "lucide-react";
import { saveCarAction } from "@/app/admin/(protected)/cars/actions";
import {
  BODY_TYPE_OPTIONS,
  CAR_FEATURES_LIST,
  CONDITION_OPTIONS,
  FUEL_TYPE_OPTIONS,
  GAMBIA_LOCATIONS,
  STATUS_OPTIONS,
  TRANSMISSION_OPTIONS,
  generateCarSlug,
} from "@/lib/car-constants";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Input,
  SectionTag,
  Select,
  Textarea,
  useToast,
} from "@/components/ui";
import {
  CarImageUploader,
  type UploadedCarImage,
} from "@/components/admin/CarImageUploader";
import { cn } from "@/lib/utils";
import type { CarCondition, CarStatus, CarWithImages, ListingType } from "@/types/database";

export interface CarFormProps {
  initialCar?: CarWithImages | null;
}

/**
 * Full Add/Edit Vehicle form supporting Sale/Rental pricing toggle, all specs,
 * features checklist, compressed multi-image upload, slug generation, and publish state.
 */
export function CarForm({ initialCar }: CarFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const isEditing = Boolean(initialCar);

  const [listingType, setListingType] = useState<ListingType>(
    initialCar?.listing_type ?? "sale"
  );
  const [title, setTitle] = useState(initialCar?.title ?? "");
  const [slug, setSlug] = useState(initialCar?.slug ?? "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(Boolean(initialCar));

  const [make, setMake] = useState(initialCar?.make ?? "");
  const [model, setModel] = useState(initialCar?.model ?? "");
  const [year, setYear] = useState(
    initialCar?.year ? String(initialCar.year) : String(new Date().getFullYear())
  );
  const [color, setColor] = useState(initialCar?.color ?? "");
  const [mileage, setMileage] = useState(
    initialCar?.mileage !== null && initialCar?.mileage !== undefined
      ? String(initialCar.mileage)
      : ""
  );
  const [fuelType, setFuelType] = useState(initialCar?.fuel_type ?? "Petrol");
  const [transmission, setTransmission] = useState(
    initialCar?.transmission ?? "Automatic"
  );
  const [engineSize, setEngineSize] = useState(initialCar?.engine_size ?? "");
  const [bodyType, setBodyType] = useState(initialCar?.body_type ?? "SUV");
  const [condition, setCondition] = useState<CarCondition>(
    initialCar?.condition ?? "used"
  );
  const [location, setLocation] = useState(initialCar?.location ?? "Serrekunda");
  const [description, setDescription] = useState(initialCar?.description ?? "");

  // Pricing
  const [salePrice, setSalePrice] = useState(
    initialCar?.sale_price !== null && initialCar?.sale_price !== undefined
      ? String(initialCar.sale_price)
      : ""
  );
  const [rentalDay, setRentalDay] = useState(
    initialCar?.rental_price_day !== null && initialCar?.rental_price_day !== undefined
      ? String(initialCar.rental_price_day)
      : ""
  );
  const [rentalWeek, setRentalWeek] = useState(
    initialCar?.rental_price_week !== null && initialCar?.rental_price_week !== undefined
      ? String(initialCar.rental_price_week)
      : ""
  );
  const [rentalMonth, setRentalMonth] = useState(
    initialCar?.rental_price_month !== null && initialCar?.rental_price_month !== undefined
      ? String(initialCar.rental_price_month)
      : ""
  );

  // Features
  const [features, setFeatures] = useState<string[]>(initialCar?.features ?? []);
  const [customFeature, setCustomFeature] = useState("");

  // Images
  const initialImages: UploadedCarImage[] = (initialCar?.car_images ?? [])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img, idx) => ({ image_url: img.image_url, sort_order: idx }));

  const [images, setImages] = useState<UploadedCarImage[]>(initialImages);
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(
    initialCar?.cover_image_url ?? initialImages[0]?.image_url ?? null
  );
  const [removedStorageUrls, setRemovedStorageUrls] = useState<string[]>([]);

  // Publishing & status
  const [status, setStatus] = useState<CarStatus>(initialCar?.status ?? "available");
  const [isFeatured, setIsFeatured] = useState<boolean>(initialCar?.is_featured ?? false);
  const [isPublished, setIsPublished] = useState<boolean>(
    initialCar?.is_published ?? false
  );

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!slugManuallyEdited) {
      setSlug(generateCarSlug(val));
    }
    if (fieldErrors.title) {
      setFieldErrors((prev) => ({ ...prev, title: "" }));
    }
  }

  function toggleFeature(feature: string) {
    setFeatures((prev) =>
      prev.includes(feature) ? prev.filter((f) => f !== feature) : [...prev, feature]
    );
  }

  function addCustomFeature() {
    const clean = customFeature.trim();
    if (!clean) return;
    if (!features.includes(clean)) {
      setFeatures((prev) => [...prev, clean]);
    }
    setCustomFeature("");
  }

  function parseNullableNumber(val: string): number | null {
    const trimmed = val.trim();
    if (!trimmed) return null;
    const num = Number(trimmed);
    return Number.isNaN(num) ? NaN : num;
  }

  function validateClientSide(): Record<string, string> {
    const errors: Record<string, string> = {};
    if (!title.trim()) errors.title = "Title is required.";
    if (!generateCarSlug(slug || title)) errors.slug = "Slug is required.";
    if (!make.trim()) errors.make = "Make is required.";
    if (!model.trim()) errors.model = "Model is required.";

    const parsedYear = Number(year);
    const maxYear = new Date().getFullYear() + 1;
    if (!Number.isInteger(parsedYear) || parsedYear < 1950 || parsedYear > maxYear) {
      errors.year = `Enter a year between 1950 and ${maxYear}.`;
    }

    const parsedMileage = parseNullableNumber(mileage);
    if (parsedMileage !== null && (Number.isNaN(parsedMileage) || parsedMileage < 0)) {
      errors.mileage = "Enter a valid non-negative mileage.";
    }

    if (listingType === "sale") {
      const price = parseNullableNumber(salePrice);
      if (price === null || Number.isNaN(price) || price <= 0) {
        errors.sale_price = "Enter a sale price in GMD greater than 0.";
      }
    } else {
      const day = parseNullableNumber(rentalDay);
      if (day === null || Number.isNaN(day) || day <= 0) {
        errors.rental_price_day = "Enter a daily rental rate in GMD greater than 0.";
      }
      const week = parseNullableNumber(rentalWeek);
      if (week !== null && (Number.isNaN(week) || week < 0)) {
        errors.rental_price_week = "Weekly rate cannot be negative.";
      }
      const month = parseNullableNumber(rentalMonth);
      if (month !== null && (Number.isNaN(month) || month < 0)) {
        errors.rental_price_month = "Monthly rate cannot be negative.";
      }
    }

    return errors;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clientErrors = validateClientSide();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      toast({
        variant: "error",
        title: "Check form fields",
        description: "Please fix the highlighted validation errors before saving.",
      });
      return;
    }

    setFieldErrors({});
    startTransition(async () => {
      const result = await saveCarAction({
        id: initialCar?.id,
        title,
        slug: slug || generateCarSlug(title),
        listing_type: listingType,
        make,
        model,
        year: Number(year),
        color,
        mileage: parseNullableNumber(mileage),
        fuel_type: fuelType,
        transmission,
        engine_size: engineSize,
        body_type: bodyType,
        condition,
        location,
        description,
        features,
        sale_price: listingType === "sale" ? parseNullableNumber(salePrice) : null,
        rental_price_day:
          listingType === "rental" ? parseNullableNumber(rentalDay) : null,
        rental_price_week:
          listingType === "rental" ? parseNullableNumber(rentalWeek) : null,
        rental_price_month:
          listingType === "rental" ? parseNullableNumber(rentalMonth) : null,
        status,
        is_featured: isFeatured,
        is_published: isPublished,
        cover_image_url: coverImageUrl,
        images,
        removedStorageUrls,
      });

      if (!result.ok) {
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        toast({
          variant: "error",
          title: "Could not save vehicle",
          description: result.error,
        });
        return;
      }

      toast({
        variant: "success",
        title: isEditing ? "Vehicle updated" : "Vehicle created",
        description: `${title} (${isPublished ? "Published" : "Saved as Draft"})`,
      });
      router.push("/admin/cars");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Link
            href="/admin/cars"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-muted hover:text-brand-red"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Cars
          </Link>
          <div className="flex items-center gap-3">
            <SectionTag tone="red">{isEditing ? "Edit Vehicle" : "New Vehicle"}</SectionTag>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold italic uppercase text-brand-black">
            {isEditing ? initialCar?.title : "Add New Vehicle"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => router.push("/admin/cars")}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="md" isLoading={isPending}>
            <Save className="h-4 w-4" aria-hidden="true" />
            {isEditing ? "Save Changes" : "Create Vehicle"}
          </Button>
        </div>
      </div>

      {/* 1. Listing Type & Pricing */}
      <Card surface="white" accentTop>
        <CardHeader className="border-b border-brand-gray-border">
          <SectionTag>1 · Listing Type &amp; GMD Pricing</SectionTag>
        </CardHeader>
        <CardContent className="space-y-5 pt-5">
          <div>
            <p className="mb-2 text-sm font-semibold text-brand-black">
              Listing Type <span className="text-brand-red">*</span>
            </p>
            <div className="inline-flex border border-brand-black/20 bg-brand-gray p-1">
              <button
                type="button"
                onClick={() => setListingType("sale")}
                className={cn(
                  "px-5 py-2 font-display text-sm font-bold italic uppercase tracking-wider transition-colors",
                  listingType === "sale"
                    ? "bg-brand-black text-brand-white"
                    : "text-brand-black hover:text-brand-red"
                )}
              >
                For Sale
              </button>
              <button
                type="button"
                onClick={() => setListingType("rental")}
                className={cn(
                  "px-5 py-2 font-display text-sm font-bold italic uppercase tracking-wider transition-colors",
                  listingType === "rental"
                    ? "bg-brand-red text-brand-white"
                    : "text-brand-black hover:text-brand-red"
                )}
              >
                For Rental
              </button>
            </div>
          </div>

          {listingType === "sale" ? (
            <div className="max-w-sm">
              <Input
                label="Sale Price (GMD)"
                type="number"
                min="0"
                step="1000"
                required
                placeholder="e.g. 1450000"
                value={salePrice}
                error={fieldErrors.sale_price}
                onChange={(e) => setSalePrice(e.target.value)}
                helperText="Price in Gambian Dalasi (GMD)."
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input
                label="Daily Rate (GMD)"
                type="number"
                min="0"
                step="100"
                required
                placeholder="e.g. 3500"
                value={rentalDay}
                error={fieldErrors.rental_price_day}
                onChange={(e) => setRentalDay(e.target.value)}
              />
              <Input
                label="Weekly Rate (GMD)"
                type="number"
                min="0"
                step="500"
                placeholder="e.g. 21000"
                value={rentalWeek}
                error={fieldErrors.rental_price_week}
                onChange={(e) => setRentalWeek(e.target.value)}
              />
              <Input
                label="Monthly Rate (GMD)"
                type="number"
                min="0"
                step="1000"
                placeholder="e.g. 75000"
                value={rentalMonth}
                error={fieldErrors.rental_price_month}
                onChange={(e) => setRentalMonth(e.target.value)}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* 2. Core Identity & Specifications */}
      <Card surface="white">
        <CardHeader className="border-b border-brand-gray-border">
          <SectionTag>2 · Vehicle Details &amp; Specifications</SectionTag>
        </CardHeader>
        <CardContent className="space-y-4 pt-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Listing Title"
              required
              placeholder="e.g. 2019 Toyota RAV4 XLE AWD"
              value={title}
              error={fieldErrors.title}
              onChange={(e) => handleTitleChange(e.target.value)}
            />

            <div className="space-y-1.5">
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    label="URL Slug"
                    required
                    placeholder="2019-toyota-rav4-xle-awd"
                    value={slug}
                    error={fieldErrors.slug}
                    onChange={(e) => {
                      setSlugManuallyEdited(true);
                      setSlug(generateCarSlug(e.target.value));
                    }}
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSlugManuallyEdited(false);
                    setSlug(generateCarSlug(title));
                  }}
                  title="Regenerate slug from title"
                  className="mb-0.5 h-[44px]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Sync
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              label="Make"
              required
              placeholder="e.g. Toyota"
              value={make}
              error={fieldErrors.make}
              onChange={(e) => setMake(e.target.value)}
            />
            <Input
              label="Model"
              required
              placeholder="e.g. RAV4"
              value={model}
              error={fieldErrors.model}
              onChange={(e) => setModel(e.target.value)}
            />
            <Input
              label="Year"
              type="number"
              required
              min="1950"
              max={new Date().getFullYear() + 1}
              value={year}
              error={fieldErrors.year}
              onChange={(e) => setYear(e.target.value)}
            />
            <Select
              label="Condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value as CarCondition)}
              options={CONDITION_OPTIONS}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              label="Color"
              placeholder="e.g. Pearl White"
              value={color}
              onChange={(e) => setColor(e.target.value)}
            />
            <Input
              label="Mileage (km)"
              type="number"
              min="0"
              placeholder="e.g. 68500"
              value={mileage}
              error={fieldErrors.mileage}
              onChange={(e) => setMileage(e.target.value)}
            />
            <Select
              label="Fuel Type"
              value={fuelType}
              onChange={(e) => setFuelType(e.target.value)}
              options={FUEL_TYPE_OPTIONS}
            />
            <Select
              label="Transmission"
              value={transmission}
              onChange={(e) => setTransmission(e.target.value)}
              options={TRANSMISSION_OPTIONS}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Engine Size"
              placeholder="e.g. 2.5L or 2.0L Turbo"
              value={engineSize}
              onChange={(e) => setEngineSize(e.target.value)}
            />
            <Select
              label="Body Type"
              value={bodyType}
              onChange={(e) => setBodyType(e.target.value)}
              options={BODY_TYPE_OPTIONS}
            />
            <div>
              <Input
                label="Location (The Gambia)"
                list="gambia-locations"
                placeholder="e.g. Serrekunda"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              <datalist id="gambia-locations">
                {GAMBIA_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>
          </div>

          <Textarea
            label="Description"
            rows={4}
            placeholder="Describe vehicle condition, service history, documents, or rental terms..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </CardContent>
      </Card>

      {/* 3. Features Checklist */}
      <Card surface="white">
        <CardHeader className="border-b border-brand-gray-border">
          <SectionTag>3 · Features Checklist</SectionTag>
        </CardHeader>
        <CardContent className="space-y-4 pt-5">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {CAR_FEATURES_LIST.map((feat) => {
              const checked = features.includes(feat);
              return (
                <label
                  key={feat}
                  className={cn(
                    "flex items-center gap-2.5 border px-3 py-2.5 text-sm cursor-pointer transition-colors",
                    checked
                      ? "border-brand-black bg-brand-gray font-semibold text-brand-black"
                      : "border-brand-gray-border bg-brand-white text-brand-muted hover:border-brand-black/40"
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleFeature(feat)}
                    className="h-4 w-4 accent-brand-red"
                  />
                  <span>{feat}</span>
                </label>
              );
            })}
          </div>

          {/* Custom feature adder */}
          <div className="flex flex-col sm:flex-row gap-2 sm:items-end max-w-md pt-2">
            <Input
              label="Add Custom Feature"
              placeholder="e.g. Tow Hitch or Heated Seats"
              value={customFeature}
              onChange={(e) => setCustomFeature(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomFeature();
                }
              }}
            />
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={addCustomFeature}
              className="shrink-0"
            >
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>

          {features.filter(
            (f) => !(CAR_FEATURES_LIST as readonly string[]).includes(f)
          ).length > 0 && (
            <div className="flex flex-wrap gap-2">
              {features
                .filter((f) => !(CAR_FEATURES_LIST as readonly string[]).includes(f))
                .map((custom) => (
                  <button
                    key={custom}
                    type="button"
                    onClick={() => toggleFeature(custom)}
                    className="clip-slant-sm bg-brand-black px-3 py-1 text-xs font-semibold text-brand-white hover:bg-brand-red"
                    title="Click to remove"
                  >
                    {custom} &times;
                  </button>
                ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 4. Multi-Image Upload */}
      <Card surface="white">
        <CardHeader className="border-b border-brand-gray-border">
          <SectionTag tone="red">4 · Photos &amp; Cover Selection</SectionTag>
        </CardHeader>
        <CardContent className="pt-5">
          <CarImageUploader
            carId={initialCar?.id}
            images={images}
            coverImageUrl={coverImageUrl}
            onChange={(nextImages, nextCover) => {
              setImages(nextImages);
              setCoverImageUrl(nextCover);
            }}
            onTrackRemovedUrl={(url) =>
              setRemovedStorageUrls((prev) => [...prev, url])
            }
          />
        </CardContent>
      </Card>

      {/* 5. Status, Featured & Publish Controls */}
      <Card surface="white" accentTop>
        <CardHeader className="border-b border-brand-gray-border">
          <SectionTag>5 · Status &amp; Visibility</SectionTag>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-5 pt-5 md:grid-cols-3 md:items-center">
          <Select
            label="Availability Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as CarStatus)}
            options={STATUS_OPTIONS}
          />

          <label className="flex items-center justify-between gap-3 border border-brand-gray-border bg-brand-gray/50 p-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-brand-black">Featured Vehicle</p>
              <p className="text-xs text-brand-muted">Highlight on the Home page</p>
            </div>
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-5 w-5 accent-brand-red"
            />
          </label>

          <label className="flex items-center justify-between gap-3 border border-brand-gray-border bg-brand-gray/50 p-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-brand-black">
                {isPublished ? "Published (Live)" : "Draft (Hidden)"}
              </p>
              <p className="text-xs text-brand-muted">
                {isPublished
                  ? "Visible to the public website"
                  : "Saved privately in admin only"}
              </p>
            </div>
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-5 w-5 accent-brand-red"
            />
          </label>
        </CardContent>
      </Card>

      {/* Bottom Submit Bar */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => router.push("/admin/cars")}
          disabled={isPending}
        >
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="lg" isLoading={isPending}>
          <Save className="h-4 w-4" aria-hidden="true" />
          {isEditing ? "Save Changes" : "Create Vehicle"}
        </Button>
      </div>
    </form>
  );
}
