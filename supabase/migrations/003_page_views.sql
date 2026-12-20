-- 003: anonymous visit statistics shown in the admin (no cookie, no IP stored).
-- Run once in Supabase: SQL Editor > New query > paste > Run.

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
