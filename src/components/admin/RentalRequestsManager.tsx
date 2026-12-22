"use client";

import React, { useMemo, useState, useTransition } from "react";
import {
  Calendar,
  MapPin,
  MessageCircle,
  Phone,
  Save,
  Search,
  X,
} from "lucide-react";
import {
  saveRentalRequestNotesAction,
  updateRentalRequestStatusAction,
} from "@/app/admin/(protected)/rental-requests/actions";
import {
  Button,
  ButtonLink,
  Card,
  CardContent,
  Input,
  SectionTag,
  Select,
  Textarea,
  useToast,
} from "@/components/ui";
import { cn } from "@/lib/utils";
import type { RentalRequest, RentalRequestStatus } from "@/types/database";

export interface RentalRequestRow extends RentalRequest {
  car_title: string;
  car_slug: string | null;
  car_status: string | null;
}

export interface RentalRequestsManagerProps {
  requests: RentalRequestRow[];
}

const STATUS_BADGE_STYLES: Record<RentalRequestStatus, string> = {
  new: "bg-brand-red text-brand-white",
  contacted: "bg-brand-black text-brand-white",
  confirmed: "bg-brand-black text-brand-white ring-2 ring-brand-red/60",
  completed: "bg-brand-gray text-brand-black border border-brand-black/25",
  cancelled: "bg-brand-gray text-brand-muted line-through border border-brand-gray-border",
};

const STATUS_FLOW: { value: RentalRequestStatus; label: string; hint?: string }[] = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "confirmed", label: "Confirmed", hint: "Sets car to Rented" },
  { value: "completed", label: "Completed", hint: "Sets car to Available" },
  { value: "cancelled", label: "Cancelled", hint: "Sets car to Available" },
];

function buildCustomerWhatsAppHref(req: RentalRequestRow): string {
  const digits = req.phone.replace(/\D/g, "");
  const message = `Hello ${req.customer_name}, this is S&H Auto Finder regarding your rental request for ${req.car_title} (${req.pickup_date} to ${req.return_date}, pickup at ${req.pickup_location}).`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Admin Rental Requests inbox with search, status/date filters, detail drawer,
 * one-tap WhatsApp contact, private notes, and car status auto-sync.
 */
export function RentalRequestsManager({ requests }: RentalRequestsManagerProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | RentalRequestStatus>("all");
  const [dateFilter, setDateFilter] = useState("");
  const [selected, setSelected] = useState<RentalRequestRow | null>(null);
  const [notesDraft, setNotesDraft] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((req) => {
      if (statusFilter !== "all" && req.status !== statusFilter) return false;
      if (dateFilter && req.pickup_date !== dateFilter) return false;
      if (q) {
        const hay = `${req.customer_name} ${req.phone} ${req.car_title} ${req.pickup_location}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [requests, search, statusFilter, dateFilter]);

  function openDrawer(req: RentalRequestRow) {
    setSelected(req);
    setNotesDraft(req.admin_notes ?? "");
  }

  function handleStatusChange(req: RentalRequestRow, nextStatus: RentalRequestStatus) {
    startTransition(async () => {
      const result = await updateRentalRequestStatusAction({
        requestId: req.id,
        status: nextStatus,
      });

      if (!result.ok) {
        toast({
          variant: "error",
          title: "Status update failed",
          description: result.error,
        });
        return;
      }

      const carMsg =
        nextStatus === "confirmed"
          ? " Vehicle status set to Rented."
          : nextStatus === "completed" || nextStatus === "cancelled"
            ? " Vehicle returned to Available."
            : "";

      toast({
        variant: "success",
        title: `Marked as ${nextStatus}`,
        description: `${req.customer_name}.${carMsg}`,
      });

      if (selected?.id === req.id) {
        setSelected({
          ...selected,
          status: nextStatus,
          car_status:
            nextStatus === "confirmed"
              ? "rented"
              : nextStatus === "completed" || nextStatus === "cancelled"
                ? "available"
                : selected.car_status,
        });
      }
    });
  }

  function handleSaveNotes() {
    if (!selected) return;
    startTransition(async () => {
      const res = await saveRentalRequestNotesAction({
        requestId: selected.id,
        adminNotes: notesDraft,
      });
      if (!res.ok) {
        toast({
          variant: "error",
          title: "Could not save notes",
          description: res.error,
        });
        return;
      }
      setSelected({ ...selected, admin_notes: notesDraft.trim() || null });
      toast({
        variant: "success",
        title: "Admin notes saved",
      });
    });
  }

  const newCount = requests.filter((r) => r.status === "new").length;
  const hasFilters = Boolean(search.trim()) || statusFilter !== "all" || Boolean(dateFilter);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <SectionTag tone="red">Bookings Inbox</SectionTag>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold italic uppercase text-brand-black">
            Rental <span className="text-brand-red">Requests</span>
          </h1>
          {newCount > 0 && (
            <span className="clip-slant-sm bg-brand-red px-2.5 py-1 font-display text-xs font-bold italic uppercase text-brand-white">
              {newCount} New
            </span>
          )}
        </div>
        <p className="text-sm text-brand-muted">
          Confirming a request marks the vehicle as <strong>Rented</strong>. Completing or
          cancelling returns it to <strong>Available</strong>.
        </p>
      </div>

      {/* Filters */}
      <Card surface="white" className="p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5 relative">
            <Input
              label="Search by customer or car"
              placeholder="Name, phone, car title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
            <Search
              className="pointer-events-none absolute left-3 top-[38px] h-4 w-4 text-brand-muted"
              aria-hidden="true"
            />
          </div>

          <div className="lg:col-span-3">
            <Select
              label="Status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "all" | RentalRequestStatus)
              }
              options={[
                { value: "all", label: "All Statuses" },
                { value: "new", label: "New" },
                { value: "contacted", label: "Contacted" },
                { value: "confirmed", label: "Confirmed" },
                { value: "completed", label: "Completed" },
                { value: "cancelled", label: "Cancelled" },
              ]}
            />
          </div>

          <div className="lg:col-span-3">
            <Input
              label="Pickup Date"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </div>

          <div className="lg:col-span-1">
            {hasFilters && (
              <Button
                variant="outline"
                size="sm"
                fullWidth
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setDateFilter("");
                }}
              >
                <X className="h-4 w-4" />
                Clear
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Requests Table */}
      {filtered.length === 0 ? (
        <Card surface="white" className="p-10 text-center space-y-2">
          <p className="font-display text-2xl font-bold italic uppercase text-brand-black">
            No rental requests found
          </p>
          <p className="text-sm text-brand-muted">
            {hasFilters
              ? "Try clearing your search or filters."
              : "New booking requests from /rental vehicle pages will appear here."}
          </p>
        </Card>
      ) : (
        <Card surface="white">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-gray text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  <tr>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Car</th>
                    <th className="px-4 py-3">Dates</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Received</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-gray-border">
                  {filtered.map((req) => {
                    const isNew = req.status === "new";
                    return (
                      <tr
                        key={req.id}
                        className={cn(
                          "cursor-pointer transition-colors hover:bg-brand-gray/60",
                          isNew && "bg-brand-red/[0.04] border-l-4 border-l-brand-red"
                        )}
                        onClick={() => openDrawer(req)}
                      >
                        <td className="px-4 py-3.5 font-semibold text-brand-black whitespace-nowrap">
                          {req.customer_name}
                        </td>
                        <td className="px-4 py-3.5 text-brand-muted whitespace-nowrap">
                          {req.phone}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-brand-black">
                          {req.car_title}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-brand-muted whitespace-nowrap">
                          {req.pickup_date} &rarr; {req.return_date}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-brand-muted">
                          {req.pickup_location}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={cn(
                              "clip-slant-sm inline-block px-2.5 py-0.5 font-display text-xs font-bold italic uppercase",
                              STATUS_BADGE_STYLES[req.status]
                            )}
                          >
                            {req.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-brand-muted whitespace-nowrap">
                          {new Date(req.created_at).toLocaleString()}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openDrawer(req);
                            }}
                            className="border border-brand-black/25 px-3 py-1 text-xs font-semibold text-brand-black hover:border-brand-red hover:text-brand-red"
                          >
                            Open
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Detail Slide-Over Drawer */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Rental request details"
        >
          <div
            className="fixed inset-0 bg-brand-black/60 backdrop-blur-[1px]"
            onClick={() => setSelected(null)}
            aria-hidden="true"
          />

          <div className="relative z-10 flex h-full w-full max-w-lg flex-col bg-brand-white shadow-2xl overflow-hidden">
            {/* Top racing bar */}
            <div className="flex h-1.5 w-full shrink-0">
              <span className="w-2/3 bg-brand-black" />
              <span className="w-1/3 bg-brand-red" />
            </div>

            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-brand-gray-border px-5 py-4 shrink-0">
              <div className="space-y-1">
                <span
                  className={cn(
                    "clip-slant-sm inline-block px-2.5 py-0.5 font-display text-xs font-bold italic uppercase",
                    STATUS_BADGE_STYLES[selected.status]
                  )}
                >
                  {selected.status}
                </span>
                <h2 className="font-display text-2xl font-extrabold italic uppercase text-brand-black">
                  {selected.customer_name}
                </h2>
                <p className="text-xs text-brand-muted">
                  Submitted {new Date(selected.created_at).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close drawer"
                className="inline-flex h-9 w-9 items-center justify-center border border-brand-black/15 text-brand-black hover:border-brand-red hover:text-brand-red"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
              {/* One-tap Contact on WhatsApp */}
              <div className="flex flex-wrap gap-2.5">
                <ButtonLink
                  href={buildCustomerWhatsAppHref(selected)}
                  variant="primary"
                  size="md"
                  external
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Contact on WhatsApp
                </ButtonLink>
                <ButtonLink
                  href={`tel:${selected.phone.replace(/[^\d+]/g, "")}`}
                  variant="outline"
                  size="md"
                  external
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call Customer
                </ButtonLink>
              </div>

              {/* Request Summary */}
              <div className="border border-brand-gray-border bg-brand-gray p-4 space-y-3 text-sm">
                <div>
                  <span className="text-xs uppercase tracking-wider text-brand-muted">
                    Vehicle
                  </span>
                  <p className="font-display text-lg font-bold italic uppercase text-brand-black">
                    {selected.car_title}
                  </p>
                  {selected.car_status && (
                    <p className="text-xs text-brand-muted">
                      Current car status:{" "}
                      <strong className="uppercase text-brand-red">
                        {selected.car_status}
                      </strong>
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-brand-gray-border">
                  <div className="flex items-start gap-2">
                    <Calendar className="mt-0.5 h-4 w-4 text-brand-red shrink-0" />
                    <div>
                      <span className="text-xs text-brand-muted">Pickup &rarr; Return</span>
                      <p className="font-semibold text-brand-black">
                        {selected.pickup_date} &rarr; {selected.return_date}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 text-brand-red shrink-0" />
                    <div>
                      <span className="text-xs text-brand-muted">Pickup Location</span>
                      <p className="font-semibold text-brand-black">
                        {selected.pickup_location}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-brand-gray-border grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <p>
                    <strong className="text-brand-black">Phone:</strong> {selected.phone}
                  </p>
                  <p>
                    <strong className="text-brand-black">Email:</strong>{" "}
                    {selected.email || "—"}
                  </p>
                </div>

                {selected.message && (
                  <div className="pt-2 border-t border-brand-gray-border">
                    <span className="text-xs text-brand-muted">Customer Message</span>
                    <p className="mt-1 text-brand-black whitespace-pre-line">
                      {selected.message}
                    </p>
                  </div>
                )}
              </div>

              {/* Status Workflow */}
              <div className="space-y-2.5">
                <SectionTag>Update Status</SectionTag>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {STATUS_FLOW.map((step) => {
                    const active = selected.status === step.value;
                    return (
                      <button
                        key={step.value}
                        type="button"
                        disabled={isPending || active}
                        onClick={() => handleStatusChange(selected, step.value)}
                        className={cn(
                          "border px-3 py-2 text-left transition-colors disabled:cursor-default",
                          active
                            ? "border-brand-red bg-brand-red text-brand-white"
                            : "border-brand-black/20 bg-brand-white text-brand-black hover:border-brand-red"
                        )}
                      >
                        <p className="font-display text-sm font-bold italic uppercase">
                          {step.label}
                        </p>
                        {step.hint && (
                          <p
                            className={cn(
                              "text-[10px]",
                              active ? "text-brand-white/85" : "text-brand-muted"
                            )}
                          >
                            {step.hint}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Private Admin Notes */}
              <div className="space-y-3 border-t border-brand-gray-border pt-4">
                <Textarea
                  label="Private Admin Notes"
                  rows={4}
                  placeholder="Driver assignment, deposit agreed, ID verified, follow-up call notes..."
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  isLoading={isPending}
                  onClick={handleSaveNotes}
                >
                  <Save className="h-4 w-4" />
                  Save Notes
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
