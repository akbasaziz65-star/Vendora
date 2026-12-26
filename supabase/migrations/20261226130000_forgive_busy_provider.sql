-- Attempts a busy provider turned away no longer count for the day.
create or replace function private.claim_listing(product uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  -- The free models of the provider allow 50 a day and 20 a minute for the
  -- whole account. One claim may ask several times, see lib/ai/openrouter.ts.
  site_day constant integer := 45;
  site_minute constant integer := 5;
  shop_day constant integer := 10;
  -- With the refused ones, so that nobody keeps the site busy all day.
  shop_day_all constant integer := 30;
  -- Longer than the site waits for an answer.
  patience constant interval := interval '2 minutes';
  -- The provider counts its day in UTC, the seller the month in Istanbul.
  today constant timestamptz := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
  this_month constant date := date_trunc('month', now() at time zone 'Europe/Istanbul')::date;
  shop public.shops;
  photo text;
  used integer;
  request uuid;
  -- A busy provider writes nothing, so it does not use up a day.
  busy constant text[] := array['limit', 'service'];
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

  if (select count(*) from private.ai_requests where shop_id = shop.id and created_at >= today
        and coalesce(reason, '') <> all (busy)) >= shop_day
    or (select count(*) from private.ai_requests where shop_id = shop.id and created_at >= today) >= shop_day_all then
    return jsonb_build_object('refused', 'day');
  end if;
  if (select count(*) from private.ai_requests where created_at >= today
        and coalesce(reason, '') <> all (busy)) >= site_day then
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
