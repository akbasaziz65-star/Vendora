-- New shops open empty, on the free plan. Shops with a sample keep it.
create or replace function private.open_shop()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  shop uuid;
begin
  insert into public.shops (owner_id) values (new.id)
    on conflict (owner_id) do nothing
    returning id into shop;
  if shop is not null then
    insert into public.shop_settings (shop_id) values (shop);
  end if;
  return new;
exception when others then
  raise warning 'shop not opened: %', sqlerrm;
  return new;
end;
$$;
