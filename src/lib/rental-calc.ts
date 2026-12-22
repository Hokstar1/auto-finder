export interface RentalEstimate {
  days: number;
  estimatedGmd: number | null;
  breakdownLabel: string;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Parses a YYYY-MM-DD date string to UTC midnight timestamp, or null if invalid.
 */
export function parseIsoDateUtc(dateStr: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [year, month, day] = dateStr.split("-").map(Number);
  const utc = Date.UTC(year, month - 1, day);
  const check = new Date(utc);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return utc;
}

/**
 * Returns today's date formatted as YYYY-MM-DD in local UTC/GMT (The Gambia is GMT+0).
 */
export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Calculates rental day count and estimated GMD total from daily, weekly, and monthly rates.
 * Returns null if dates are missing or returnDate is before pickupDate.
 */
export function calculateRentalEstimate(params: {
  pickupDate: string;
  returnDate: string;
  dayRate: number | null;
  weekRate: number | null;
  monthRate: number | null;
}): RentalEstimate | null {
  const start = parseIsoDateUtc(params.pickupDate);
  const end = parseIsoDateUtc(params.returnDate);

  if (start === null || end === null || end < start) {
    return null;
  }

  const diffDays = Math.round((end - start) / MS_PER_DAY);
  const days = Math.max(1, diffDays);

  if (!params.dayRate || params.dayRate <= 0) {
    return { days, estimatedGmd: null, breakdownLabel: `${days} day(s)` };
  }

  let remaining = days;
  let total = 0;

  if (params.monthRate && params.monthRate > 0 && remaining >= 30) {
    const months = Math.floor(remaining / 30);
    total += months * params.monthRate;
    remaining %= 30;
  }

  if (params.weekRate && params.weekRate > 0 && remaining >= 7) {
    const weeks = Math.floor(remaining / 7);
    total += weeks * params.weekRate;
    remaining %= 7;
  }

  total += remaining * params.dayRate;

  return {
    days,
    estimatedGmd: total,
    breakdownLabel: `${days} ${days === 1 ? "day" : "days"}`,
  };
}
