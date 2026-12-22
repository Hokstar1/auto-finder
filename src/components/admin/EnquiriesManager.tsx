"use client";

import React, { useMemo, useState, useTransition } from "react";
import { MessageCircle, Phone, Search, X } from "lucide-react";
import { updateEnquiryStatusAction } from "@/app/admin/(protected)/enquiries/actions";
import { formatGmd } from "@/lib/car-constants";
import {
  Button,
  ButtonLink,
  Card,
  CardContent,
  Input,
  SectionTag,
  Select,
  useToast,
} from "@/components/ui";
import { cn } from "@/lib/utils";
import type { Enquiry, EnquiryStatus, EnquiryType } from "@/types/database";

export interface EnquiryRow extends Enquiry {
  car_title: string | null;
}

export interface EnquiriesManagerProps {
  enquiries: EnquiryRow[];
}

const STATUS_STYLES: Record<EnquiryStatus, string> = {
  new: "bg-brand-red text-brand-white",
  contacted: "bg-brand-black text-brand-white",
  closed: "bg-brand-gray text-brand-muted border border-brand-gray-border",
};

function buildWhatsAppHref(enq: EnquiryRow): string {
  const digits = enq.phone.replace(/\D/g, "");
  const subject =
    enq.type === "car_request"
      ? `your car request (${enq.wanted_make || ""} ${enq.wanted_model || ""})`
      : enq.car_title
        ? `your enquiry about ${enq.car_title}`
        : "your enquiry";
  const text = `Hello ${enq.name}, this is S&H Auto Finder following up on ${subject.trim()}.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/**
 * Admin Enquiries inbox handling both General Enquiries and "Request a Car" submissions.
 */
export function EnquiriesManager({ enquiries }: EnquiriesManagerProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | EnquiryType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | EnquiryStatus>("all");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((enq) => {
      if (typeFilter !== "all" && enq.type !== typeFilter) return false;
      if (statusFilter !== "all" && enq.status !== statusFilter) return false;
      if (q) {
        const hay = [
          enq.name,
          enq.phone,
          enq.email ?? "",
          enq.car_title ?? "",
          enq.wanted_make ?? "",
          enq.wanted_model ?? "",
          enq.message ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [enquiries, search, typeFilter, statusFilter]);

  function handleStatusChange(enq: EnquiryRow, nextStatus: EnquiryStatus) {
    startTransition(async () => {
      const res = await updateEnquiryStatusAction({ id: enq.id, status: nextStatus });
      if (!res.ok) {
        toast({
          variant: "error",
          title: "Update failed",
          description: res.error,
        });
        return;
      }
      toast({
        variant: "success",
        title: `Enquiry marked ${nextStatus}`,
        description: enq.name,
      });
    });
  }

  const newCount = enquiries.filter((e) => e.status === "new").length;
  const hasFilters =
    Boolean(search.trim()) || typeFilter !== "all" || statusFilter !== "all";

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <SectionTag tone="red">Leads Inbox</SectionTag>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold italic uppercase text-brand-black">
            Enquiries &amp; <span className="text-brand-red">Car Requests</span>
          </h1>
          {newCount > 0 && (
            <span className="clip-slant-sm bg-brand-red px-2.5 py-1 font-display text-xs font-bold italic uppercase text-brand-white">
              {newCount} New
            </span>
          )}
        </div>
        <p className="text-sm text-brand-muted">
          Follow up on general enquiries, vehicle messages, and custom &ldquo;Request a
          Car&rdquo; submissions.
        </p>
      </div>

      {/* Filters */}
      <Card surface="white" className="p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5 relative">
            <Input
              label="Search enquiries"
              placeholder="Name, phone, vehicle, message..."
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
              label="Type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as "all" | EnquiryType)}
              options={[
                { value: "all", label: "All Types" },
                { value: "general", label: "General Enquiry" },
                { value: "car_request", label: "Request a Car" },
              ]}
            />
          </div>

          <div className="lg:col-span-3">
            <Select
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | EnquiryStatus)}
              options={[
                { value: "all", label: "All Statuses" },
                { value: "new", label: "New" },
                { value: "contacted", label: "Contacted" },
                { value: "closed", label: "Closed" },
              ]}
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
                  setTypeFilter("all");
                  setStatusFilter("all");
                }}
              >
                <X className="h-4 w-4" />
                Clear
              </Button>
            )}
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card surface="white" className="p-10 text-center space-y-2">
          <p className="font-display text-2xl font-bold italic uppercase text-brand-black">
            No enquiries found
          </p>
          <p className="text-sm text-brand-muted">
            {hasFilters
              ? "Try clearing your filters."
              : "Customer messages and car requests will appear here."}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((enq) => {
            const isNew = enq.status === "new";
            const isCarRequest = enq.type === "car_request";

            return (
              <Card
                key={enq.id}
                surface="white"
                className={cn(
                  "p-5 space-y-4",
                  isNew && "border-l-4 border-l-brand-red bg-brand-red/[0.02]"
                )}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "clip-slant-sm px-2.5 py-0.5 font-display text-xs font-bold italic uppercase",
                          STATUS_STYLES[enq.status]
                        )}
                      >
                        {enq.status}
                      </span>
                      <span
                        className={cn(
                          "clip-slant-sm px-2.5 py-0.5 font-display text-xs font-bold italic uppercase",
                          isCarRequest
                            ? "bg-brand-black text-brand-white"
                            : "bg-brand-gray text-brand-black"
                        )}
                      >
                        {isCarRequest ? "Request a Car" : "General Enquiry"}
                      </span>
                      <span className="text-xs text-brand-muted">
                        {new Date(enq.created_at).toLocaleString()}
                      </span>
                    </div>

                    <h2 className="font-display text-2xl font-extrabold italic uppercase text-brand-black">
                      {enq.name}
                    </h2>
                    <p className="text-xs text-brand-muted">
                      <strong className="text-brand-black">{enq.phone}</strong>
                      {enq.email ? ` · ${enq.email}` : ""}
                      {enq.car_title ? ` · Car: ${enq.car_title}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      aria-label={`Status for ${enq.name}`}
                      value={enq.status}
                      disabled={isPending}
                      onChange={(e) =>
                        handleStatusChange(enq, e.target.value as EnquiryStatus)
                      }
                      className="border border-brand-black/20 bg-brand-white px-2.5 py-2 text-xs font-semibold text-brand-black"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="closed">Closed</option>
                    </select>

                    <ButtonLink
                      href={buildWhatsAppHref(enq)}
                      variant="primary"
                      size="sm"
                      external
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </ButtonLink>

                    <ButtonLink
                      href={`tel:${enq.phone.replace(/[^\d+]/g, "")}`}
                      variant="outline"
                      size="sm"
                      external
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call
                    </ButtonLink>
                  </div>
                </div>

                {/* Request a Car structured specs */}
                {isCarRequest && (
                  <CardContent className="p-3.5 bg-brand-gray border border-brand-gray-border grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-brand-muted">Wanted Make</span>
                      <p className="font-semibold text-brand-black">
                        {enq.wanted_make || "Any"}
                      </p>
                    </div>
                    <div>
                      <span className="text-brand-muted">Wanted Model</span>
                      <p className="font-semibold text-brand-black">
                        {enq.wanted_model || "Any"}
                      </p>
                    </div>
                    <div>
                      <span className="text-brand-muted">Year Range</span>
                      <p className="font-semibold text-brand-black">
                        {enq.wanted_year_from || "Any"} &ndash;{" "}
                        {enq.wanted_year_to || "Any"}
                      </p>
                    </div>
                    <div>
                      <span className="text-brand-muted">Budget</span>
                      <p className="font-display text-sm font-bold italic text-brand-red">
                        {enq.wanted_budget ? formatGmd(enq.wanted_budget) : "Flexible"}
                      </p>
                    </div>
                  </CardContent>
                )}

                {enq.message && (
                  <p className="text-sm text-brand-black whitespace-pre-line border-t border-brand-gray-border pt-3">
                    {enq.message}
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
