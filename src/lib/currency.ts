import type { ExchangeRates } from "@/types/database";

export type DisplayCurrency = "GMD" | "USD" | "EUR";

export const DEFAULT_EXCHANGE_RATES: ExchangeRates = {
  USD: 0.014,
  EUR: 0.013,
};

/**
 * Formats a price stored in GMD into GMD, USD, or EUR using configured exchange rates.
 */
export function formatVehiclePrice(
  gmdAmount: number | null | undefined,
  currency: DisplayCurrency = "GMD",
  rates: ExchangeRates = DEFAULT_EXCHANGE_RATES
): string {
  if (gmdAmount === null || gmdAmount === undefined || Number.isNaN(gmdAmount)) {
    return "Contact for price";
  }

  if (currency === "USD") {
    const converted = Math.round(gmdAmount * (rates.USD || DEFAULT_EXCHANGE_RATES.USD));
    return `$${new Intl.NumberFormat("en-US").format(converted)}`;
  }

  if (currency === "EUR") {
    const converted = Math.round(gmdAmount * (rates.EUR || DEFAULT_EXCHANGE_RATES.EUR));
    return `€${new Intl.NumberFormat("en-US").format(converted)}`;
  }

  return `GMD ${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(gmdAmount)}`;
}
