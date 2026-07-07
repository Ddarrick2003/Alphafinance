-- Run this once in Supabase: Project > SQL Editor > New query > paste > Run

create table if not exists public.user_finance_data (
  user_id uuid references auth.users(id) on delete cascade primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

alter table public.user_finance_data enable row level security;

create policy "Users can view own data"
  on public.user_finance_data for select
  using (auth.uid() = user_id);

create policy "Users can insert own data"
  on public.user_finance_data for insert
  with check (auth.uid() = user_id);

create policy "Users can update own data"
  on public.user_finance_data for update
  using (auth.uid() = user_id);
