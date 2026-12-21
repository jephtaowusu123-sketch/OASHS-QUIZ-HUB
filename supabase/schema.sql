create table if not exists public.leaderboard_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  username text not null check (char_length(username) between 3 and 24),
  score integer not null default 0 check (score >= 0),
  created_at timestamptz not null default now()
);

create unique index if not exists leaderboard_profiles_username_lower_key
  on public.leaderboard_profiles (lower(username));

alter table public.leaderboard_profiles enable row level security;

create policy "Authenticated users can view leaderboard"
  on public.leaderboard_profiles for select
  to authenticated
  using (true);

create policy "Users can create their own leaderboard profile"
  on public.leaderboard_profiles for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own leaderboard profile"
  on public.leaderboard_profiles for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update on public.leaderboard_profiles to authenticated;
