import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Car,
  CheckCircle2,
  ClipboardList,
  MessageSquare,
  Plus,
  Tag,
} from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { createClient } from "@/lib/supabase/server";
import { ButtonLink, Card, CardContent, CardHeader, SectionTag } from "@/components/ui";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string }>;
}) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const supabase = await createClient();

  const [
    totalCarsRes,
    availableCarsRes,
    soldCarsRes,
    rentedCarsRes,
    newRequestsRes,
    newEnquiriesRes,
    latestRequestsRes,
  ] = await Promise.all([
    supabase.from("cars").select("id", { count: "exact", head: true }),
    supabase
      .from("cars")
      .select("id", { count: "exact", head: true })
      .eq("status", "available"),
    supabase
      .from("cars")
      .select("id", { count: "exact", head: true })
      .eq("status", "sold"),
    supabase
      .from("cars")
      .select("id", { count: "exact", head: true })
      .eq("status", "rented"),
    supabase
      .from("rental_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
    supabase
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
    supabase
      .from("rental_requests")
      .select(
        "id, customer_name, phone, pickup_date, return_date, pickup_location, status, created_at, cars(title)"
      )
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const stats = [
    {
      label: "Total Listings",
      value: totalCarsRes.count ?? 0,
      href: "/admin/cars",
      icon: Car,
      highlight: false,
    },
    {
      label: "Available",
      value: availableCarsRes.count ?? 0,
      href: "/admin/cars",
      icon: CheckCircle2,
      highlight: false,
    },
    {
      label: "Sold",
      value: soldCarsRes.count ?? 0,
      href: "/admin/cars",
      icon: Tag,
      highlight: false,
    },
    {
      label: "Rented",
      value: rentedCarsRes.count ?? 0,
      href: "/admin/cars",
      icon: Car,
      highlight: false,
    },
    {
      label: "New Requests",
      value: newRequestsRes.count ?? 0,
      href: "/admin/rental-requests",
      icon: ClipboardList,
      highlight: (newRequestsRes.count ?? 0) > 0,
    },
    {
      label: "New Enquiries",
      value: newEnquiriesRes.count ?? 0,
      href: "/admin/enquiries",
      icon: MessageSquare,
      highlight: (newEnquiriesRes.count ?? 0) > 0,
    },
  ];

  const latestRequests = latestRequestsRes.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <SectionTag tone="red">Overview</SectionTag>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold italic uppercase text-brand-black">
            Admin <span className="text-brand-red">Dashboard</span>
          </h1>
          <p className="text-sm text-brand-muted">
            Signed in as <strong className="text-brand-black">{admin.email}</strong> (
            {admin.role === "super_admin" ? "Super Admin" : "Staff"}).
          </p>
        </div>

        <ButtonLink href="/admin/cars/new" variant="primary" size="md">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add New Car
        </ButtonLink>
      </div>

      {params.denied === "team" && (
        <div
          role="alert"
          className="flex items-start gap-3 border-l-4 border-brand-red bg-brand-white p-4 shadow-card"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-brand-red" />
          <div>
            <p className="font-semibold text-brand-red">
              Access denied: Team Access is restricted to Super Admins.
            </p>
            <p className="mt-0.5 text-xs text-brand-muted">
              Your account has the Staff role, so you cannot view or modify team permissions.
            </p>
          </div>
        </div>
      )}

      {/* KPI Totals Grid */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} href={stat.href} className="block group">
              <Card
                surface="white"
                interactive
                className={cn(
                  "h-full p-4 space-y-2",
                  stat.highlight && "border-brand-red ring-1 ring-brand-red/30 bg-brand-red/[0.03]"
                )}
              >
                <div className="flex items-center justify-between">
                  <Icon
                    className={cn(
                      "h-5 w-5",
                      stat.highlight ? "text-brand-red" : "text-brand-black"
                    )}
                    aria-hidden="true"
                  />
                  {stat.highlight && (
                    <span className="clip-slant-sm bg-brand-red px-1.5 py-0.5 font-display text-[10px] font-bold italic uppercase text-brand-white">
                      New
                    </span>
                  )}
                </div>
                <p
                  className={cn(
                    "font-display text-3xl sm:text-4xl font-extrabold italic leading-none",
                    stat.highlight ? "text-brand-red" : "text-brand-black"
                  )}
                >
                  {stat.value}
                </p>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted group-hover:text-brand-black">
                  {stat.label}
                </p>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Latest Rental Requests */}
      <Card surface="white" accentTop>
        <CardHeader className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-gray-border">
          <div>
            <SectionTag tone="red">Recent Activity</SectionTag>
            <h2 className="mt-1.5 font-display text-2xl font-bold italic uppercase text-brand-black">
              Latest Rental Requests
            </h2>
          </div>
          <Link
            href="/admin/rental-requests"
            className="inline-flex items-center gap-1 font-display text-sm font-bold italic uppercase tracking-wider text-brand-red hover:underline"
          >
            View All
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </CardHeader>

        <CardContent className="p-0">
          {latestRequests.length === 0 ? (
            <div className="p-8 text-center text-sm text-brand-muted">
              No rental requests received yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-gray text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  <tr>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Vehicle</th>
                    <th className="px-4 py-3">Dates</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-gray-border">
                  {latestRequests.map((req) => {
                    const car = Array.isArray(req.cars) ? req.cars[0] : req.cars;
                    const isNew = req.status === "new";

                    return (
                      <tr
                        key={req.id}
                        className={cn(
                          "hover:bg-brand-gray/50",
                          isNew && "bg-brand-red/[0.05] border-l-4 border-l-brand-red"
                        )}
                      >
                        <td className="px-4 py-3 font-semibold text-brand-black whitespace-nowrap">
                          {req.customer_name}
                        </td>
                        <td className="px-4 py-3 text-brand-muted whitespace-nowrap">
                          {req.phone}
                        </td>
                        <td className="px-4 py-3 text-brand-black">
                          {car?.title ?? "—"}
                        </td>
                        <td className="px-4 py-3 text-xs text-brand-muted whitespace-nowrap">
                          {req.pickup_date} &rarr; {req.return_date}
                        </td>
                        <td className="px-4 py-3 text-xs text-brand-muted">
                          {req.pickup_location}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              "clip-slant-sm inline-block px-2.5 py-0.5 font-display text-xs font-bold italic uppercase",
                              isNew
                                ? "bg-brand-red text-brand-white"
                                : "bg-brand-black text-brand-white"
                            )}
                          >
                            {req.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
