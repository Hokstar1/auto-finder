import Link from "next/link";
import Image from "next/image";
import { Calendar, Fuel, Gauge, MapPin, Settings2 } from "lucide-react";
import { formatVehiclePrice, type DisplayCurrency } from "@/lib/currency";
import { Badge, ButtonLink, Card, CardContent, CardFooter } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { Car, ExchangeRates } from "@/types/database";

export interface CarCardProps {
  car: Car;
  currency?: DisplayCurrency;
  exchangeRates?: ExchangeRates;
  surface?: "white" | "gray";
}

/**
 * Reusable public vehicle card displaying cover photo, title, year, key specs,
 * GMD/converted price, status badge, and View Details CTA.
 */
export function CarCard({
  car,
  currency = "GMD",
  exchangeRates,
  surface = "white",
}: CarCardProps) {
  const isRental = car.listing_type === "rental";
  const primaryPrice = isRental
    ? formatVehiclePrice(car.rental_price_day, currency, exchangeRates)
    : formatVehiclePrice(car.sale_price, currency, exchangeRates);

  const detailHref = `/cars/${car.slug}`;
  const coverImageAlt = `${car.title} — ${isRental ? "car available for rent" : "car for sale"} in The Gambia`;

  return (
    <Card surface={surface} interactive accentTop className="flex h-full flex-col">
      {/* Cover Image */}
      <Link
        href={detailHref}
        className="group relative block aspect-[16/10] w-full overflow-hidden bg-brand-gray"
      >
        {car.cover_image_url ? (
          <Image
            src={car.cover_image_url}
            alt={coverImageAlt}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            loading="lazy"
            unoptimized={car.cover_image_url.toLowerCase().endsWith(".svg")}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-brand-gray text-xs font-medium text-brand-muted">
            Photo coming soon
          </div>
        )}

        {/* Top-left Listing Type Tag */}
        <span
          className={cn(
            "clip-slant-sm absolute left-3 top-3 px-2.5 py-1 font-display text-xs font-bold italic uppercase tracking-wider text-brand-white shadow-sm",
            isRental ? "bg-brand-red" : "bg-brand-black"
          )}
        >
          {isRental ? "For Rent" : "For Sale"}
        </span>

        {/* Top-right Status Badge */}
        <div className="absolute right-3 top-3 shadow-sm">
          <Badge status={car.status} />
        </div>
      </Link>

      {/* Body */}
      <CardContent className="flex-1 space-y-3 pt-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-brand-muted">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-brand-red" aria-hidden="true" />
              {car.year}
            </span>
            {car.location && (
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-red" aria-hidden="true" />
                <span className="truncate">{car.location}</span>
              </span>
            )}
          </div>

          <Link href={detailHref} className="block group">
            <h3 className="font-display text-xl sm:text-2xl font-extrabold italic uppercase text-brand-black group-hover:text-brand-red transition-colors line-clamp-1">
              {car.title}
            </h3>
          </Link>
        </div>

        {/* Key specs row */}
        <div className="grid grid-cols-3 gap-2 border-t border-brand-gray-border pt-3 text-xs text-brand-muted">
          <div className="flex items-center gap-1.5 min-w-0">
            <Settings2 className="h-3.5 w-3.5 shrink-0 text-brand-black" aria-hidden="true" />
            <span className="truncate">{car.transmission || "Auto"}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Fuel className="h-3.5 w-3.5 shrink-0 text-brand-black" aria-hidden="true" />
            <span className="truncate">{car.fuel_type || "Petrol"}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Gauge className="h-3.5 w-3.5 shrink-0 text-brand-black" aria-hidden="true" />
            <span className="truncate">
              {car.mileage !== null && car.mileage !== undefined
                ? `${car.mileage.toLocaleString()} km`
                : car.body_type || "Verified"}
            </span>
          </div>
        </div>
      </CardContent>

      {/* Price & CTA */}
      <CardFooter className="mt-auto">
        <div className="min-w-0">
          <p className="font-display text-xl sm:text-2xl font-extrabold italic text-brand-red leading-none">
            {primaryPrice}
            {isRental && (
              <span className="ml-1 text-xs font-semibold not-italic text-brand-muted">
                / day
              </span>
            )}
          </p>
          {isRental && (car.rental_price_week || car.rental_price_month) && (
            <p className="mt-1 text-[11px] text-brand-muted">
              {[
                car.rental_price_week
                  ? `${formatVehiclePrice(car.rental_price_week, currency, exchangeRates)} / wk`
                  : null,
                car.rental_price_month
                  ? `${formatVehiclePrice(car.rental_price_month, currency, exchangeRates)} / mo`
                  : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
        </div>

        <ButtonLink href={detailHref} variant="secondary" size="sm">
          View Details
        </ButtonLink>
      </CardFooter>
    </Card>
  );
}
