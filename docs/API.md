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
| `not_connected` | Ortam değişkenleri yok |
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
| `/panel` | Oturum yoksa `/giris` açılır. Tasarım gelene kadar geçici sayfa |
| `/yeni-sifre` | Oturum yoksa `/baglanti-gecersiz` açılır |

## Veri

`public.profiles`: `id`, `full_name`, `store_name`, `created_at`, `updated_at`. Kayıt olunca satırı veritabanı ekler, hesap silinince satır da silinir. Kullanıcı yalnız kendi satırını okur ve yalnız iki ad alanını değiştirir. Şema [supabase/migrations/](../supabase/migrations/) altında.
