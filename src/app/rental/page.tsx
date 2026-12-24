import type { Metadata } from "next";
import { getPublishedCarsByType, getPublicSiteSettings } from "@/lib/public-data";
import { RentalCatalog, type RentalSortOption } from "@/components/rental/RentalCatalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Car Rentals in The Gambia",
  description:
    "Rent reliable sedans and 4x4 SUVs in The Gambia with daily, weekly, and monthly GMD rates. Banjul Airport, Serrekunda, and Kololi delivery.",
  alternates: {
    canonical: "/rental",
  },
  openGraph: {
    title: "Car Rentals in The Gambia | S&H Auto Finder",
    description:
      "Affordable daily, weekly, and monthly car rentals across Banjul, Serrekunda, and Brikama.",
    url: "/rental",
    type: "website",
  },
};

interface RentalPageSearchParams {
  make?: string;
  model?: string;
  maxPrice?: string;
  transmission?: string;
  fuel?: string;
  bodyType?: string;
  location?: string;
  availability?: string;
  sort?: string;
  page?: string;
}

export default async function RentalPage({
  searchParams,
}: {
  searchParams: Promise<RentalPageSearchParams>;
}) {
  const [params, cars, settings] = await Promise.all([
    searchParams,
    getPublishedCarsByType("rental"),
    getPublicSiteSettings(),
  ]);

  const sortValue: RentalSortOption =
    params.sort === "rate_asc" || params.sort === "rate_desc"
      ? params.sort
      : "newest";

  const whatsappDigits = settings.whatsapp_number.replace(/\D/g, "");
  const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    "Hello S&H Auto Finder, I would like to rent a car in The Gambia."
  )}`;

  return (
    <RentalCatalog
      cars={cars}
      exchangeRates={settings.exchange_rates}
      whatsappHref={whatsappHref}
      initialFilters={{
        make: params.make ?? "",
        model: params.model ?? "",
        maxPrice: params.maxPrice ?? "",
        transmission: params.transmission ?? "",
        fuel: params.fuel ?? "",
        bodyType: params.bodyType ?? "",
        location: params.location ?? "",
        availability: params.availability ?? "",
        sort: sortValue,
        page: Number(params.page) || 1,
      }}
    />
  );
}
