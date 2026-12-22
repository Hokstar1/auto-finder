export type ListingType = "sale" | "rental";
export type CarCondition = "new" | "used";
export type CarStatus = "available" | "reserved" | "sold" | "rented";
export type RentalRequestStatus =
  | "new"
  | "contacted"
  | "confirmed"
  | "completed"
  | "cancelled";
export type EnquiryType = "general" | "car_request";
export type EnquiryStatus = "new" | "contacted" | "closed";
export type AdminRole = "super_admin" | "staff";

export interface Car {
  id: string;
  title: string;
  slug: string;
  listing_type: ListingType;
  make: string;
  model: string;
  year: number;
  color: string | null;
  mileage: number | null;
  fuel_type: string | null;
  transmission: string | null;
  engine_size: string | null;
  body_type: string | null;
  condition: CarCondition;
  location: string | null;
  description: string | null;
  features: string[];
  sale_price: number | null;
  rental_price_day: number | null;
  rental_price_week: number | null;
  rental_price_month: number | null;
  status: CarStatus;
  is_featured: boolean;
  is_published: boolean;
  cover_image_url: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CarImage {
  id: string;
  car_id: string;
  image_url: string;
  sort_order: number;
}

export interface CarWithImages extends Car {
  car_images: CarImage[];
}

export interface RentalRequest {
  id: string;
  car_id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  pickup_date: string;
  return_date: string;
  pickup_location: string;
  message: string | null;
  status: RentalRequestStatus;
  admin_notes: string | null;
  created_at: string;
}

export interface Enquiry {
  id: string;
  car_id: string | null;
  name: string;
  phone: string;
  email: string | null;
  message: string | null;
  type: EnquiryType;
  wanted_make: string | null;
  wanted_model: string | null;
  wanted_budget: number | null;
  wanted_year_from: number | null;
  wanted_year_to: number | null;
  status: EnquiryStatus;
  created_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  role: AdminRole;
  added_by: string | null;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  admin_email: string;
  action: string;
  entity: string;
  entity_id: string | null;
  created_at: string;
}

export interface TestimonialItem {
  name: string;
  location: string;
  quote: string;
}

export interface ExchangeRates {
  USD: number;
  EUR: number;
}

export interface SiteSettings {
  id: number;
  whatsapp_number: string;
  phone: string;
  email: string;
  address: string;
  opening_hours: string;
  social_links: {
    facebook?: string;
    instagram?: string;
    tiktok?: string;
  };
  hero_text: {
    tagline?: string;
    subtitle?: string;
  };
  testimonials: TestimonialItem[];
  exchange_rates: ExchangeRates;
  updated_at: string;
}
