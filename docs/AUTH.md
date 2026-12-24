# Hesap hizmeti

Giriş ve kayıt Supabase Auth ile çalışır. İşlemler, sonuçlar ve veri tablosu [API.md](API.md) dosyasında.

## Kurulum

1. `.env.example` dosyasını `.env.local` adıyla kopyala ve doldur. Yalnız **publishable** anahtar kullanılır, `secret` veya `service_role` anahtarı bu projeye girmez.
2. Yeni bir Supabase projesinde `supabase/migrations/` altındaki SQL'i çalıştır. Var olan `vendora` projesinde uygulandı.
3. Supabase panelinde aşağıdaki ayarları yap.

| Yer | Ayar |
|---|---|
| Authentication → URL Configuration | Site URL: canlı sitenin adresi, `https` ile, sonunda `/` olmadan. Redirect URLs: `<adres>/auth/confirm` ve `<adres>/auth/confirm?next=yeni-sifre`, hem canlı adres hem `http://localhost:3000` için |
| Authentication → Sign In / Providers → Email | Confirm email açık |
| Authentication → Emails → Confirm signup | Bağlantı: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email` |
| Authentication → Emails → Reset password | Bağlantı: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery` |
| Authentication → Emails → Magic link | Metinde kod: `{{ .Token }}` |
| Authentication → Emails → SMTP Settings | Yayından önce kendi e-posta sunucun |

- Bağlantı şablonları değişmezse e-posta yalnız isteğin yapıldığı tarayıcıda çalışır.
- Magic link şablonunda `{{ .Token }}` yoksa e-postada kod görünmez, kodla giriş kullanılamaz.
- Supabase'in kendi e-posta sunucusu yalnız ekip üyelerinin adreslerine gönderir. Gerçek kullanıcılar için SMTP şarttır.

## Canlı ve yerel adres

- **Supabase:** Site URL varsayılan olarak `http://localhost:3000` gelir. Değişmezse e-postadaki bağlantı, uygulamanın çalıştığı bilgisayar dışında "Bu siteye ulaşılamıyor" hatası verir. Redirect URLs listesinde olmayan adres yerine de Site URL açılır.
- **Canlı ortam:** `SITE_URL` sunucuda `https://…` biçiminde yazılır, sonunda `/` olmaz. Vercel'de Production ortamına eklenir ve site yeniden yayınlanır.
- **Eksikse:** Canlıda `SITE_URL` yoksa veya localhost ise Vercel'in `VERCEL_PROJECT_PRODUCTION_URL` değeri kullanılır. Bunun için projede "Automatically expose System Environment Variables" açık olmalıdır. O değer de yoksa e-posta gönderen işlemler `not_connected` döner, açılmayan bağlantı gönderilmez.
- **Yerel ortam:** `SITE_URL` yoksa `http://localhost:3000` kullanılır. Uygulama başka bir portta çalışıyorsa adresi `.env.local` içinde değiştir.
- **Şablonlar:** `{{ .SiteURL }}` yerelden istenen e-postayı da canlı siteye götürür. Bağlantı isteğin geldiği siteyi açsın istenirse kayıtta `{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email`, sıfırlamada `{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=recovery` kullanılır. İki adres de Redirect URLs listesinde olmalıdır.
- Ayar değişince eski e-postalardaki bağlantılar düzelmez, yeni e-posta istenir.

## Kararlar

| Konu | Karar |
|---|---|
| Doğrulama | E-posta doğrulanmadan giriş yapılamaz |
| Başarıdan sonrası | `/panel` açılır |
| Oturum | HttpOnly çerez, tarayıcı kodu okuyamaz. Site adresi https ise `Secure` |
| Beni hatırla | Seçilirse çerez kalıcıdır, seçilmezse tarayıcı kapanınca silinir. Şifre saklanmaz |
| Hesabın varlığı | Giriş, sıfırlama, kod ve kayıt mesajları adresin kayıtlı olup olmadığını söylemez |
| Sayfa koruması | `/panel` ve `/yeni-sifre` hesabı sunucuda doğrular. `proxy.ts` yalnız oturumu yeniler |

## Açık kalanlar

1. **Onay kaydı:** Kullanım koşulları ve KVKK metinleri yok. Kutu sunucuya gönderilmez, onay geçerli sayılmaz. Metinler gelmeden gerçek kullanıcı kaydı alınmamalı.
2. **Süreler:** Bağlantı ve kod süresi ile deneme sınırları Supabase'in varsayılanlarıdır.
3. **Bekleme süresi:** `rate_limited` kalan süreyi göstermez.
4. **Eksik ekranlar:** Doğrulama e-postasını yeniden gönderme ve hesap silme yok.

## Gizlilik

Form alanlarında `name` yoktur, JavaScript çalışmadan gönderilen form değer taşımaz. Değerler gönderim anında bir kez okunur. Şifre, kod ve kişisel veriler URL'ye, tarayıcı deposuna, konsola veya loga yazılmaz.
