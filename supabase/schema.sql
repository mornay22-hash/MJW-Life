-- ============================================================
-- MJW Life Radar — Supabase Schema
-- Run this in your Supabase SQL editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- TABLES
-- ============================================================

create table public.life_items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  category text not null default 'personal',
  item_type text not null default 'task',
  priority text not null default 'medium',
  status text not null default 'new',
  due_date date,
  amount numeric(12, 2),
  person text,
  next_action text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  life_item_id uuid references public.life_items(id) on delete set null,
  title text not null,
  category text not null default 'other',
  file_path text not null,
  file_type text,
  notes text,
  uploaded_at timestamptz not null default now()
);

create table public.money_items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  amount numeric(12, 2) not null default 0,
  due_date date,
  recurring boolean not null default false,
  status text not null default 'unpaid',
  proof_document_id uuid references public.documents(id) on delete set null,
  notes text,
  created_at timestamptz not null default now()
);

create table public.people_followups (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  person_name text not null,
  topic text not null,
  last_contact_date date,
  next_followup_date date,
  status text not null default 'active',
  notes text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.life_items enable row level security;
alter table public.documents enable row level security;
alter table public.money_items enable row level security;
alter table public.people_followups enable row level security;

-- life_items policies
create policy "Users can manage own life_items"
  on public.life_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- documents policies
create policy "Users can manage own documents"
  on public.documents for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- money_items policies
create policy "Users can manage own money_items"
  on public.money_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- people_followups policies
create policy "Users can manage own followups"
  on public.people_followups for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- STORAGE
-- ============================================================

-- Create private storage bucket for documents
insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;

-- Only allow authenticated users to access their own files
create policy "Users can upload own documents"
  on storage.objects for insert
  with check (
    bucket_id = 'documents' and
    auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can read own documents"
  on storage.objects for select
  using (
    bucket_id = 'documents' and
    auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can delete own documents"
  on storage.objects for delete
  using (
    bucket_id = 'documents' and
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- ============================================================
-- INDEXES (performance)
-- ============================================================

create index on public.life_items (user_id, status);
create index on public.life_items (user_id, due_date);
create index on public.money_items (user_id, status);
create index on public.people_followups (user_id, next_followup_date);
