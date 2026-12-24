import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPublishedCarBySlug,
  getPublicSiteSettings,
  getSimilarPublishedCars,
} from "@/lib/public-data";
import { formatVehiclePrice } from "@/lib/currency";
import { SITE_CONFIG } from "@/lib/site-config";
import { SITE_URL } from "@/lib/seo";
import { CarDetailClient } from "@/components/cars/CarDetailClient";
import { CarCard } from "@/components/public/CarCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { SectionTag } from "@/components/ui";

export const dynamic = "force-dynamic";

function resolveAbsoluteImageUrl(url: string | null): string {
  const fallback = `${SITE_URL}/placeholders/sale-rav4.svg`;
  if (!url) return fallback;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${SITE_URL}${url.startsWith("/") ? url : `/${url}`}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const car = await getPublishedCarBySlug(slug);

  if (!car) {
    return {
      title: "Vehicle Not Found",
      robots: { index: false, follow: false },
    };
  }

  const priceText =
    car.listing_type === "rental"
      ? `${formatVehiclePrice(car.rental_price_day)} / day`
      : formatVehiclePrice(car.sale_price);

  const title = `${car.title} — ${priceText}`;
  const description =
    car.description?.slice(0, 155) ||
    `${car.year} ${car.make} ${car.model} (${car.transmission || "Automatic"}, ${
      car.fuel_type || "Petrol"
    }) in ${car.location || "The Gambia"} — ${priceText}.`;

  const ogImage = resolveAbsoluteImageUrl(
    car.cover_image_url || car.car_images[0]?.image_url || null
  );
  const canonicalUrl = `${SITE_URL}/cars/${car.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | ${SITE_CONFIG.name}`,
      description,
      url: canonicalUrl,
      type: "website",
      siteName: SITE_CONFIG.name,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: car.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_CONFIG.name}`,
      description,
      images: [ogImage],
    },
  };
}

export default async function CarDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [car, settings] = await Promise.all([
    getPublishedCarBySlug(slug),
    getPublicSiteSettings(),
  ]);

  if (!car) {
    notFound();
  }

  const similarCars = await getSimilarPublishedCars(car, 3);
  const carPageUrl = `${SITE_URL}/cars/${car.slug}`;
  const primaryImage = resolveAbsoluteImageUrl(
    car.cover_image_url || car.car_images[0]?.image_url || null
  );

  const price = car.listing_type === "rental" ? car.rental_price_day : car.sale_price;
  const offer =
    price !== null && price !== undefined
      ? {
          "@type": "Offer",
          priceCurrency: "GMD",
          availability:
            car.status === "available"
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          url: carPageUrl,
          // Rental prices are daily rates; use a UnitPriceSpecification so
          // search engines do not read them as purchase prices.
          ...(car.listing_type === "rental"
            ? {
                priceSpecification: {
                  "@type": "UnitPriceSpecification",
                  price,
                  priceCurrency: "GMD",
                  unitText: "DAY",
                },
              }
            : { price }),
        }
      : undefined;

  const vehicleSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Vehicle",
    name: car.title,
    description: car.description || car.title,
    brand: { "@type": "Brand", name: car.make },
    model: car.model,
    modelDate: String(car.year),
    vehicleTransmission: car.transmission || undefined,
    fuelType: car.fuel_type || undefined,
    bodyType: car.body_type || undefined,
    color: car.color || undefined,
    mileageFromOdometer:
      car.mileage !== null && car.mileage !== undefined
        ? { "@type": "QuantitativeValue", value: car.mileage, unitCode: "KMT" }
        : undefined,
    itemCondition:
      car.condition === "new"
        ? "https://schema.org/NewCondition"
        : "https://schema.org/UsedCondition",
    image: primaryImage,
    url: carPageUrl,
    offers: offer,
  };

  return (
    <div className="bg-brand-gray py-8 sm:py-12">
      <JsonLd data={vehicleSchema} />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        <CarDetailClient
          car={car}
          exchangeRates={settings.exchange_rates}
          whatsappNumber={settings.whatsapp_number}
          phoneNumber={settings.phone}
          carPageUrl={carPageUrl}
        />

        {similarCars.length > 0 && (
          <section className="space-y-6 border-t border-brand-gray-border pt-10">
            <div className="space-y-2">
              <SectionTag tone="red">More Options</SectionTag>
              <h2 className="font-display text-3xl font-extrabold italic uppercase text-brand-black">
                Similar <span className="text-brand-red">Vehicles</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {similarCars.map((similar) => (
                <CarCard
                  key={similar.id}
                  car={similar}
                  exchangeRates={settings.exchange_rates}
                  surface="white"
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
