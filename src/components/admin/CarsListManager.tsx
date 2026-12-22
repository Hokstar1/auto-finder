"use client";

import React, { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  Copy,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteCarAction,
  duplicateCarAction,
  toggleCarFeaturedAction,
  toggleCarPublishedAction,
  updateCarStatusAction,
} from "@/app/admin/(protected)/cars/actions";
import { formatGmd } from "@/lib/car-constants";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  CardContent,
  Input,
  Modal,
  SectionTag,
  Select,
  useToast,
} from "@/components/ui";
import { cn } from "@/lib/utils";
import type { Car, CarStatus } from "@/types/database";

export interface CarsListManagerProps {
  cars: Car[];
}

/**
 * Interactive Admin Cars inventory list with search, filters, inline toggles, and quick actions.
 */
export function CarsListManager({ cars }: CarsListManagerProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "sale" | "rental">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | CarStatus>("all");
  const [publishFilter, setPublishFilter] = useState<"all" | "published" | "draft">("all");
  const [carToDelete, setCarToDelete] = useState<Car | null>(null);

  const filteredCars = useMemo(() => {
    const q = search.trim().toLowerCase();

    return cars.filter((car) => {
      if (typeFilter !== "all" && car.listing_type !== typeFilter) return false;
      if (statusFilter !== "all" && car.status !== statusFilter) return false;
      if (publishFilter === "published" && !car.is_published) return false;
      if (publishFilter === "draft" && car.is_published) return false;

      if (q) {
        const haystack = [
          car.title,
          car.make,
          car.model,
          car.location ?? "",
          car.slug,
          String(car.year),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [cars, search, typeFilter, statusFilter, publishFilter]);

  const hasFilters =
    Boolean(search.trim()) ||
    typeFilter !== "all" ||
    statusFilter !== "all" ||
    publishFilter !== "all";

  function clearFilters() {
    setSearch("");
    setTypeFilter("all");
    setStatusFilter("all");
    setPublishFilter("all");
  }

  function handleTogglePublish(car: Car) {
    startTransition(async () => {
      const next = !car.is_published;
      const res = await toggleCarPublishedAction(car.id, next);
      if (!res.ok) {
        toast({ variant: "error", title: "Update failed", description: res.error });
        return;
      }
      toast({
        variant: "success",
        title: next ? "Car published" : "Moved to draft",
        description: car.title,
      });
    });
  }

  function handleToggleFeatured(car: Car) {
    startTransition(async () => {
      const next = !car.is_featured;
      const res = await toggleCarFeaturedAction(car.id, next);
      if (!res.ok) {
        toast({ variant: "error", title: "Update failed", description: res.error });
        return;
      }
      toast({
        variant: "success",
        title: next ? "Marked as Featured" : "Removed from Featured",
        description: car.title,
      });
    });
  }

  function handleStatusChange(car: Car, nextStatus: CarStatus) {
    startTransition(async () => {
      const res = await updateCarStatusAction(car.id, nextStatus);
      if (!res.ok) {
        toast({ variant: "error", title: "Status update failed", description: res.error });
        return;
      }
      toast({
        variant: "success",
        title: `Status set to ${nextStatus}`,
        description: car.title,
      });
    });
  }

  function handleDuplicate(car: Car) {
    startTransition(async () => {
      const res = await duplicateCarAction(car.id);
      if (!res.ok) {
        toast({ variant: "error", title: "Duplicate failed", description: res.error });
        return;
      }
      toast({
        variant: "success",
        title: "Listing duplicated as Draft",
        description: `Created a draft copy of ${car.title}.`,
      });
    });
  }

  function confirmDelete() {
    if (!carToDelete) return;
    const target = carToDelete;
    startTransition(async () => {
      const res = await deleteCarAction(target.id);
      setCarToDelete(null);
      if (!res.ok) {
        toast({ variant: "error", title: "Delete failed", description: res.error });
        return;
      }
      toast({
        variant: "success",
        title: "Vehicle deleted",
        description: target.title,
      });
    });
  }

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <SectionTag tone="red">Inventory</SectionTag>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold italic uppercase text-brand-black">
            Cars <span className="text-brand-red">Management</span>
          </h1>
          <p className="text-sm text-brand-muted">
            {cars.length} total {cars.length === 1 ? "listing" : "listings"} &middot;{" "}
            {cars.filter((c) => c.is_published).length} published
          </p>
        </div>

        <ButtonLink href="/admin/cars/new" variant="primary" size="md">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add New Car
        </ButtonLink>
      </div>

      {/* Search & Filters */}
      <Card surface="white" className="p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <div className="relative">
              <Input
                label="Search vehicles"
                placeholder="Title, make, model, location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
              <Search
                className="pointer-events-none absolute left-3 top-[38px] h-4 w-4 text-brand-muted"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <Select
              label="Type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as "all" | "sale" | "rental")}
              options={[
                { value: "all", label: "All Types" },
                { value: "sale", label: "For Sale" },
                { value: "rental", label: "For Rental" },
              ]}
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | CarStatus)}
              options={[
                { value: "all", label: "All Statuses" },
                { value: "available", label: "Available" },
                { value: "reserved", label: "Reserved" },
                { value: "sold", label: "Sold" },
                { value: "rented", label: "Rented" },
              ]}
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              label="Visibility"
              value={publishFilter}
              onChange={(e) =>
                setPublishFilter(e.target.value as "all" | "published" | "draft")
              }
              options={[
                { value: "all", label: "All" },
                { value: "published", label: "Published" },
                { value: "draft", label: "Drafts" },
              ]}
            />
          </div>

          <div className="lg:col-span-1 flex justify-end">
            {hasFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                fullWidth
                onClick={clearFilters}
                title="Clear filters"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Clear
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Empty state */}
      {filteredCars.length === 0 ? (
        <Card surface="white" className="p-10 text-center space-y-4">
          <p className="font-display text-2xl font-bold italic uppercase text-brand-black">
            No vehicles match your filters
          </p>
          <p className="text-sm text-brand-muted">
            {hasFilters
              ? "Try clearing your search or filter selections."
              : "Add your first car for sale or rental to get started."}
          </p>
          <div className="flex justify-center gap-3">
            {hasFilters ? (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear Filters
              </Button>
            ) : (
              <ButtonLink href="/admin/cars/new" variant="primary" size="sm">
                <Plus className="h-4 w-4" />
                Add First Car
              </ButtonLink>
            )}
          </div>
        </Card>
      ) : (
        <>
          {/* Desktop Table */}
          <Card surface="white" className="hidden lg:block">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-brand-gray text-xs font-semibold uppercase tracking-wider text-brand-muted">
                    <tr>
                      <th className="px-4 py-3">Vehicle</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Visibility</th>
                      <th className="px-4 py-3 text-center">Featured</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-gray-border">
                    {filteredCars.map((car) => (
                      <tr key={car.id} className="hover:bg-brand-gray/40">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="h-14 w-20 shrink-0 overflow-hidden border border-brand-gray-border bg-brand-gray">
                              {car.cover_image_url ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={car.cover_image_url}
                                  alt={car.title}
                                  className="h-full w-full object-cover"
                                  loading="lazy"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-[10px] text-brand-muted">
                                  No photo
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <Link
                                href={`/admin/cars/${car.id}/edit`}
                                className="font-display text-lg font-bold italic uppercase text-brand-black hover:text-brand-red transition-colors block truncate max-w-[260px]"
                              >
                                {car.title}
                              </Link>
                              <p className="text-xs text-brand-muted">
                                {car.year} &middot; {car.make} {car.model}
                                {car.location ? ` · ${car.location}` : ""}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <span
                            className={cn(
                              "clip-slant-sm inline-block px-2.5 py-0.5 font-display text-xs font-bold italic uppercase",
                              car.listing_type === "sale"
                                ? "bg-brand-black text-brand-white"
                                : "bg-brand-red text-brand-white"
                            )}
                          >
                            {car.listing_type}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 font-display text-base font-bold italic text-brand-red whitespace-nowrap">
                          {car.listing_type === "sale"
                            ? formatGmd(car.sale_price)
                            : `${formatGmd(car.rental_price_day)} / day`}
                        </td>

                        <td className="px-4 py-3.5">
                          <select
                            aria-label={`Status for ${car.title}`}
                            value={car.status}
                            disabled={isPending}
                            onChange={(e) =>
                              handleStatusChange(car, e.target.value as CarStatus)
                            }
                            className="border border-brand-black/20 bg-brand-white px-2.5 py-1.5 text-xs font-semibold text-brand-black"
                          >
                            <option value="available">Available</option>
                            <option value="reserved">Reserved</option>
                            <option value="sold">Sold</option>
                            <option value="rented">Rented</option>
                          </select>
                        </td>

                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleTogglePublish(car)}
                            className={cn(
                              "inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold border transition-colors",
                              car.is_published
                                ? "border-brand-black bg-brand-black text-brand-white hover:bg-brand-red hover:border-brand-red"
                                : "border-brand-black/25 bg-brand-gray text-brand-black hover:border-brand-black"
                            )}
                          >
                            {car.is_published ? (
                              <>
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                Published
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                                Draft
                              </>
                            )}
                          </button>
                        </td>

                        <td className="px-4 py-3.5 text-center">
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleToggleFeatured(car)}
                            aria-label={
                              car.is_featured ? "Unfeature vehicle" : "Feature vehicle"
                            }
                            title={car.is_featured ? "Featured on Home" : "Mark as Featured"}
                            className={cn(
                              "inline-flex h-8 w-8 items-center justify-center border transition-colors",
                              car.is_featured
                                ? "border-brand-red bg-brand-red text-brand-white"
                                : "border-brand-black/20 text-brand-muted hover:border-brand-red hover:text-brand-red"
                            )}
                          >
                            <Star
                              className={cn("h-4 w-4", car.is_featured && "fill-current")}
                            />
                          </button>
                        </td>

                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              href={`/admin/cars/${car.id}/edit`}
                              title="Edit vehicle"
                              className="inline-flex items-center gap-1 border border-brand-black/20 px-2.5 py-1.5 text-xs font-semibold text-brand-black hover:border-brand-black hover:bg-brand-black hover:text-brand-white transition-colors"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              Edit
                            </Link>
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => handleDuplicate(car)}
                              title="Duplicate listing"
                              className="inline-flex items-center justify-center border border-brand-black/20 p-1.5 text-brand-black hover:border-brand-black hover:bg-brand-gray transition-colors"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => setCarToDelete(car)}
                              title="Delete listing"
                              className="inline-flex items-center justify-center border border-brand-black/20 p-1.5 text-brand-black hover:border-brand-red hover:bg-brand-red hover:text-brand-white transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Mobile Cards */}
          <div className="grid grid-cols-1 gap-4 lg:hidden">
            {filteredCars.map((car) => (
              <Card key={car.id} surface="white" accentTop className="p-4 space-y-3">
                <div className="flex gap-3">
                  <div className="h-20 w-24 shrink-0 overflow-hidden border border-brand-gray-border bg-brand-gray">
                    {car.cover_image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={car.cover_image_url}
                        alt={car.title}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] text-brand-muted">
                        No photo
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={cn(
                          "clip-slant-sm px-2 py-0.5 font-display text-[11px] font-bold italic uppercase",
                          car.listing_type === "sale"
                            ? "bg-brand-black text-brand-white"
                            : "bg-brand-red text-brand-white"
                        )}
                      >
                        {car.listing_type}
                      </span>
                      <Badge status={car.status} />
                      <span className="text-[11px] font-semibold text-brand-muted">
                        {car.is_published ? "Published" : "Draft"}
                      </span>
                    </div>
                    <Link
                      href={`/admin/cars/${car.id}/edit`}
                      className="block font-display text-lg font-bold italic uppercase text-brand-black truncate"
                    >
                      {car.title}
                    </Link>
                    <p className="font-display text-base font-bold italic text-brand-red">
                      {car.listing_type === "sale"
                        ? formatGmd(car.sale_price)
                        : `${formatGmd(car.rental_price_day)} / day`}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-brand-gray-border">
                  <select
                    aria-label={`Status for ${car.title}`}
                    value={car.status}
                    disabled={isPending}
                    onChange={(e) =>
                      handleStatusChange(car, e.target.value as CarStatus)
                    }
                    className="border border-brand-black/20 bg-brand-white px-2.5 py-2 text-xs font-semibold"
                  >
                    <option value="available">Available</option>
                    <option value="reserved">Reserved</option>
                    <option value="sold">Sold</option>
                    <option value="rented">Rented</option>
                  </select>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleTogglePublish(car)}
                    className="border border-brand-black/20 px-2.5 py-2 text-xs font-semibold"
                  >
                    {car.is_published ? "Unpublish" : "Publish"}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleToggleFeatured(car)}
                    className={cn(
                      "inline-flex items-center gap-1 border px-2.5 py-1.5 text-xs font-semibold",
                      car.is_featured
                        ? "border-brand-red bg-brand-red text-brand-white"
                        : "border-brand-black/20 text-brand-black"
                    )}
                  >
                    <Star className={cn("h-3.5 w-3.5", car.is_featured && "fill-current")} />
                    {car.is_featured ? "Featured" : "Feature"}
                  </button>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/cars/${car.id}/edit`}
                      className="border border-brand-black px-3 py-1.5 text-xs font-semibold"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDuplicate(car)}
                      className="border border-brand-black/20 px-2.5 py-1.5 text-xs font-semibold"
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => setCarToDelete(car)}
                      className="border border-brand-red text-brand-red px-2.5 py-1.5 text-xs font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Delete confirmation modal */}
      <Modal
        isOpen={Boolean(carToDelete)}
        onClose={() => setCarToDelete(null)}
        title="Delete Vehicle"
        description="This permanently removes the listing and its images."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCarToDelete(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isPending}
              onClick={confirmDelete}
            >
              Delete Permanently
            </Button>
          </>
        }
      >
        <p className="text-sm text-brand-black">
          Are you sure you want to delete <strong>{carToDelete?.title}</strong>?
        </p>
      </Modal>
    </div>
  );
}
