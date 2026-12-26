-- Listing drafts written by the agent. The site asks the model, the database
-- decides whether it may ask: every attempt is claimed here before the call.
-- Nothing here needs the secret key of the service. A seller who calls these
-- functions directly reaches only the own shop and uses up only the own share.

create table private.ai_requests (
  id uuid primary key default gen_random_uuid(),
  -- Kept without a shop when an account is deleted: the attempt still counts
  -- for the day of the whole site.
  shop_id uuid references public.shops (id) on delete set null,
  product_id uuid not null,
  state text not null default 'running' check (state in ('running', 'done', 'failed')),
  -- A short code. Never the answer of the model or a message of the provider.
  reason text check (reason ~ '^[a-z_]{1,20}$'),
  created_at timestamptz not null default now()
);
create index ai_requests_time on private.ai_requests (created_at);
create index ai_requests_shop on private.ai_requests (shop_id, created_at);
alter table private.ai_requests enable row level security;
revoke all on private.ai_requests from public, anon, authenticated;

-- Answers {request, photo, tone} or {refused}.
create function private.claim_listing(product uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  -- The free models of the provider allow 50 a day and 20 a minute for the
  -- whole account. A little below, because other calls may use the same account.
  site_day constant integer := 45;
  site_minute constant integer := 15;
  shop_day constant integer := 10;
  -- Longer than the site waits for an answer.
  patience constant interval := interval '2 minutes';
  -- The provider counts its day in UTC, the seller the month in Istanbul.
  today constant timestamptz := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
  this_month constant date := date_trunc('month', now() at time zone 'Europe/Istanbul')::date;
  shop public.shops;
  photo text;
  used integer;
  request uuid;
begin
  select * into shop from public.shops where owner_id = (select auth.uid());
  if shop.id is null then return jsonb_build_object('refused', 'missing'); end if;

  select photo_path into photo from public.products
    where id = product and shop_id = shop.id and status = 'draft'
      and photo_path like (select auth.uid()) || '/%';
  if photo is null then return jsonb_build_object('refused', 'missing'); end if;

  -- One claim at a time, so that two of them never take the last place.
  perform pg_advisory_xact_lock(hashtext('private.claim_listing'));

  update private.ai_requests set state = 'failed', reason = 'lost'
    where state = 'running' and created_at < now() - patience;

  if exists (
    select 1 from public.drafts where shop_id = shop.id and product_id = product
      and (decision = 'pending' or (decision = 'approved' and sent_at is null))
  ) then return jsonb_build_object('refused', 'written'); end if;
  if exists (select 1 from private.ai_requests where product_id = product and state = 'running') then
    return jsonb_build_object('refused', 'running');
  end if;

  -- Same numbers as components/product-pages/pricing/pricingData.ts.
  select greatest(
      coalesce((select listings_used from public.monthly_usage u where u.shop_id = shop.id and u.month = this_month), 0),
      count(*) filter (where state = 'done')
    ) + count(*) filter (where state = 'running')
    into used
    from private.ai_requests
    where shop_id = shop.id and created_at >= this_month::timestamp at time zone 'Europe/Istanbul';
  if used >= (case shop.plan when 'pro' then 500 when 'starter' then 100 else 10 end) then
    return jsonb_build_object('refused', 'month');
  end if;

  if (select count(*) from private.ai_requests where shop_id = shop.id and created_at >= today) >= shop_day then
    return jsonb_build_object('refused', 'day');
  end if;
  if (select count(*) from private.ai_requests where created_at >= today) >= site_day then
    return jsonb_build_object('refused', 'site_day');
  end if;
  if (select count(*) from private.ai_requests where created_at > now() - interval '1 minute') >= site_minute then
    return jsonb_build_object('refused', 'minute');
  end if;

  insert into private.ai_requests (shop_id, product_id) values (shop.id, product) returning id into request;
  return jsonb_build_object(
    'request', request,
    'photo', photo,
    'tone', coalesce((select tone from public.shop_settings where shop_id = shop.id), 'formal')
  );
end;
$$;

-- Draft, product and counter change together or not at all.
create function private.finish_listing(request uuid, title text, description text, kind text, warning text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  this_month constant date := date_trunc('month', now() at time zone 'Europe/Istanbul')::date;
  shop uuid;
  product uuid;
begin
  if btrim(coalesce(finish_listing.title, '')) = '' or btrim(coalesce(finish_listing.description, '')) = '' then
    return false;
  end if;
  update private.ai_requests r set state = 'done'
    from public.shops s
    where r.id = request and r.state = 'running' and s.id = r.shop_id and s.owner_id = (select auth.uid())
    returning r.shop_id, r.product_id into shop, product;
  if shop is null then return false; end if;

  update public.products p
    set title = finish_listing.title,
        description = finish_listing.description,
        kind = finish_listing.kind,
        name = case when p.name = 'Yeni ürün' then finish_listing.title else p.name end
    where p.id = product and p.shop_id = shop and p.status = 'draft';
  if not found then raise exception 'product is gone' using errcode = 'no_data_found'; end if;

  insert into public.drafts (shop_id, type, product_id, title, description, marketplaces, warning)
  values (
    shop, 'listing', product, finish_listing.title, finish_listing.description,
    coalesce((
      select array_agg(c.marketplace order by c.marketplace) from public.marketplace_connections c
      where c.shop_id = shop and c.disconnected_at is null and c.can_publish
    ), '{}'),
    nullif(btrim(finish_listing.warning), '')
  );

  insert into public.monthly_usage as u (shop_id, month, listings_used) values (shop, this_month, 1)
    on conflict on constraint monthly_usage_pkey do update set listings_used = u.listings_used + 1;
  return true;
end;
$$;

create function private.fail_listing(request uuid, reason text)
returns void
language sql
security definer
set search_path = ''
as $$
  update private.ai_requests r set state = 'failed', reason = left(fail_listing.reason, 20)
    from public.shops s
    where r.id = request and r.state = 'running' and s.id = r.shop_id and s.owner_id = (select auth.uid());
$$;

revoke all on function private.claim_listing(uuid) from public, anon;
revoke all on function private.finish_listing(uuid, text, text, text, text) from public, anon;
revoke all on function private.fail_listing(uuid, text) from public, anon;
grant execute on function private.claim_listing(uuid) to authenticated;
grant execute on function private.finish_listing(uuid, text, text, text, text) to authenticated;
grant execute on function private.fail_listing(uuid, text) to authenticated;

-- The API reaches only these. They add no rights of their own.
create function public.claim_listing(product uuid) returns jsonb
language sql set search_path = ''
as $$ select private.claim_listing(product); $$;
create function public.finish_listing(request uuid, title text, description text, kind text, warning text) returns boolean
language sql set search_path = ''
as $$ select private.finish_listing(request, title, description, kind, warning); $$;
create function public.fail_listing(request uuid, reason text) returns void
language sql set search_path = ''
as $$ select private.fail_listing(request, reason); $$;
revoke all on function public.claim_listing(uuid) from public, anon;
revoke all on function public.finish_listing(uuid, text, text, text, text) from public, anon;
revoke all on function public.fail_listing(uuid, text) from public, anon;
grant execute on function public.claim_listing(uuid) to authenticated;
grant execute on function public.finish_listing(uuid, text, text, text, text) to authenticated;
grant execute on function public.fail_listing(uuid, text) to authenticated;
