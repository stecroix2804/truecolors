-- True Colors by Kat: database schema.
-- Run once in Supabase: SQL Editor > New query > paste this file > Run.
-- Every table has Row Level Security on and no public policy: only the website's
-- server (with the service role key) can read or write. Nothing is exposed to browsers.

create extension if not exists pgcrypto;

-- Business details printed on invoices and shown on the site
create table if not exists settings (
  id int primary key default 1 check (id = 1),
  business_name text not null default 'True Colors by Kat',
  owner_name text not null default 'Katerina',
  address text not null default 'Kehlen, Luxembourg',
  email text not null default 'truecolorsbykat@gmail.com',
  phone text not null default '',
  vat_number text not null default '',          -- e.g. LU12345678, empty if not VAT-registered
  business_permit text not null default '',     -- autorisation d'établissement number
  vat_rate numeric(5,2) not null default 0,     -- 17 for standard Luxembourg VAT, 0 if VAT franchise
  instagram text not null default 'truecolorsbykat',
  min_notice_hours int not null default 24,     -- how soon a client can book
  max_days_ahead int not null default 90,       -- how far ahead a client can book
  slot_step_minutes int not null default 30
);
insert into settings (id) values (1) on conflict do nothing;

create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  name_fr text not null,
  name_en text not null,
  description_fr text not null default '',
  description_en text not null default '',
  duration_minutes int not null check (duration_minutes > 0),
  price_cents int not null check (price_cents >= 0),
  active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null default '',
  email text not null unique,
  phone text not null default '',
  language text not null default 'fr' check (language in ('fr','en')),
  season text not null default '',              -- colour analysis result, e.g. "Soft Autumn"
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- Weekly opening hours (weekday: 1 = Monday ... 7 = Sunday), Luxembourg local time
create table if not exists opening_hours (
  id uuid primary key default gen_random_uuid(),
  weekday int not null check (weekday between 1 and 7),
  start_time time not null,
  end_time time not null check (end_time > start_time)
);

-- Holidays and blocked periods
create table if not exists time_off (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  reason text not null default ''
);

create table if not exists discount_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,                    -- stored uppercase
  kind text not null check (kind in ('percent','fixed')),
  value int not null check (value > 0),         -- percent (1-100) or cents
  expires_at timestamptz,
  max_uses int,                                 -- null = unlimited
  uses int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id),
  service_id uuid not null references services(id),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled','completed')),
  price_cents int not null,
  discount_code text,
  discount_cents int not null default 0,
  total_cents int not null,
  stripe_session_id text unique,
  stripe_payment_intent text,
  refunded boolean not null default false,
  client_message text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists bookings_starts_at_idx on bookings (starts_at);

-- Gap-free invoice numbering per year (TC-2026-0001, TC-2026-0002 ...)
create table if not exists invoice_counters (
  year int primary key,
  last_number int not null default 0
);

create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  booking_id uuid unique references bookings(id),
  client_id uuid not null references clients(id),
  issued_at timestamptz not null default now(),
  description text not null,
  subtotal_cents int not null,                  -- price before discount, VAT included
  discount_cents int not null default 0,
  total_cents int not null,                     -- amount paid, VAT included
  vat_rate numeric(5,2) not null default 0,
  vat_cents int not null default 0,
  paid boolean not null default true,
  access_token uuid not null default gen_random_uuid()  -- lets the client open her invoice by link
);

create or replace function next_invoice_number() returns text
language plpgsql as $$
declare
  y int := extract(year from now() at time zone 'Europe/Luxembourg');
  n int;
begin
  insert into invoice_counters (year, last_number) values (y, 1)
  on conflict (year) do update set last_number = invoice_counters.last_number + 1
  returning last_number into n;
  return 'TC-' || y || '-' || lpad(n::text, 4, '0');
end $$;

-- Atomically use a discount code once (returns false if no longer usable)
create or replace function use_discount_code(p_code text) returns boolean
language plpgsql as $$
declare ok boolean;
begin
  update discount_codes
     set uses = uses + 1
   where code = upper(p_code)
     and active
     and (expires_at is null or expires_at > now())
     and (max_uses is null or uses < max_uses)
  returning true into ok;
  return coalesce(ok, false);
end $$;

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_fr text not null default '',
  title_en text not null default '',
  body_fr text not null default '',
  body_en text not null default '',
  cover_url text not null default '',
  video_url text not null default '',
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

alter table settings enable row level security;
alter table services enable row level security;
alter table clients enable row level security;
alter table opening_hours enable row level security;
alter table time_off enable row level security;
alter table discount_codes enable row level security;
alter table bookings enable row level security;
alter table invoice_counters enable row level security;
alter table invoices enable row level security;
alter table posts enable row level security;

-- Times offered for booking, chosen one by one, and client reviews (also in migrations/002)
create table if not exists available_slots (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null unique,
  created_at timestamptz not null default now()
);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references bookings(id) on delete cascade,
  client_id uuid references clients(id) on delete cascade,
  token text not null unique,
  rating int check (rating between 1 and 5),
  comment text not null default '',
  consent_publish boolean not null default false,
  submitted_at timestamptz,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

alter table available_slots enable row level security;
alter table reviews enable row level security;

-- Anonymous visit statistics (also in migrations/003)
create table if not exists page_views (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  path text not null,
  referrer text not null default '',
  country text not null default '',
  city text not null default '',
  device text not null default '',
  visitor text not null default ''
);
create index if not exists page_views_created_at on page_views (created_at);
alter table page_views enable row level security;

-- Public bucket for blog photos and videos
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

-- Starter content, to edit from the admin area
insert into services (name_fr, name_en, description_fr, description_en, duration_minutes, price_cents, sort_order)
select * from (values
  ('Analyse couleur en personne', 'In-person colour analysis',
   'Séance de deux heures à Kehlen. L''analyse couleur consiste à découvrir les couleurs qui s''accordent naturellement avec votre carnation, vos yeux et vos cheveux. Grâce à un drapage professionnel, nous trouvons votre palette parmi 35 palettes.',
   'A two-hour session in Kehlen. Colour analysis is the process of discovering which colours naturally complement your unique features, including your skin tone, eye colour and hair. Through professional draping, we find your palette among 35 palettes.',
   120, 12500, 1)
) as v
where not exists (select 1 from services);

insert into opening_hours (weekday, start_time, end_time)
select * from (values (2,'10:00'::time,'18:00'::time),(3,'10:00','18:00'),(4,'10:00','18:00'),(5,'10:00','18:00'),(6,'10:00','16:00')) as v
where not exists (select 1 from opening_hours);
