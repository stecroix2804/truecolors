export type Lang = "fr" | "en";

export type Settings = {
  business_name: string;
  owner_name: string;
  address: string;
  email: string;
  phone: string;
  vat_number: string;
  business_permit: string;
  vat_rate: number;
  instagram: string;
  min_notice_hours: number;
  max_days_ahead: number;
  slot_step_minutes: number;
};

export type Service = {
  id: string;
  name_fr: string;
  name_en: string;
  description_fr: string;
  description_en: string;
  duration_minutes: number;
  price_cents: number;
  active: boolean;
  sort_order: number;
};

export type Client = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  language: Lang;
  season: string;
  notes: string;
  created_at: string;
};

export type Booking = {
  id: string;
  client_id: string;
  service_id: string;
  starts_at: string;
  ends_at: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  price_cents: number;
  discount_code: string | null;
  discount_cents: number;
  total_cents: number;
  stripe_session_id: string | null;
  stripe_payment_intent: string | null;
  refunded: boolean;
  client_message: string;
  created_at: string;
};

export type DiscountCode = {
  id: string;
  code: string;
  kind: "percent" | "fixed";
  value: number;
  expires_at: string | null;
  max_uses: number | null;
  uses: number;
  active: boolean;
};

export type Invoice = {
  id: string;
  number: string;
  booking_id: string | null;
  client_id: string;
  issued_at: string;
  description: string;
  subtotal_cents: number;
  discount_cents: number;
  total_cents: number;
  vat_rate: number;
  vat_cents: number;
  paid: boolean;
  access_token: string;
};

export type Post = {
  id: string;
  slug: string;
  title_fr: string;
  title_en: string;
  body_fr: string;
  body_en: string;
  cover_url: string;
  video_url: string;
  published: boolean;
  published_at: string | null;
  created_at: string;
};
