-- Spot 2 Study schema (Specification 2 Data Schema Document)
-- Six entities: users, study_locations, reviews, favorites, categories, location_categories.
-- Run in Supabase SQL editor before 02_seed.sql.

-- User: students and administrators.
create table if not exists public.users (
  user_id uuid primary key default gen_random_uuid(),
  username text not null unique,
  phone_number text unique,
  role text not null default 'student' check (role in ('student', 'administrator')),
  created_at timestamptz not null default now(),
  email text unique,
  constraint users_email_or_phone check (email is not null or phone_number is not null)
);

-- StudyLocation: study spot information.
-- operating_hours is free text until its format is agreed (TASK-LIST Open Question 3).
-- noise_level has no fixed values until they are agreed (TASK-LIST Open Question 1).
create table if not exists public.study_locations (
  location_id uuid primary key default gen_random_uuid(),
  name text not null,
  address text not null,
  operating_hours text not null,
  noise_level text not null,
  wifi_available boolean not null,
  amenities text not null,
  description text,
  photo_url text,
  status text not null default 'open' check (status in ('open', 'closed')),
  closure_reason text,
  external_place_id text
);

-- Review: student ratings and feedback.
-- seating_feedback and wifi_feedback stay nullable until TASK-LIST Open Question 5 is answered.
create table if not exists public.reviews (
  review_id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (user_id) on delete cascade,
  location_id uuid not null references public.study_locations (location_id) on delete cascade,
  star_rating integer not null check (star_rating between 1 and 5),
  comments text,
  visit_datetime timestamptz not null default now(),
  seating_feedback text,
  wifi_feedback text,
  created_at timestamptz not null default now()
);

-- Favorite: locations saved by users; one save per user and location.
create table if not exists public.favorites (
  favorite_id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (user_id) on delete cascade,
  location_id uuid not null references public.study_locations (location_id) on delete cascade,
  saved_at timestamptz not null default now(),
  constraint favorites_user_location_unique unique (user_id, location_id)
);

-- Category: library, coffee shop, park, on-campus, ...
create table if not exists public.categories (
  category_id uuid primary key default gen_random_uuid(),
  category_name text not null unique,
  description text,
  created_at timestamptz not null default now()
);

-- LocationCategory: links study locations to one or more categories.
create table if not exists public.location_categories (
  location_category_id uuid primary key default gen_random_uuid(),
  location_id uuid not null references public.study_locations (location_id) on delete cascade,
  category_id uuid not null references public.categories (category_id) on delete cascade,
  assigned_at timestamptz not null default now(),
  constraint location_categories_location_category_unique unique (location_id, category_id)
);

-- The starter's sample assignments table is replaced by the Spot 2 Study tables.
drop table if exists public.assignments;

-- Row Level Security on, with no policies: Supabase's anon and authenticated roles get no rows,
-- so data is reached only through the Express API (service role bypasses RLS).
-- Add policies in 03_policies.sql if the client ever needs direct access.
alter table public.users enable row level security;
alter table public.study_locations enable row level security;
alter table public.reviews enable row level security;
alter table public.favorites enable row level security;
alter table public.categories enable row level security;
alter table public.location_categories enable row level security;

-- Newer Supabase projects don't grant table access to service_role automatically,
-- so the API would get "permission denied" without these.
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
