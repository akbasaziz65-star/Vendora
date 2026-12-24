-- Data of the panel. One shop per account; every other row belongs to a shop.
-- Sellers read their own rows. They write only the columns granted below:
-- orders, sales, usage and the plan come from the backend (service_role).

create table public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'starter', 'pro')),
  billing text not null default 'monthly' check (billing in ('monthly', 'yearly')),
  -- When the sample data was written. Null once the shop holds only real data.
  sample_since timestamptz,
  created_at timestamptz not null default now()
);

create table public.shop_settings (
  shop_id uuid primary key references public.shops (id) on delete cascade,
  tone text not null default 'formal' check (tone in ('friendly', 'formal')),
  bilingual boolean not null default false,
  auto_draft boolean not null default true,
  warn_when_unsure boolean not null default true,
  notify_queue boolean not null default true,
  notify_alerts boolean not null default true,
  summary_mail boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Access keys of a marketplace never go here: sellers can read this table.
create table public.marketplace_connections (
  shop_id uuid not null references public.shops (id) on delete cascade,
  marketplace text not null check (marketplace in ('trendyol', 'hepsiburada', 'etsy')),
  account_name text not null check (char_length(account_name) <= 120),
  product_count integer not null default 0 check (product_count >= 0),
  synced_at timestamptz,
  can_read boolean not null default true,
  can_answer boolean not null default true,
  can_publish boolean not null default true,
  -- Set when the seller cuts the connection.
  disconnected_at timestamptz,
  primary key (shop_id, marketplace)
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  -- Short name for tables, title for the listing.
  name text not null default 'Yeni ürün' check (char_length(name) between 1 and 120),
  title text not null default 'Yeni ürün' check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  kind text not null default 'other'
    check (kind in ('cup', 'cloth', 'soap', 'board', 'candle', 'plate', 'jar', 'basket', 'other')),
  price numeric(12, 2) check (price > 0),
  stock integer check (stock >= 0),
  status text not null default 'draft' check (status in ('draft', 'live')),
  marketplaces text[] not null default '{}'
    check (marketplaces <@ array['trendyol', 'hepsiburada', 'etsy']),
  -- File in the bucket product-photos.
  photo_path text check (char_length(photo_path) <= 200),
  created_at timestamptz not null default now(),
  unique (shop_id, id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  number text not null check (char_length(number) <= 40),
  customer_name text not null check (char_length(customer_name) <= 120),
  channel text not null check (channel in ('web', 'marketplace')),
  status text not null check (status in ('preparing', 'shipped', 'delivered', 'cancelled')),
  total numeric(12, 2) not null check (total >= 0),
  ordered_at timestamptz not null,
  unique (shop_id, id),
  unique (shop_id, number)
);
create index orders_newest on public.orders (shop_id, ordered_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null,
  order_id uuid not null,
  product_id uuid,
  -- Kept as sold, even if the product changes later.
  product_name text not null check (char_length(product_name) <= 120),
  quantity integer not null check (quantity > 0),
  amount numeric(12, 2) not null check (amount >= 0),
  foreign key (shop_id, order_id) references public.orders (shop_id, id) on delete cascade,
  foreign key (shop_id, product_id) references public.products (shop_id, id) on delete set null (product_id)
);
create index order_items_order on public.order_items (shop_id, order_id);
create index order_items_product on public.order_items (shop_id, product_id);

create table public.daily_sales (
  shop_id uuid not null references public.shops (id) on delete cascade,
  day date not null,
  channel text not null check (channel in ('web', 'marketplace')),
  total numeric(12, 2) not null check (total >= 0),
  order_count integer not null check (order_count >= 0),
  primary key (shop_id, day, channel)
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  marketplace text not null check (marketplace in ('trendyol', 'hepsiburada', 'etsy')),
  customer_name text not null check (char_length(customer_name) <= 120),
  body text not null check (char_length(body) between 1 and 2000),
  product_id uuid,
  asked_at timestamptz not null,
  unique (shop_id, id),
  foreign key (shop_id, product_id) references public.products (shop_id, id) on delete set null (product_id)
);
create index questions_product on public.questions (shop_id, product_id);

-- What the agent wrote and what the seller decided. `sent_at` is set by the
-- backend after the text has reached the marketplace, and closes the row.
create table public.drafts (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  type text not null check (type in ('answer', 'listing')),
  question_id uuid,
  product_id uuid,
  answer_friendly text check (char_length(answer_friendly) <= 2000),
  answer_formal text check (char_length(answer_formal) <= 2000),
  title text check (char_length(title) <= 120),
  description text check (char_length(description) <= 2000),
  price numeric(12, 2) check (price > 0),
  marketplaces text[] not null default '{}'
    check (marketplaces <@ array['trendyol', 'hepsiburada', 'etsy']),
  -- Why the agent is not sure. Such a draft is never approved in bulk.
  warning text check (char_length(warning) <= 500),
  decision text not null default 'pending' check (decision in ('pending', 'approved', 'rejected')),
  approved_tone text check (approved_tone in ('friendly', 'formal')),
  decided_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (shop_id, question_id) references public.questions (shop_id, id) on delete cascade,
  foreign key (shop_id, product_id) references public.products (shop_id, id) on delete cascade,
  constraint drafts_target check (
    (type = 'answer' and question_id is not null) or (type = 'listing' and product_id is not null)
  ),
  -- Nothing empty can be approved.
  constraint drafts_complete check (
    decision <> 'approved'
    or (type = 'answer' and approved_tone is not null
        and btrim(coalesce(case approved_tone when 'friendly' then answer_friendly else answer_formal end, '')) <> '')
    or (type = 'listing' and btrim(coalesce(title, '')) <> ''
        and btrim(coalesce(description, '')) <> '' and price is not null)
  ),
  constraint drafts_sent_after_approval check (sent_at is null or decision = 'approved')
);
create index drafts_queue on public.drafts (shop_id, decision, created_at desc);
create index drafts_question on public.drafts (shop_id, question_id);
create index drafts_product on public.drafts (shop_id, product_id);

create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  kind text not null check (kind in ('stock', 'price', 'idle')),
  title text not null check (char_length(title) <= 200),
  facts text[] not null default '{}',
  suggestion text not null check (char_length(suggestion) <= 1000),
  action text not null check (char_length(action) <= 80),
  status text not null default 'open' check (status in ('open', 'handled', 'dismissed')),
  closed_at timestamptz,
  raised_at timestamptz not null default now()
);
create index alerts_open on public.alerts (shop_id, status, raised_at desc);

create table public.weekly_summaries (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  first_day date not null,
  last_day date not null check (last_day = first_day + 6),
  total numeric(12, 2) not null check (total >= 0),
  order_count integer not null check (order_count >= 0),
  listings_done integer not null default 0 check (listings_done >= 0),
  answers_done integer not null default 0 check (answers_done >= 0),
  alerts_done integer not null default 0 check (alerts_done >= 0),
  note text not null default '' check (char_length(note) <= 200),
  -- [{ "id", "text", "advice", "action" }]
  points jsonb not null default '[]' check (jsonb_typeof(points) = 'array'),
  -- Ids of the points the seller marked.
  requested text[] not null default '{}' check (cardinality(requested) <= 20),
  unique (shop_id, first_day)
);

create table public.monthly_usage (
  shop_id uuid not null references public.shops (id) on delete cascade,
  month date not null check (extract(day from month) = 1),
  listings_used integer not null default 0 check (listings_used >= 0),
  listings_approved integer not null default 0 check (listings_approved >= 0),
  answers_used integer not null default 0 check (answers_used >= 0),
  answers_sent integer not null default 0 check (answers_sent >= 0),
  alerts integer not null default 0 check (alerts >= 0),
  summaries integer not null default 0 check (summaries >= 0),
  primary key (shop_id, month)
);

create table public.chats (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  created_at timestamptz not null default now(),
  unique (shop_id, id)
);

create table public.chat_messages (
  id bigint generated always as identity primary key,
  shop_id uuid not null,
  chat_id uuid not null,
  sender text not null check (sender in ('seller', 'agent')),
  body text not null check (char_length(body) between 1 and 4000),
  -- Best sellers under an answer: { "rows": [...], "after": "..." }
  ranking jsonb,
  created_at timestamptz not null default now(),
  foreign key (shop_id, chat_id) references public.chats (shop_id, id) on delete cascade
);
create index chat_messages_chat on public.chat_messages (shop_id, chat_id, id);

-- ----------------------------------------------------------------- Access

alter table public.shops enable row level security;
revoke all on public.shops from anon, authenticated;
grant select on public.shops to authenticated;
grant all on public.shops to service_role;
create policy "Owner reads the shop" on public.shops
  for select to authenticated
  using (owner_id = (select auth.uid()));

-- The inner select sees only the shop of the caller, by the policy above.
do $$
declare
  name text;
begin
  foreach name in array array[
    'shop_settings', 'marketplace_connections', 'products', 'orders', 'order_items', 'daily_sales', 'questions',
    'drafts', 'alerts', 'weekly_summaries', 'monthly_usage', 'chats', 'chat_messages'
  ] loop
    execute format('alter table public.%I enable row level security', name);
    execute format('revoke all on public.%I from anon, authenticated', name);
    execute format('grant select on public.%I to authenticated', name);
    execute format('grant all on public.%I to service_role', name);
    execute format(
      'create policy "Owner reads" on public.%I for select to authenticated
         using (shop_id in (select id from public.shops))', name);
  end loop;

  foreach name in array array[
    'shop_settings', 'marketplace_connections', 'drafts', 'alerts', 'weekly_summaries'
  ] loop
    execute format(
      'create policy "Owner changes" on public.%I for update to authenticated
         using (shop_id in (select id from public.shops))
         with check (shop_id in (select id from public.shops))', name);
  end loop;
end;
$$;

grant update (tone, bilingual, auto_draft, warn_when_unsure, notify_queue, notify_alerts, summary_mail)
  on public.shop_settings to authenticated;
grant update (can_read, can_answer, can_publish, disconnected_at) on public.marketplace_connections to authenticated;
grant update (answer_friendly, answer_formal, title, description, price, decision, approved_tone)
  on public.drafts to authenticated;
grant update (status) on public.alerts to authenticated;
grant update (requested) on public.weekly_summaries to authenticated;

-- A photo becomes a product without text. Everything else takes its default.
grant insert (id, shop_id, photo_path) on public.products to authenticated;
create policy "Owner adds a photo" on public.products
  for insert to authenticated
  with check (
    shop_id in (select id from public.shops)
    and photo_path like (select auth.uid()) || '/%'
  );

-- --------------------------------------------------------------- Triggers

create trigger shop_settings_touch
  before update on public.shop_settings
  for each row execute function private.touch_updated_at();

-- The time of a decision is not up to the browser, and a sent text is final.
create function private.guard_draft()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.sent_at is not null then
    raise exception 'draft already sent' using errcode = 'check_violation';
  end if;
  if new.decision is distinct from old.decision then
    new.decided_at = case when new.decision = 'pending' then null else now() end;
  end if;
  if new.decision <> 'approved' then
    new.approved_tone = null;
  end if;
  return new;
end;
$$;
revoke all on function private.guard_draft() from public, anon, authenticated;
create trigger drafts_guard
  before update on public.drafts
  for each row execute function private.guard_draft();

create function private.stamp_alert()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status is distinct from old.status then
    new.closed_at = case when new.status = 'open' then null else now() end;
  end if;
  return new;
end;
$$;
revoke all on function private.stamp_alert() from public, anon, authenticated;
create trigger alerts_stamp
  before update on public.alerts
  for each row execute function private.stamp_alert();

-- ----------------------------------------------------------------- Photos
-- Private bucket. Every account has a folder named after its id.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-photos', 'product-photos', false, 10485760, array['image/jpeg', 'image/png', 'image/webp']);

-- One account must not fill the storage. A policy cannot count its own table,
-- so this function does.
create function private.has_photo_room()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select count(*) < 200 from storage.objects
  where bucket_id = 'product-photos' and name like (select auth.uid()) || '/%';
$$;
revoke all on function private.has_photo_room() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.has_photo_room() to authenticated;

create policy "Owner reads the photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'product-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Owner adds photos" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'product-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select private.has_photo_room())
  );

create policy "Owner removes photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
