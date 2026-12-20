-- 002: times chosen one by one by Katerina, and client reviews.
-- Run once in Supabase: SQL Editor > New query > paste > Run.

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
