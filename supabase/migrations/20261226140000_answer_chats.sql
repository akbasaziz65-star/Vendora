-- The chat with the agent. Known questions are answered from the tables, free
-- ones by a model. Attempts are counted next to those for listings, because
-- both share the day of the provider. As before, a seller who calls these
-- functions directly reaches only the own shop.

alter table private.ai_requests
  add column kind text not null default 'listing' check (kind in ('listing', 'chat')),
  alter column product_id drop not null,
  add constraint ai_requests_product check (kind = 'chat' or product_id is not null);

-- The page says which answers a model wrote.
alter table public.chat_messages add column by_model boolean not null default false;

-- Why nothing more fits, or null. Locks the shop, so that two tabs count right.
create function private.chat_refusal(shop uuid, chat uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform 1 from public.shops where id = shop for update;
  if chat is null then
    -- The page shows fifty.
    if (select count(*) from public.chats c where c.shop_id = shop) >= 50 then return 'chats'; end if;
  else
    if not exists (select 1 from public.chats c where c.id = chat and c.shop_id = shop) then return 'missing'; end if;
    if (select count(*) from public.chat_messages m where m.shop_id = shop and m.chat_id = chat) >= 200 then return 'full'; end if;
  end if;
  if (select count(*) from public.chat_messages m
      where m.shop_id = shop and m.sender = 'seller' and m.created_at > now() - interval '1 minute') >= 20 then
    return 'minute';
  end if;
  return null;
end;
$$;

-- Question and answer together, never one without the other.
create function private.write_chat(shop uuid, chat uuid, question text, answer text, ranking jsonb, by_model boolean)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  target uuid := chat;
begin
  if target is null then
    insert into public.chats (shop_id, title) values (shop, left(question, 120)) returning id into target;
  end if;
  insert into public.chat_messages (shop_id, chat_id, sender, body) values (shop, target, 'seller', question);
  insert into public.chat_messages (shop_id, chat_id, sender, body, ranking, by_model)
    values (shop, target, 'agent', answer, write_chat.ranking, write_chat.by_model);
  return target;
end;
$$;

-- Both answer {chat} or {refused}.
create function private.save_ready_answer(chat uuid, question text, answer text, ranking jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  shop uuid;
  refusal text;
begin
  select id into shop from public.shops where owner_id = (select auth.uid());
  if shop is null or btrim(coalesce(question, '')) = '' or char_length(question) > 1000
    or pg_column_size(ranking) > 8000 then
    return jsonb_build_object('refused', 'missing');
  end if;
  refusal := private.chat_refusal(shop, chat);
  if refusal is not null then return jsonb_build_object('refused', refusal); end if;
  return jsonb_build_object('chat', private.write_chat(shop, chat, question, answer, ranking, false));
end;
$$;

create function private.finish_chat(request uuid, chat uuid, question text, answer text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  shop uuid;
begin
  if btrim(coalesce(question, '')) = '' or char_length(question) > 1000 then
    return jsonb_build_object('refused', 'missing');
  end if;
  update private.ai_requests r set state = 'done'
    from public.shops s
    where r.id = request and r.kind = 'chat' and r.state = 'running'
      and s.id = r.shop_id and s.owner_id = (select auth.uid())
    returning r.shop_id into shop;
  -- The chat can be deleted while the model writes.
  if shop is null or (chat is not null and not exists (
    select 1 from public.chats c where c.id = chat and c.shop_id = shop
  )) then return jsonb_build_object('refused', 'missing'); end if;
  return jsonb_build_object('chat', private.write_chat(shop, chat, question, answer, null, true));
end;
$$;

-- Answers {request} or {refused}. A failed attempt is closed by fail_listing.
create function private.claim_chat(chat uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  site_day constant integer := 45;
  -- Listings keep the larger part.
  chat_day constant integer := 20;
  site_minute constant integer := 5;
  shop_day constant integer := 10;
  shop_day_all constant integer := 30;
  patience constant interval := interval '2 minutes';
  today constant timestamptz := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
  busy constant text[] := array['limit', 'service'];
  shop uuid;
  refusal text;
  request uuid;
begin
  select id into shop from public.shops where owner_id = (select auth.uid());
  if shop is null then return jsonb_build_object('refused', 'missing'); end if;

  -- The same lock as for listings: they share the day.
  perform pg_advisory_xact_lock(hashtext('private.claim_listing'));
  refusal := private.chat_refusal(shop, chat);
  if refusal is not null then return jsonb_build_object('refused', refusal); end if;

  update private.ai_requests set state = 'failed', reason = 'lost'
    where state = 'running' and created_at < now() - patience;
  if exists (select 1 from private.ai_requests r where r.shop_id = shop and r.kind = 'chat' and r.state = 'running') then
    return jsonb_build_object('refused', 'running');
  end if;

  if (select count(*) from private.ai_requests r where r.shop_id = shop and r.kind = 'chat' and r.created_at >= today
        and coalesce(r.reason, '') <> all (busy)) >= shop_day
    or (select count(*) from private.ai_requests r
        where r.shop_id = shop and r.kind = 'chat' and r.created_at >= today) >= shop_day_all then
    return jsonb_build_object('refused', 'day');
  end if;
  if (select count(*) from private.ai_requests r where r.created_at >= today
        and coalesce(r.reason, '') <> all (busy)) >= site_day
    or (select count(*) from private.ai_requests r where r.kind = 'chat' and r.created_at >= today
        and coalesce(r.reason, '') <> all (busy)) >= chat_day then
    return jsonb_build_object('refused', 'site_day');
  end if;
  if (select count(*) from private.ai_requests where created_at > now() - interval '1 minute') >= site_minute then
    return jsonb_build_object('refused', 'minute');
  end if;

  insert into private.ai_requests (shop_id, kind) values (shop, 'chat') returning id into request;
  return jsonb_build_object('request', request);
end;
$$;

create function private.delete_chat(chat uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.chats c using public.shops s
    where c.id = chat and s.id = c.shop_id and s.owner_id = (select auth.uid());
  return found;
end;
$$;

-- As in 20261226130000, but questions no longer use up the share of the shop.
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
    where shop_id = shop.id and kind = 'listing' and created_at >= this_month::timestamp at time zone 'Europe/Istanbul';
  if used >= (case shop.plan when 'pro' then 500 when 'starter' then 100 else 10 end) then
    return jsonb_build_object('refused', 'month');
  end if;

  if (select count(*) from private.ai_requests where shop_id = shop.id and kind = 'listing' and created_at >= today
        and coalesce(reason, '') <> all (busy)) >= shop_day
    or (select count(*) from private.ai_requests where shop_id = shop.id and kind = 'listing' and created_at >= today) >= shop_day_all then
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

revoke all on function private.chat_refusal(uuid, uuid) from public, anon, authenticated;
revoke all on function private.write_chat(uuid, uuid, text, text, jsonb, boolean) from public, anon, authenticated;
revoke all on function private.save_ready_answer(uuid, text, text, jsonb) from public, anon;
grant execute on function private.save_ready_answer(uuid, text, text, jsonb) to authenticated;
revoke all on function private.finish_chat(uuid, uuid, text, text) from public, anon;
grant execute on function private.finish_chat(uuid, uuid, text, text) to authenticated;
revoke all on function private.claim_chat(uuid) from public, anon;
grant execute on function private.claim_chat(uuid) to authenticated;
revoke all on function private.delete_chat(uuid) from public, anon;
grant execute on function private.delete_chat(uuid) to authenticated;

-- The API reaches only these. They add no rights of their own.
create function public.save_ready_answer(chat uuid, question text, answer text, ranking jsonb) returns jsonb
language sql set search_path = ''
as $$ select private.save_ready_answer(chat, question, answer, ranking); $$;
revoke all on function public.save_ready_answer(uuid, text, text, jsonb) from public, anon;
grant execute on function public.save_ready_answer(uuid, text, text, jsonb) to authenticated;
create function public.finish_chat(request uuid, chat uuid, question text, answer text) returns jsonb
language sql set search_path = ''
as $$ select private.finish_chat(request, chat, question, answer); $$;
revoke all on function public.finish_chat(uuid, uuid, text, text) from public, anon;
grant execute on function public.finish_chat(uuid, uuid, text, text) to authenticated;
create function public.claim_chat(chat uuid) returns jsonb
language sql set search_path = ''
as $$ select private.claim_chat(chat); $$;
revoke all on function public.claim_chat(uuid) from public, anon;
grant execute on function public.claim_chat(uuid) to authenticated;
create function public.delete_chat(chat uuid) returns boolean
language sql set search_path = ''
as $$ select private.delete_chat(chat); $$;
revoke all on function public.delete_chat(uuid) from public, anon;
grant execute on function public.delete_chat(uuid) to authenticated;
