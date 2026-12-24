import type { Metadata } from "next";
import { getPublishedCarsByType, getPublicSiteSettings } from "@/lib/public-data";
import { SaleCatalog, type SaleSortOption } from "@/components/sale/SaleCatalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cars for Sale in The Gambia",
  description:
    "Browse verified cars for sale in Banjul, Serrekunda, and Brikama. Filter by make, model, year, GMD price, transmission, and mileage.",
  alternates: {
    canonical: "/sale",
  },
  openGraph: {
    title: "Cars for Sale in The Gambia | S&H Auto Finder",
    description:
      "Browse verified cars for sale in The Gambia with transparent GMD pricing and inspection support.",
    url: "/sale",
    type: "website",
  },
};

interface SalePageSearchParams {
  make?: string;
  model?: string;
  minYear?: string;
  maxYear?: string;
  minPrice?: string;
  maxPrice?: string;
  transmission?: string;
  fuel?: string;
  bodyType?: string;
  maxMileage?: string;
  condition?: string;
  location?: string;
  sort?: string;
  page?: string;
}

export default async function SalePage({
  searchParams,
}: {
  searchParams: Promise<SalePageSearchParams>;
}) {
  const [params, cars, settings] = await Promise.all([
    searchParams,
    getPublishedCarsByType("sale"),
    getPublicSiteSettings(),
  ]);

  const sortValue: SaleSortOption =
    params.sort === "price_asc" || params.sort === "price_desc"
      ? params.sort
      : "newest";

  const whatsappDigits = settings.whatsapp_number.replace(/\D/g, "");
  const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    "Hello S&H Auto Finder, I am looking for a car to buy in The Gambia."
  )}`;

  return (
    <SaleCatalog
      cars={cars}
      exchangeRates={settings.exchange_rates}
      whatsappHref={whatsappHref}
      initialFilters={{
        make: params.make ?? "",
        model: params.model ?? "",
        minYear: params.minYear ?? "",
        maxYear: params.maxYear ?? "",
        minPrice: params.minPrice ?? "",
        maxPrice: params.maxPrice ?? "",
        transmission: params.transmission ?? "",
        fuel: params.fuel ?? "",
        bodyType: params.bodyType ?? "",
        maxMileage: params.maxMileage ?? "",
        condition: params.condition ?? "",
        location: params.location ?? "",
        sort: sortValue,
        page: Number(params.page) || 1,
      }}
    />
  );
}
