-- One row per account: the two things the sign up form asks for besides the
-- address and the password. Only the owner can read or change it.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  store_name text not null default '' check (char_length(store_name) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Rows are made by the trigger below and go with the account.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, store_name) on public.profiles to authenticated;

create policy "Owner reads the profile" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy "Owner changes the profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- Outside the exposed schemas, so the API cannot call it.
create function private.create_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, store_name)
  values (
    new.id,
    left(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 120),
    left(btrim(coalesce(new.raw_user_meta_data ->> 'store_name', '')), 120)
  );
  return new;
end;
$$;
revoke all on function private.create_profile() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.create_profile();

create function private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
revoke all on function private.touch_updated_at() from public, anon, authenticated;

create trigger profiles_touch
  before update on public.profiles
  for each row execute function private.touch_updated_at();
