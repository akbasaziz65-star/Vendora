-- A new account opens with a sample shop. The figures belong together: a number
-- that two pages show is the same on both.

create function private.seed_sample_shop(target uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  today constant date := (now() at time zone 'Europe/Istanbul')::date;
  -- Monday first; together 96.480.
  by_weekday constant integer[] := array[11200, 12700, 10300, 14100, 13600, 19900, 14680];
  week_totals constant integer[] := array[96480, 86140, 82830, 84520];
  web_totals constant integer[] := array[60780, 52400, 50720, 51560];
  week_orders constant integer[] := array[214, 198, 189, 193];
  cup uuid; cloth uuid; soap uuid; board uuid; candle uuid; plate uuid; jar uuid;
  question uuid;
  chat uuid;
  sale_day date;
  day_total integer; day_web integer; day_orders integer; web_orders integer;
  left_total integer; left_web integer; left_orders integer;
begin
  insert into public.marketplace_connections (shop_id, marketplace, account_name, product_count, synced_at)
  values
    (target, 'trendyol', 'Örnek mağaza', 42, now() - interval '5 minutes'),
    (target, 'hepsiburada', 'Örnek mağaza', 18, now() - interval '12 minutes');

  -- Products. The first three have a new listing text in the queue.
  insert into public.products (shop_id, name, title, kind, price, stock, status, marketplaces, created_at)
  values (target, 'Ahşap servis tahtası', 'Ahşap servis tahtası', 'board', 720, 31, 'draft', '{trendyol,hepsiburada}', now() - interval '1 minute')
  returning id into board;
  insert into public.products (shop_id, name, title, kind, price, stock, status, marketplaces, created_at)
  values (target, 'Lavanta sabunu', 'Lavanta sabunu', 'soap', 185, 64, 'draft', '{trendyol,hepsiburada}', now() - interval '2 minutes')
  returning id into soap;
  insert into public.products (shop_id, name, title, kind, price, stock, status, marketplaces, created_at)
  values (target, 'Keten masa örtüsü', 'Keten masa örtüsü', 'cloth', 1120, 54, 'draft', '{trendyol,hepsiburada}', now() - interval '3 minutes')
  returning id into cloth;
  insert into public.products (shop_id, name, title, kind, price, stock, status, marketplaces, created_at)
  values (target, 'Seramik kupa seti', 'El Yapımı Seramik Kupa Seti, 2’li, 350 ml, Mat Yeşil', 'cup', 640, 6, 'live', '{trendyol,hepsiburada}', now() - interval '4 minutes')
  returning id into cup;
  insert into public.products (shop_id, name, title, kind, price, stock, status, marketplaces, created_at)
  values (target, 'Mum seti (3’lü)', 'Mum Seti, 3’lü, Lavanta · Vanilya · Sedir', 'candle', 360, 12, 'live', '{trendyol,hepsiburada}', now() - interval '5 minutes')
  returning id into candle;
  insert into public.products (shop_id, name, title, kind, price, stock, status, marketplaces, created_at)
  values (target, 'Seramik tatlı tabağı', 'Seramik Tatlı Tabağı, 2’li, 18 cm', 'plate', 450, 22, 'live', '{trendyol,hepsiburada}', now() - interval '6 minutes')
  returning id into plate;
  insert into public.products (shop_id, name, title, kind, price, stock, status, marketplaces, created_at)
  values (target, 'Doğal bal mumu', 'Doğal Bal Mumu, Kavanozda, 200 g', 'jar', 240, 9, 'live', '{trendyol}', now() - interval '7 minutes')
  returning id into jar;
  insert into public.products (shop_id, name, title, kind, created_at)
  values
    (target, 'Hasır örgü sepet', 'Hasır Örgü Sepet, Orta Boy', 'basket', now() - interval '8 minutes'),
    (target, 'Keten peçete', 'Keten Peçete, 4’lü, Toprak Rengi', 'cloth', now() - interval '9 minutes');

  -- Orders and what was in them.
  insert into public.orders (shop_id, number, customer_name, channel, status, total, ordered_at)
  values
    (target, 'VN-20481', 'Mert Aydın', 'web', 'delivered', 1980, now() - interval '24 hours'),
    (target, 'VN-20477', 'Selin Koç', 'marketplace', 'preparing', 880, now() - interval '25 hours'),
    (target, 'VN-20469', 'Burak Demir', 'web', 'cancelled', 1240, now() - interval '48 hours'),
    (target, 'VN-20462', 'Zeynep Arslan', 'web', 'delivered', 2315, now() - interval '49 hours'),
    (target, 'VN-20458', 'Ayşe Yıldız', 'marketplace', 'shipped', 720, now() - interval '72 hours'),
    (target, 'VN-20451', 'Can Öztürk', 'web', 'delivered', 640, now() - interval '73 hours'),
    (target, 'VN-20447', 'Elif Şahin', 'marketplace', 'delivered', 1120, now() - interval '96 hours'),
    (target, 'VN-20440', 'Deniz Yalçın', 'web', 'shipped', 545, now() - interval '97 hours');
  insert into public.order_items (shop_id, order_id, product_id, product_name, quantity, amount)
  select target, orders.id, products.id, products.name, item.quantity, item.quantity * products.price
  from (values
    ('VN-20481', plate, 2), ('VN-20481', candle, 3),
    ('VN-20477', cup, 1), ('VN-20477', jar, 1),
    ('VN-20469', cup, 1), ('VN-20469', candle, 1), ('VN-20469', jar, 1),
    ('VN-20462', cloth, 1), ('VN-20462', cup, 1), ('VN-20462', soap, 3),
    ('VN-20458', board, 1), ('VN-20451', cup, 1), ('VN-20447', cloth, 1),
    ('VN-20440', candle, 1), ('VN-20440', soap, 1)
  ) as item (number, product_id, quantity)
  join public.orders on orders.shop_id = target and orders.number = item.number
  join public.products on products.id = item.product_id;

  -- Four weeks of sales that end today. The last day of a week takes what
  -- rounding left over, so the week adds up.
  for week in 1..4 loop
    left_total := week_totals[week];
    left_web := web_totals[week];
    left_orders := week_orders[week];
    for step in 0..6 loop
      sale_day := today - (week - 1) * 7 - 6 + step;
      if step = 6 then
        day_total := left_total; day_web := left_web; day_orders := left_orders;
      else
        day_total := round(by_weekday[extract(isodow from sale_day)::integer]::numeric * week_totals[week] / week_totals[1]);
        day_web := round(day_total::numeric * web_totals[week] / week_totals[week]);
        day_orders := round(day_total::numeric * week_orders[week] / week_totals[week]);
      end if;
      left_total := left_total - day_total;
      left_web := left_web - day_web;
      left_orders := left_orders - day_orders;
      web_orders := round(day_orders * 0.6);
      insert into public.daily_sales (shop_id, day, channel, total, order_count)
      values
        (target, sale_day, 'web', day_web, web_orders),
        (target, sale_day, 'marketplace', day_total - day_web, day_orders - web_orders);
    end loop;
  end loop;

  -- Questions with an answer that waits.
  insert into public.questions (shop_id, marketplace, customer_name, body, product_id, asked_at)
  values (target, 'trendyol', 'Burak Demir', 'Toptan alımda indirim yapıyor musunuz? 20 adet mum seti almayı düşünüyorum.', candle, now() - interval '8 minutes')
  returning id into question;
  insert into public.drafts (shop_id, type, question_id, answer_formal, answer_friendly, warning, created_at)
  values (target, 'answer', question,
    'Merhaba Burak Bey, 10 adet ve üzeri siparişlerde size özel teklif hazırlayabiliriz. Düşündüğünüz adedi iletirseniz en kısa sürede dönüş yapacağız.',
    'Merhaba Burak, 10 adet ve üzeri siparişlerde sana özel teklif hazırlayabiliriz. Düşündüğün adedi yaz, hemen dönelim.',
    'Ajan emin değil: toptan indirim oranı ürün bilgilerinde yok. Ayrıca 20 adet istenmiş ama stokta 12 adet var. Göndermeden önce kontrol et.',
    now() - interval '8 minutes');

  insert into public.questions (shop_id, marketplace, customer_name, body, product_id, asked_at)
  values (target, 'trendyol', 'Selin Koç', 'Kupa bulaşık makinesinde yıkanabilir mi?', cup, now() - interval '14 minutes')
  returning id into question;
  insert into public.drafts (shop_id, type, question_id, answer_formal, answer_friendly, created_at)
  values (target, 'answer', question,
    'Merhaba Selin Hanım, kupamız bulaşık makinesinde yıkanabilir. İyi günler dileriz.',
    'Merhaba Selin, evet, kupamızı bulaşık makinesinde yıkayabilirsin. İyi günlerde kullan!',
    now() - interval '14 minutes');

  insert into public.questions (shop_id, marketplace, customer_name, body, asked_at)
  values (target, 'hepsiburada', 'Ayşe Yıldız', 'Merhaba, siparişim ne zaman kargoya verilir?', now() - interval '32 minutes')
  returning id into question;
  insert into public.drafts (shop_id, type, question_id, answer_formal, answer_friendly, created_at)
  values (target, 'answer', question,
    'Merhaba Ayşe Hanım, siparişleriniz 1-2 iş günü içinde kargoya verilir. Takip numarasını size iletiriz.',
    'Merhaba Ayşe, siparişin 1-2 iş günü içinde kargoya verilir. Takip numarasını sana iletiriz.',
    now() - interval '32 minutes');

  insert into public.questions (shop_id, marketplace, customer_name, body, product_id, asked_at)
  values (target, 'hepsiburada', 'Zeynep Arslan', 'Mum setindeki kokular neler?', candle, now() - interval '70 minutes')
  returning id into question;
  insert into public.drafts (shop_id, type, question_id, answer_formal, answer_friendly, created_at)
  values (target, 'answer', question,
    'Merhaba Zeynep Hanım, setimizde lavanta, vanilya ve sedir kokulu birer mum bulunur.',
    'Merhaba Zeynep, sette lavanta, vanilya ve sedir kokulu birer mum var.',
    now() - interval '70 minutes');

  insert into public.questions (shop_id, marketplace, customer_name, body, product_id, asked_at)
  values (target, 'trendyol', 'Can Öztürk', 'Kupa kaç ml?', cup, now() - interval '2 hours')
  returning id into question;
  insert into public.drafts (shop_id, type, question_id, answer_formal, answer_friendly, created_at)
  values (target, 'answer', question,
    'Merhaba Can Bey, kupalarımızın her biri 350 ml’dir.',
    'Merhaba Can, kupaların her biri 350 ml.',
    now() - interval '2 hours');

  -- Answers that count as sent in the sample.
  insert into public.questions (shop_id, marketplace, customer_name, body, product_id, asked_at)
  values (target, 'trendyol', 'Mert Aydın', 'Tabaklar mikrodalgaya girer mi?', plate, now() - interval '30 hours')
  returning id into question;
  insert into public.drafts (shop_id, type, question_id, answer_formal, decision, approved_tone, decided_at, sent_at, created_at)
  values (target, 'answer', question, 'Merhaba Mert Bey, tabaklarımız mikrodalgada kullanılabilir. İyi günler dileriz.',
    'approved', 'formal', now() - interval '29 hours', now() - interval '29 hours', now() - interval '30 hours');
  insert into public.questions (shop_id, marketplace, customer_name, body, product_id, asked_at)
  values (target, 'hepsiburada', 'Elif Şahin', 'Hediye paketi yapıyor musunuz?', board, now() - interval '50 hours')
  returning id into question;
  insert into public.drafts (shop_id, type, question_id, answer_formal, decision, approved_tone, decided_at, sent_at, created_at)
  values (target, 'answer', question, 'Merhaba Elif Hanım, sipariş notuna yazarsanız ürününüzü hediye paketiyle göndeririz.',
    'approved', 'formal', now() - interval '49 hours', now() - interval '49 hours', now() - interval '50 hours');

  -- Listings that wait.
  insert into public.drafts (shop_id, type, product_id, title, description, price, marketplaces, warning, created_at)
  values
    (target, 'listing', board, 'Ceviz Servis Tahtası, El Yapımı, 40 cm',
      'Tek parça ceviz ağacından elde yapıldı. Boyu 40 cm. Peynir, meyve ve kahvaltı servisi için uygun. Elde yıka, kuru bezle sil.',
      720, '{trendyol,hepsiburada}', null, now() - interval '25 minutes'),
    (target, 'listing', soap, 'Lavanta Sabunu, Doğal Zeytinyağlı, 120 g',
      'Zeytinyağı ve lavanta ile elde yapıldı. 120 g. Günlük el ve vücut temizliği için uygun.',
      185, '{trendyol,hepsiburada}',
      'Ajan emin değil: içerik listesi fotoğraftan okunmuyor. Onaylamadan önce içindekileri kontrol et.', now() - interval '1 hour'),
    (target, 'listing', cloth, 'Keten Masa Örtüsü, 140×180 cm, Doğal Bej',
      'Yüzde 100 keten, doğal bej. 140×180 cm, dört ile altı kişilik masalara uygun. 30 derecede yıkanır.',
      1120, '{trendyol,hepsiburada}', null, now() - interval '110 minutes');

  insert into public.alerts (shop_id, kind, title, facts, suggestion, action, raised_at)
  values
    (target, 'stock', 'Seramik kupa stoğu 6 adede düştü', array['Stok: 6 adet', 'Günde ortalama 6 satış', 'Tahmini bitiş: 1 gün'],
      'Bu hafta en çok satan ürünün. 30 adet yeni üretim planla; stok bitmeden ilanı durdurmana gerek yok.', 'Hatırlatıcı kur', now() - interval '2 hours'),
    (target, 'stock', 'Mum seti 6 gün içinde tükenecek', array['Stok: 12 adet', 'Günde ortalama 2 satış', 'Tahmini bitiş: 6 gün'],
      'Stok 3 adedin altına inince ilanı “son ürünler” olarak işaretleyebilirim. Böylece olmayan ürünü satmazsın.', 'Otomatik işaretlemeyi aç', now() - interval '3 hours'),
    (target, 'price', 'Keten masa örtüsü benzerlerinden %18 pahalı', array['Senin fiyatın: ₺ 1.120', 'Benzer ilanlar: ~₺ 950', 'Görüntülenme: 640'],
      'İlgi yüksek ama satış ona göre az. Fiyatı ₺ 990’a çekebilir ya da açıklamada %100 keten olduğunu öne çıkarabilirsin.', 'Fiyat taslağı hazırla', now() - interval '25 hours'),
    (target, 'price', 'Lavanta sabunu benzerlerinden %21 ucuz', array['Senin fiyatın: ₺ 185', 'Benzer ilanlar: ~₺ 235', 'Haftalık satış: 14'],
      'Satışlar düzenli. Fiyatı ₺ 215’e çıkarmak satış adedini fazla düşürmeden kazancını artırabilir.', 'Fiyat taslağı hazırla', now() - interval '26 hours'),
    (target, 'idle', 'Doğal bal mumu uzun süredir az satılıyor', array['Stok: 9 adet', 'Son 30 günde 2 satış', 'Görüntülenme: 85'],
      'Görüntülenme düşük. Başlığa “hediye” kelimesini ekleyip hafta sonu kampanyasına almanı öneririm.', 'Başlık taslağı hazırla', now() - interval '48 hours');

  insert into public.weekly_summaries
    (shop_id, first_day, last_day, total, order_count, listings_done, answers_done, alerts_done, note, points)
  values
    (target, today - 6, today, 96480, 214, 12, 34, 2, '', jsonb_build_array(
      jsonb_build_object('id', 'p1', 'text', 'Seramik kupa seti bu haftanın en çok satan ürünü oldu: 42 adet.', 'advice', 'Stok 6 adede düştü. Bu hızla 1 gün içinde biter; 30 adet ekle.', 'action', 'Stok ekle'),
      jsonb_build_object('id', 'p2', 'text', 'Keten masa örtüsü 640 kez görüntülendi, 18 adet satıldı.', 'advice', 'İlgi satıştan yüksek. Fotoğrafları ve başlığı yenile.', 'action', 'İlanı yenile'),
      jsonb_build_object('id', 'p3', 'text', 'Web mağaza satışların %63’ünü getirdi, pazaryeri %37’sini.', 'advice', 'Web mağazadaki kampanyanı pazaryeri ilanlarında da dene.', 'action', 'Kampanyayı kopyala'),
      jsonb_build_object('id', 'p4', 'text', 'Müşteri sorularının yarısı kargo süresiyle ilgiliydi.', 'advice', 'İlan açıklamalarına “1-2 iş gününde kargoda” bilgisini ekle.', 'action', 'Açıklamalara ekle'),
      jsonb_build_object('id', 'p5', 'text', 'Cumartesi haftanın en yüksek satış günü oldu.', 'advice', 'Yeni ürünlerini cuma akşamı yayınla, hafta sonu görünür olsun.', 'action', 'Hatırlatıcı kur'))),
    (target, today - 13, today - 7, 86140, 198, 10, 29, 2, 'Satış %4 arttı · ajan 41 iş tamamladı', '[]'),
    (target, today - 20, today - 14, 82830, 189, 9, 27, 2, 'Satış %2 düştü · 2 stok uyarısı', '[]'),
    (target, today - 27, today - 21, 84520, 193, 8, 25, 3, 'Ajan 36 iş tamamladı', '[]');

  insert into public.monthly_usage (shop_id, month, listings_used, listings_approved, answers_used, answers_sent, alerts, summaries)
  values (target, date_trunc('month', today)::date, 36, 31, 120, 114, 9, 3);

  insert into public.chats (shop_id, title, created_at)
  values (target, 'Bu haftanın en çok satanları', now()) returning id into chat;
  insert into public.chat_messages (shop_id, chat_id, sender, body, ranking)
  values
    (target, chat, 'agent', 'Merhaba! Satış, stok, kargo ya da kampanyalarınla ilgili ne öğrenmek istersin?', null),
    (target, chat, 'seller', 'Bu hafta en çok satan ürünlerim hangileri?', null),
    (target, chat, 'agent', 'En çok satan üç ürünün web mağaza ve pazaryerinde toplam 75 adet sattı:', jsonb_build_object(
      'rows', jsonb_build_array(
        jsonb_build_object('name', 'Seramik kupa seti', 'stock', 6, 'sold', 42, 'amount', 26880, 'low', true),
        jsonb_build_object('name', 'Keten masa örtüsü', 'stock', 54, 'sold', 18, 'amount', 20160),
        jsonb_build_object('name', 'Ahşap servis tahtası', 'stock', 31, 'sold', 15, 'amount', 10800)),
      'after', 'Seramik kupa setinin stoğu 6 adede düştü; bu hızla 1 gün içinde tükenebilir. Yeni stok planlamanı öneririm.'));
  insert into public.chats (shop_id, title, created_at)
  values (target, 'Kargo gecikmeleri', now() - interval '1 minute') returning id into chat;
  insert into public.chat_messages (shop_id, chat_id, sender, body)
  values
    (target, chat, 'seller', 'Kargoda bekleyen siparişim var mı?'),
    (target, chat, 'agent', 'İki siparişin kargoda: #VN-20458 ve #VN-20440. #VN-20477 ise hâlâ hazırlanıyor.');
  insert into public.chats (shop_id, title, created_at)
  values (target, 'İade oranı neden arttı?', now() - interval '3 days') returning id into chat;
  insert into public.chat_messages (shop_id, chat_id, sender, body)
  values
    (target, chat, 'seller', 'İade oranı neden arttı?'),
    (target, chat, 'agent', 'İade nedenleri mağaza verinde yer almıyor, bu yüzden kesin bir sebep söyleyemem. Son siparişlerinde bir iptal görünüyor: #VN-20469.');
  insert into public.chats (shop_id, title, created_at)
  values (target, 'Ürün açıklaması yazımı', now() - interval '4 days') returning id into chat;
  insert into public.chat_messages (shop_id, chat_id, sender, body)
  values
    (target, chat, 'seller', 'Keten masa örtüsü için kısa bir açıklama yazar mısın?'),
    (target, chat, 'agent', 'Yüzde 100 keten, doğal bej. 140×180 cm, dört ile altı kişilik masalara uygun. 30 derecede yıkanır.');

  update public.shops set plan = 'starter', sample_since = now() where id = target;
end;
$$;
revoke all on function private.seed_sample_shop(uuid) from public, anon, authenticated;

-- Runs once, when the address is verified. A fault here must never keep a
-- person from signing in: without the sample the shop simply opens empty.
create function private.open_shop()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  shop uuid;
begin
  begin
    insert into public.shops (owner_id) values (new.id)
      on conflict (owner_id) do nothing
      returning id into shop;
    if shop is null then return new; end if;
    insert into public.shop_settings (shop_id) values (shop);
  exception when others then
    raise warning 'shop not opened: %', sqlerrm;
    return new;
  end;
  begin
    perform private.seed_sample_shop(shop);
  exception when others then
    raise warning 'sample not written: %', sqlerrm;
  end;
  return new;
end;
$$;
revoke all on function private.open_shop() from public, anon, authenticated;

create trigger on_auth_user_verified_at_once
  after insert on auth.users
  for each row when (new.email_confirmed_at is not null)
  execute function private.open_shop();
create trigger on_auth_user_verified
  after update of email_confirmed_at on auth.users
  for each row when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute function private.open_shop();

-- "Örnek veriyi temizle": an empty shop on the free plan. Settings and the
-- photos the seller added stay. Does nothing to a shop with real data.
create function private.clear_sample()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  shop uuid;
begin
  update public.shops set plan = 'free', billing = 'monthly', sample_since = null
    where owner_id = (select auth.uid()) and sample_since is not null
    returning id into shop;
  if shop is null then return; end if;

  delete from public.chats where shop_id = shop;
  delete from public.monthly_usage where shop_id = shop;
  delete from public.weekly_summaries where shop_id = shop;
  delete from public.alerts where shop_id = shop;
  delete from public.drafts where shop_id = shop;
  delete from public.questions where shop_id = shop;
  delete from public.daily_sales where shop_id = shop;
  delete from public.orders where shop_id = shop;
  delete from public.products where shop_id = shop and photo_path is null;
  delete from public.marketplace_connections where shop_id = shop;
end;
$$;
revoke all on function private.clear_sample() from public, anon, authenticated;

-- The API reaches only this one. It adds no rights of its own.
create function public.clear_sample()
returns void
language sql
set search_path = ''
as $$ select private.clear_sample(); $$;
revoke all on function public.clear_sample() from public, anon;
grant execute on function private.clear_sample() to authenticated;
grant execute on function public.clear_sample() to authenticated;
