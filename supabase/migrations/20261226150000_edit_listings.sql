-- The seller writes, changes and removes a listing. Product and waiting draft
-- change together, so the tables stay closed for direct writes.

-- Locks a product of the caller. Null when there is none.
create function private.own_product(product uuid)
returns public.products
language plpgsql
security definer
set search_path = ''
as $$
declare
  found_product public.products;
begin
  -- The same lock as claim_listing: the agent never starts on a product that
  -- is being changed.
  perform pg_advisory_xact_lock(hashtext('private.claim_listing'));
  select p.* into found_product from public.products p
    join public.shops s on s.id = p.shop_id
    where p.id = product and s.owner_id = (select auth.uid())
    for update of p;
  return found_product;
end;
$$;

-- The agent is writing about the photo right now. Same patience as claim_listing.
create function private.is_being_written(product uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  update private.ai_requests set state = 'failed', reason = 'lost'
    where product_id = product and state = 'running' and created_at < now() - interval '2 minutes';
  return exists (select 1 from private.ai_requests where product_id = product and state = 'running');
end;
$$;

-- Newest draft that has not reached a marketplace.
create function private.open_listing_draft(product uuid)
returns public.drafts
language sql
security definer
set search_path = ''
as $$
  select * from public.drafts
    where product_id = product and type = 'listing' and sent_at is null and decision in ('pending', 'approved')
    order by created_at desc limit 1
    for update;
$$;

revoke all on function private.own_product(uuid) from public, anon, authenticated;
revoke all on function private.is_being_written(uuid) from public, anon, authenticated;
revoke all on function private.open_listing_draft(uuid) from public, anon, authenticated;

-- Answers {saved: 'draft' | 'waiting' | 'approved' | 'live'} or {refused}.
create function private.save_listing(
  product uuid, title text, description text, kind text, price numeric, stock integer, marketplaces text[], submit boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  old public.products;
  draft public.drafts;
  new_title constant text := btrim(coalesce(save_listing.title, ''));
  new_description constant text := btrim(coalesce(save_listing.description, ''));
  new_price constant numeric(12, 2) := save_listing.price;
  places text[];
  complete boolean;
begin
  old := private.own_product(product);
  if old.id is null then return jsonb_build_object('refused', 'missing'); end if;
  if private.is_being_written(old.id) then return jsonb_build_object('refused', 'running'); end if;
  if new_title = '' then return jsonb_build_object('refused', 'incomplete'); end if;

  select coalesce(array_agg(distinct place order by place), '{}') into places
    from unnest(save_listing.marketplaces) as place;
  complete := new_description <> '' and new_price is not null and cardinality(places) > 0;
  draft := private.open_listing_draft(old.id);

  -- What only Vendora keeps changes at once, whatever the state.
  update public.products p set kind = save_listing.kind, stock = save_listing.stock where p.id = old.id;

  if old.status = 'draft' then
    update public.products p
      set title = new_title, description = new_description, price = new_price, marketplaces = places,
          name = case when p.name in ('Yeni ürün', p.title) then new_title else p.name end
      where p.id = old.id;
  end if;

  if draft.id is not null then
    if draft.title is not distinct from new_title
      and coalesce(draft.description, '') = new_description
      and draft.price is not distinct from new_price
      and draft.marketplaces <@ places and draft.marketplaces @> places
    then
      return jsonb_build_object('saved', case draft.decision when 'approved' then 'approved' else 'waiting' end);
    end if;
    -- An approval holds only for the text the seller saw.
    update public.drafts d
      set title = new_title, description = new_description, price = new_price, marketplaces = places, decision = 'pending'
      where d.id = draft.id;
    return jsonb_build_object('saved', 'waiting');
  end if;

  if old.status = 'live' then
    if old.title = new_title and old.description = new_description and old.price is not distinct from new_price
      and old.marketplaces <@ places and old.marketplaces @> places
    then
      return jsonb_build_object('saved', 'live');
    end if;
  elsif not coalesce(submit, false) then
    return jsonb_build_object('saved', 'draft');
  end if;

  if not complete then
    -- Undoes the updates above as well.
    raise exception 'listing is not complete' using errcode = 'check_violation';
  end if;
  insert into public.drafts (shop_id, type, product_id, title, description, price, marketplaces)
    values (old.shop_id, 'listing', old.id, new_title, new_description, new_price, places);
  return jsonb_build_object('saved', 'waiting');
end;
$$;

-- Answers {saved, old} with the file that is no longer used, or {refused}.
create function private.change_listing_photo(product uuid, path text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  remark constant text := 'Fotoğraf değişti, metnin yeni fotoğrafa uyduğunu kontrol et.';
  old public.products;
  draft public.drafts;
begin
  old := private.own_product(product);
  if old.id is null then return jsonb_build_object('refused', 'missing'); end if;
  if private.is_being_written(old.id) then return jsonb_build_object('refused', 'running'); end if;
  if old.photo_path is not distinct from path then return jsonb_build_object('saved', true, 'old', null); end if;
  if path is null or path not like (select auth.uid()) || '/%'
    or not exists (select 1 from storage.objects where bucket_id = 'product-photos' and name = path)
    or exists (select 1 from public.products where photo_path = path)
  then
    return jsonb_build_object('refused', 'missing');
  end if;

  update public.products set photo_path = path where id = old.id;
  draft := private.open_listing_draft(old.id);
  if draft.id is not null then
    update public.drafts d
      set decision = 'pending',
          warning = case when position(remark in coalesce(d.warning, '')) > 0 then d.warning
                         else left(concat_ws(' ', remark, d.warning), 500) end
      where d.id = draft.id;
  elsif old.status = 'live' then
    insert into public.drafts (shop_id, type, product_id, title, description, price, marketplaces, warning)
      values (old.shop_id, 'listing', old.id, old.title, old.description, old.price, old.marketplaces, remark);
  end if;
  return jsonb_build_object('saved', true, 'old', old.photo_path);
end;
$$;

-- Orders and questions stay, without the link to the product.
create function private.remove_listing(product uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  old public.products;
begin
  old := private.own_product(product);
  if old.id is null then return jsonb_build_object('refused', 'missing'); end if;
  if private.is_being_written(old.id) then return jsonb_build_object('refused', 'running'); end if;
  delete from public.products where id = old.id;
  return jsonb_build_object('saved', true, 'old', old.photo_path);
end;
$$;

revoke all on function private.save_listing(uuid, text, text, text, numeric, integer, text[], boolean) from public, anon;
revoke all on function private.change_listing_photo(uuid, text) from public, anon;
revoke all on function private.remove_listing(uuid) from public, anon;
grant execute on function private.save_listing(uuid, text, text, text, numeric, integer, text[], boolean) to authenticated;
grant execute on function private.change_listing_photo(uuid, text) to authenticated;
grant execute on function private.remove_listing(uuid) to authenticated;

-- The API reaches only these. They add no rights of their own.
create function public.save_listing(
  product uuid, title text, description text, kind text, price numeric, stock integer, marketplaces text[], submit boolean
) returns jsonb
language sql set search_path = ''
as $$ select private.save_listing(product, title, description, kind, price, stock, marketplaces, submit); $$;
create function public.change_listing_photo(product uuid, path text) returns jsonb
language sql set search_path = ''
as $$ select private.change_listing_photo(product, path); $$;
create function public.remove_listing(product uuid) returns jsonb
language sql set search_path = ''
as $$ select private.remove_listing(product); $$;
revoke all on function public.save_listing(uuid, text, text, text, numeric, integer, text[], boolean) from public, anon;
revoke all on function public.change_listing_photo(uuid, text) from public, anon;
revoke all on function public.remove_listing(uuid) from public, anon;
grant execute on function public.save_listing(uuid, text, text, text, numeric, integer, text[], boolean) to authenticated;
grant execute on function public.change_listing_photo(uuid, text) to authenticated;
grant execute on function public.remove_listing(uuid) to authenticated;
