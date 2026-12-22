export const CAR_FEATURES_LIST = [
  "Air Conditioning",
  "Leather Seats",
  "Bluetooth",
  "Reverse Camera",
  "Sunroof",
  "GPS Navigation",
  "Push Start",
  "Keyless Entry",
  "Cruise Control",
  "Alloy Wheels",
  "Apple CarPlay",
  "Android Auto",
  "4x4 / AWD",
  "Parking Sensors",
  "ABS Brakes",
  "USB Ports",
  "Tinted Windows",
  "Roof Rack",
] as const;

export const FUEL_TYPE_OPTIONS = [
  { value: "Petrol", label: "Petrol" },
  { value: "Diesel", label: "Diesel" },
  { value: "Hybrid", label: "Hybrid" },
  { value: "Electric", label: "Electric" },
];

export const TRANSMISSION_OPTIONS = [
  { value: "Automatic", label: "Automatic" },
  { value: "Manual", label: "Manual" },
];

export const BODY_TYPE_OPTIONS = [
  { value: "SUV", label: "SUV" },
  { value: "Sedan", label: "Sedan" },
  { value: "Pickup Truck", label: "Pickup Truck" },
  { value: "Hatchback", label: "Hatchback" },
  { value: "Coupe", label: "Coupe" },
  { value: "Van / Minibus", label: "Van / Minibus" },
  { value: "Wagon", label: "Wagon" },
];

export const CONDITION_OPTIONS = [
  { value: "used", label: "Used" },
  { value: "new", label: "New" },
];

export const STATUS_OPTIONS = [
  { value: "available", label: "Available" },
  { value: "reserved", label: "Reserved" },
  { value: "sold", label: "Sold" },
  { value: "rented", label: "Rented" },
];

export const GAMBIA_LOCATIONS = [
  "Serrekunda",
  "Banjul",
  "Kololi / Senegambia",
  "Bijilo",
  "Kotu",
  "Brusubi",
  "Bakau",
  "Brikama",
  "Sukuta",
] as const;

/**
 * Converts a car title into a clean URL-safe slug.
 */
export function generateCarSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Formats a numeric GMD amount cleanly.
 */
export function formatGmd(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return "—";
  }
  return `GMD ${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
}
