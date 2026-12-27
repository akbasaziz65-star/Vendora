# Hesap sözleşmesi

Formlar yalnız [lib/auth.ts](../lib/auth.ts) içindeki `auth` nesnesini çağırır. İşlemler [lib/authActions.ts](../lib/authActions.ts) içinde sunucuda çalışır ve Supabase'e gider. Kurulum ve kararlar [AUTH.md](AUTH.md) dosyasında.

## İşlemler

| İşlem | Girdi | Başarıda |
|---|---|---|
| `signIn` | `email`, `password`, `remember` | Oturum açılır |
| `signUp` | `fullName`, `storeName`, `email`, `password` | Kayıt isteği kabul edilir. Sonuç e-posta teslimini garanti etmez |
| `resendConfirmation` | `email` | Doğrulama bekleyen kayıt için yeni bağlantı istenir. Adresin kayıtlı olup olmadığı belirtilmez |
| `requestPasswordReset` | `email` | Hesap varsa bağlantı gider |
| `requestOneTimeCode` | `email` | Hesap varsa kod gider, yeni hesap açılmaz |
| `signInWithCode` | `email`, `code`, `remember` | Oturum açılır |
| `updatePassword` | `password` | Şifre değişir, diğer cihazlardaki oturumlar kapanır |

`signOut` formların arayüzünde yoktur, `lib/authActions.ts` içinden doğrudan forma verilir. Yalnız bu cihazdaki oturumu kapatır.

Sunucu her değeri yeniden doğrular. Adlar en fazla 120 karakter, şifre en az 8 karakter ve en fazla 72 bayttır.

## Sonuçlar

Her işlem `{ ok: true, signedIn? }` veya `{ ok: false, error }` döner. `signedIn: true` ise form `/panel` adresine gider.

| `error.code` | Anlamı |
|---|---|
| `not_connected` | Ortam değişkenleri yok. E-posta gönderen işlemler canlı sitenin adresi bilinmediğinde de bunu döner |
| `validation_error` | `fieldErrors` metinleri ilgili alanın altında gösterilir |
| `invalid_credentials` | E-posta veya şifre yanlış. Hangisinin yanlış olduğu söylenmez |
| `email_not_confirmed` | Şifre doğru, adres doğrulanmamış |
| `email_delivery_restricted` | Gönderici bu adrese e-posta göndermeye yetkili değil |
| `email_rate_limited` | E-posta gönderim sınırına ulaşıldı |
| `session_expired` | Yeni şifre ekranındaki oturum bitmiş |
| `rate_limited` | Çok fazla deneme |
| `network_error`, `server_error` | Bağlantı veya hizmet sorunu |

## Adresler

| Adres | Davranış |
|---|---|
| `/auth/confirm` | E-posta bağlantısı onay ekranını açar. Kullanıcı “Devam et” düğmesine basınca `POST /auth/confirm/onay` bağlantıyı doğrular. Şifre sıfırlamada `/yeni-sifre`, diğerlerinde `/panel`, hatada `/baglanti-gecersiz` açılır |
| `/panel` | Oturum yoksa `/giris` açılır. Bütün veriler Supabase'den gelir, aşağıdaki "Panel verileri" bölümüne bak |
| `/yeni-sifre` | Oturum yoksa `/baglanti-gecersiz` açılır |

## Veri

`public.profiles`: `id`, `full_name`, `store_name`, `created_at`, `updated_at`. Kayıt olunca satırı veritabanı ekler, hesap silinince satır da silinir. Kullanıcı yalnız kendi satırını okur ve yalnız iki ad alanını değiştirir. Şema [supabase/migrations/](../supabase/migrations/) altında.

## Panel verileri

Tablolar `supabase/migrations/` içindedir. Sorgular `lib/panel/reads.ts`, yazmalar ve denetimleri `lib/panel/writes.ts` dosyasındadır, mobil uygulama da bunları kullanır. Panel onlara `lib/panel/queries.ts` ve `lib/panel/actions.ts` üzerinden ulaşır. İlan yazma, sohbet ve geçmiş yükleme istekleri `lib/panel/agentClient.ts` üzerinden `/api/panel/` altındaki ayrı POST adreslerine gider.

| Tablo | Satıcı ne yazabilir | Kalanını kim yazar |
|---|---|---|
| `shops` | Hiçbir şey | Backend: paket ve dönem |
| `shop_settings` | Bütün tercihler | |
| `marketplace_connections` | Üç izin, `disconnected_at` | Backend: bağlantı ve eşitleme |
| `products` | Fotoğrafla yeni satır, işlevlerle düzenleme ve silme | Ajan: metin ve tür. Backend: fiyat, stok, durum |
| `orders`, `order_items`, `daily_sales`, `questions` | Hiçbir şey | Backend |
| `drafts` | Metin, fiyat, `decision`, `approved_tone` | Ajan: ilan taslağı ve `warning`. Backend: cevap taslağı, `sent_at` |
| `alerts` | `status` | Backend |
| `weekly_summaries` | `requested` | Backend |
| `monthly_usage` | Hiçbir şey | Ajan: ilan sayısı. Backend: kalanı |
| `chats`, `chat_messages` | Yalnız işlevlerle: soru sorma, sohbet silme | Ajan: yanıt |

- **Backend:** `service_role` ile yazar. Anahtar yalnız sunucuda durur, bu projede kullanılmaz. Pazaryeri anahtarlarını `marketplace_connections` tablosuna yazma, satıcı o tabloyu okuyabilir.
- **Gönderim:** `decision = 'approved'` ve `sent_at is null` olan taslaklar gönderilmeyi bekler. Pazaryerine ulaşınca `sent_at` yazılır, satır bir daha değişmez.
- **Yazma sonucu:** Her işlem `true` veya `false` döner. `false` ise ekran eski haline döner ve "Kaydedilemedi" yazar. Oturum yoksa `/giris` açılır.
- **Toplu onay** — Arayüz seçili tonda cevabı, başlığı, açıklaması veya fiyatı eksik olan taslakları ve uyarılı olanları ayırır. Sunucu birden fazla taslağı onaylarken uyarılı bir kayıt bulursa işlemi reddeder.
- **Fotoğraf adresleri** — Sunucu, doğrulanmış hesabın dizinindeki adresleri kendi belleğinde en fazla 30 dakika tekrar kullanır. Başka sunucuya giden istek yeni adres alabilir.
- **Fotoğraf:** Özel `product-photos` alanı, `<hesap kimliği>/<ürün kimliği>.<uzantı>`. JPG, PNG, WebP, en fazla 10 MB, hesap başına 200. Tarayıcı dosyayı tek kullanımlık adrese gönderir, görüntüleme adresi bir saat geçerlidir.
- **Örnek mağaza:** Yeni mağazalar boş ve Ücretsiz paketle açılır (`private.open_shop`, e-posta doğrulanınca). Örnek veri yalnız daha önce açılmış mağazalarda bulunur. `shops.sample_since` doluysa veri örnektir ve panel o ana göre gösterilir, yoksa örnek hafta birkaç gün sonra boşalırdı. `clear_sample()` hepsini siler.
- **Eksik:** Hesap silinince satırlar gider, fotoğraf dosyaları kalır.

## İlanı düzenleme

`/panel/ilanlar/<ürün kimliği>` sayfası `lib/panel/actions.ts` içindeki `saveListing`, `changePhoto` ve `removeListing` eylemlerini çağırır. Yazma işini üç veritabanı işlevi yapar, satıcının `products` tablosunu doğrudan değiştirme izni yoktur.

| İşlev | Yaptığı |
|---|---|
| `save_listing` | Metin, tür, fiyat, stok ve pazaryeri. `submit` doğruysa ilanı onay kuyruğuna koyar |
| `change_listing_photo` | Yüklenmiş dosyayı ürüne bağlar, eski dosyanın yolunu döndürür |
| `remove_listing` | Ürünü ve gönderilmemiş ilan taslağını siler. Sipariş ve soru satırları ürün bağlantısı olmadan kalır |

- **Taslak ürün:** Bilgiler ürüne yazılır. Onaya göndermek için başlık, açıklama, fiyat ve en az bir pazaryeri gerekir.
- **Bekleyen ya da onaylı taslak:** Aynı taslak güncellenir. Metin, fiyat veya pazaryeri değişirse onay kalkar.
- **Yayındaki ürün:** Stok ve tür hemen değişir. Metin, fiyat ve pazaryeri yeni taslak olarak onay bekler. Fotoğraf Vendora'da hemen değişir ve ilan uyarıyla onaya düşer.
- **Ajan yazarken** üç işlev de `running` yanıtı verir.
- **Dosyalar:** Eski fotoğraf, değişiklik kaydedildikten sonra silinir. Silinen dosyanın eski adresi, dağıtım önbelleği yüzünden kısa süre daha açılabilir.
- **Pazaryeri:** Seçim yalnız kaydedilir. Kaldırma, pazaryerindeki ilanı kapatmaz.

## Fotoğraftan ilan

`POST /api/panel/write-listing` isteği `lib/panel/agent.ts` içindeki `writeListing` işlevini çağırır. Sunucudaki süre sınırı 100 saniyedir. Fotoğraf OpenRouter üzerinden ücretsiz bir modele gider, yanıt denetlenir ve taslak onay kuyruğuna düşer. Hiçbir şey kendiliğinden yayınlanmaz.

| Dosya | Görev |
|---|---|
| `lib/ai/config.ts` | Anahtarı okuyan tek yer. Anahtar ya da model adı yoksa "bağlı değil". Fotoğraf ve ücretsiz sohbet modeli `:free` ile bitmeli, ücretli sohbet modeli ayrı değişkendedir ve adında `:` olamaz ve `openrouter/` ile başlayamaz |
| `lib/ai/openrouter.ts` | Dışarı giden tek çağrı. Sabit adres, yönlendirme yok. İlanda 45 saniye, model yoğunsa 8 saniye arayla en fazla 6 kez sorar. Sohbette 15 saniye, 1,5 saniye arayla en fazla 2 kez, toplam en çok 20 saniye kadar |
| `lib/ai/listing.ts` | Talimat ve yanıtın denetimi |
| `supabase/migrations/20261226120000_write_listings.sql`, `20261226130000_forgive_busy_provider.sql` | Hak sayımı ve taslağın yazılması |

- **Giden veri:** Yalnız fotoğraf ve yazı tonu. Mağaza, müşteri ve hesap bilgisi gitmez. Tarayıcı fotoğrafı yüklemeden önce yeniden çizer, konum bilgisi silinir.
- **Haklar:** Her deneme model çağrılmadan önce `claim_listing` ile veritabanında ayrılır. Aylık paket hakkı, mağaza başına günde 10, bütün site için günde 45 ve dakikada 5 deneme. Sağlayıcının yoğunluktan reddettiği deneme günlük haktan düşmez, mağaza bunlarla birlikte günde en fazla 30 kez deneyebilir. Aylık haktan yalnız yazılan taslak düşer. Paket sayıları `pricingData.ts` ile aynı kalmalı.
- **Uyarı:** Modelin emin olmadığı noktalar ile metindeki fiyat, ölçü ve bağlantılar `warning` alanına yazılır. Böyle taslak toplu onaylanmaz.

## Vendora AI sohbeti

`POST /api/panel/ask-agent` isteği `lib/panel/agent.ts` içindeki `askAgent` işlevini çağırır. Sunucudaki süre sınırı 40 saniyedir. Bilinen soru tablolardan, serbest soru modelden yanıtlanır. Soru ve yanıt birlikte kaydedilir, yanıtsız soru kaydedilmez.

İlk açılışta en yeni 50 sohbetin başlıkları ve yalnız ilk sohbetin mesajları gelir. Diğer sohbetler seçilince `POST /api/panel/load-chat` ilgili geçmişi getirir. Bir yanıt kaydedilmişse geçmiş yükleme hatasında yalnızca okuma isteği tekrarlanır.

| Dosya | Görev |
|---|---|
| `lib/panel/answers.ts` | Soru tanıma, hazır cevaplar ve modele giden mağaza özeti |
| `lib/ai/chat.ts` | Talimat, kişisel bilgi temizliği ve yanıtın denetimi |
| `supabase/migrations/20261226140000_answer_chats.sql` | Kayıt, silme ve haklar |

- **Hazır cevap:** Satış, kargo, stok, çok satan, onay, uyarı, paket hakkı ve kampanya önerisi soruları ile selam ve teşekkür. Model çağrılmaz, hak düşmez. Kampanya önerisi son 7 günün satışından ve stoktan yazılır. Yalnız stoğu 10 adetin üstünde ve o haftaki satışının en az 4 katı olan ürün önerilir. Her kelimesi tanınmayan soru hazır cevap almaz, böylece "geçen yıl kaç sipariş geldi" bugünün sayısını göstermez. Yeni kelime eklerken olumsuz ve emir biçimlerini dışarıda bırak.
- **Modele giden:** Soru, son 6 mesaj, satış ve sipariş toplamları, en fazla 30 ürünün adı, stoğu ve fiyatı. Müşteri, mağaza ve hesap adı gitmez. Sipariş numarası, e-posta ve uzun numaralar metinden silinir.
- **Saklama:** İstek `zdr` ve `data_collection: "deny"` ile gider. Bu şartı sağlayan sunucu yoksa istek yanıtsız kalır. En hızlı sunucu önce denenir (`sort: "latency"`), milyon token başına giriş 1, çıkış 3 doların üstündeki sunucu kullanılmaz (`max_price`).
- **Haklar:** Mağaza başına günde 10 serbest soru ve aynı anda tek soru. Bütün site için günde 20 soru, ilanlarla birlikte 45. Yalnız yoğunluk reddi haktan düşmez, onlarla birlikte en fazla 30. Zaman aşımı satıcıya yoğunluk olarak gösterilir ama günlük haktan düşer. Dakikada 20 mesaj, en fazla 50 sohbet, sohbet başına 200 mesaj. Ücretli modelde de aynı kalır, çünkü harcamayı da sınırlar. Model kendini kanıtlayınca yeni bir migration ile artırılır.
- **Model:** `z-ai/glm-5.3:free`, `OPENROUTER_CHAT_MODEL`. 26 Aralık 2026'da 49 denemenin hiçbirine yanıt vermedi, hepsi yoğunluk. Türkçe kalitesi görülmedi. `OPENROUTER_PAID_CHAT_MODEL` geçerli bir ad taşıyorsa ücretsiz modelin yerine geçer. Para harcar: OpenRouter'da kredi ve anahtarda harcama sınırı ister. Kurduktan sonra gerçek bir soruyla dene, `max_price` altında sunucu yoksa "Yanıt yazılamadı" görünür. İki değişken de boşsa yalnız hazır cevaplar çalışır.

### Anahtar

- `OPENROUTER_API_KEY` yalnız Vercel'de durur: yalnız Production, Sensitive açık. Depoya, sohbete, ekran görüntüsüne ve loga yazılmaz. Adına `NEXT_PUBLIC_` eklenmez.
- OpenRouter'da anahtara düşük bir harcama sınırı ve bitiş tarihi verilir.
- **Sızarsa:** OpenRouter'da anahtarı sil, yenisini oluştur, Vercel'de değiştir ve siteyi yeniden yayınla. Commit'i silmek yetmez, depo herkese açık.
- Model: `particle-ai/particle-1:free`. 26 Aralık 2026'da beş ücretsiz model arasında yanıt veren tek model. Sık sık yoğun.
- Ücretsiz modeller fotoğrafı saklayabilir ve eğitimde kullanabilir. Gerçek satıcılara açmadan önce veri saklamayan bir model seçilmeli, o zaman `config.ts` içindeki `:free` şartı değişir.

## Mobil uygulama uçları

Mobil uygulama okuma ve yazmada doğrudan Supabase'e gider. OpenRouter anahtarı isteyen iki iş bu uçlardan geçer. Ortak kod `lib/panel/mobileRoute.ts`, uygulama tarafı `mobile/src/data/agent.ts` dosyasındadır.

| Adres | Gövde | Yanıt | Süre sınırı |
|---|---|---|---|
| `POST /api/mobile/ilan` | `{ productId }` | `{ result: WriteResult }` | 100 saniye |
| `POST /api/mobile/sohbet` | `{ chatId, text }`, yeni sohbette `chatId: null` | `ChatResult` | 40 saniye |

Panelin uçlarıyla aynı işlevler çalışır, haklar ve denetimler ortaktır. İş yapılamadığında da yanıt 200'dür, sebep gövdededir. Diğer durumlarda gövde `{ error }` olur:

| Durum | Anlamı |
|---|---|
| 400 | Gövde JSON nesnesi değil |
| 401 | Anahtar yok, geçersiz veya oturum kapatılmış. Uygulama oturumu bir kez yeniler, olmazsa çıkış yapar |
| 403 | İstek başka bir siteden geliyor |
| 413 | Gövde 16 KB'den büyük |
| 500, 503 | Sunucu hatası veya hesap hizmetine ulaşılamıyor. Uygulama "çevrimdışı" sayar |

- **Kimlik:** Yalnız `Authorization: Bearer <Supabase erişim anahtarı>`. Hesap hizmeti her istekte doğrular, veritabanı işlevleri ve satır güvenliği o kişiye göre çalışır. Çerez okunmaz.
- **CORS:** Yalnız `https://localhost`, Capacitor'ın Android'deki adresi. Geliştirme sunucusundan bu uçlar çalışmaz.
- **Ortam değişkeni:** Yeni değişken gerekmez.
