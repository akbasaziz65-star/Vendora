# Hesap sözleşmesi

Formlar yalnız [lib/auth.ts](../lib/auth.ts) içindeki `auth` nesnesini çağırır. İşlemler [lib/authActions.ts](../lib/authActions.ts) içinde sunucuda çalışır ve Supabase'e gider. Kurulum ve kararlar [AUTH.md](AUTH.md) dosyasında.

## İşlemler

| İşlem | Girdi | Başarıda |
|---|---|---|
| `signIn` | `email`, `password`, `remember` | Oturum açılır |
| `signUp` | `fullName`, `storeName`, `email`, `password` | Doğrulama e-postası gider, oturum açılmaz |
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
| `session_expired` | Yeni şifre ekranındaki oturum bitmiş |
| `rate_limited` | Çok fazla deneme |
| `network_error`, `server_error` | Bağlantı veya hizmet sorunu |

## Adresler

| Adres | Davranış |
|---|---|
| `/auth/confirm` | E-postadaki bağlantıyı doğrular. Şifre sıfırlamada `/yeni-sifre`, diğerlerinde `/panel`, hatada `/baglanti-gecersiz` açılır |
| `/panel` | Oturum yoksa `/giris` açılır. Bütün veriler Supabase'den gelir, aşağıdaki "Panel verileri" bölümüne bak |
| `/yeni-sifre` | Oturum yoksa `/baglanti-gecersiz` açılır |

## Veri

`public.profiles`: `id`, `full_name`, `store_name`, `created_at`, `updated_at`. Kayıt olunca satırı veritabanı ekler, hesap silinince satır da silinir. Kullanıcı yalnız kendi satırını okur ve yalnız iki ad alanını değiştirir. Şema [supabase/migrations/](../supabase/migrations/) altında.

## Panel verileri

Tablolar `supabase/migrations/` içindedir. Okumalar `lib/panel/queries.ts`, yazmalar `lib/panel/actions.ts` dosyasındadır. Bileşenler Supabase'e başka yoldan ulaşmaz.

| Tablo | Satıcı ne yazabilir | Kalanını kim yazar |
|---|---|---|
| `shops` | Hiçbir şey | Backend: paket ve dönem |
| `shop_settings` | Bütün tercihler | |
| `marketplace_connections` | Üç izin, `disconnected_at` | Backend: bağlantı ve eşitleme |
| `products` | Fotoğrafla yeni satır | Backend: metin, fiyat, stok, durum |
| `orders`, `order_items`, `daily_sales`, `questions` | Hiçbir şey | Backend |
| `drafts` | Metin, fiyat, `decision`, `approved_tone` | Backend: taslağın kendisi, `warning`, `sent_at` |
| `alerts` | `status` | Backend |
| `weekly_summaries` | `requested` | Backend |
| `monthly_usage`, `chats`, `chat_messages` | Hiçbir şey | Backend |

- **Backend:** `service_role` ile yazar. Anahtar yalnız sunucuda durur, bu projede kullanılmaz. Pazaryeri anahtarlarını `marketplace_connections` tablosuna yazma, satıcı o tabloyu okuyabilir.
- **Gönderim:** `decision = 'approved'` ve `sent_at is null` olan taslaklar gönderilmeyi bekler. Pazaryerine ulaşınca `sent_at` yazılır, satır bir daha değişmez.
- **Yazma sonucu:** Her işlem `true` veya `false` döner. `false` ise ekran eski haline döner ve "Kaydedilemedi" yazar. Oturum yoksa `/giris` açılır.
- **Toplu onay:** Birden fazla taslak onaylanırken `warning` olanlar sunucuda da reddedilir.
- **Fotoğraf:** Özel `product-photos` alanı, `<hesap kimliği>/<ürün kimliği>.<uzantı>`. JPG, PNG, WebP, en fazla 10 MB, hesap başına 200. Tarayıcı dosyayı tek kullanımlık adrese gönderir, görüntüleme adresi bir saat geçerlidir.
- **Örnek mağaza:** E-posta doğrulanınca veritabanı yazar (`private.open_shop`). `shops.sample_since` doluysa veri örnektir ve panel o ana göre gösterilir, yoksa örnek hafta birkaç gün sonra boşalırdı. `clear_sample()` hepsini siler.
- **Eksik:** Hesap silinince satırlar gider, fotoğraf dosyaları kalır. Satıcı eklediği fotoğrafı silemez.
