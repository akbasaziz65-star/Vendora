# Hesap hizmeti

Giriş ve kayıt Supabase Auth ile çalışır. İşlemler, sonuçlar ve veri tablosu [API.md](API.md) dosyasında.

## Kurulum

1. `.env.example` dosyasını `.env.local` adıyla kopyala ve doldur. Yalnız **publishable** anahtar kullanılır, `secret` veya `service_role` anahtarı bu projeye girmez.
2. Yeni bir Supabase projesinde `supabase/migrations/` altındaki SQL'i çalıştır. Var olan `vendora` projesinde uygulandı.
3. Supabase panelinde aşağıdaki ayarları yap.

| Yer | Ayar |
|---|---|
| Authentication → URL Configuration | Site URL: `SITE_URL` ile aynı adres. Redirect URLs: `<SITE_URL>/auth/confirm` ve `<SITE_URL>/auth/confirm?next=yeni-sifre` |
| Authentication → Sign In / Providers → Email | Confirm email açık |
| Authentication → Emails → Confirm signup | Bağlantı: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email` |
| Authentication → Emails → Reset password | Bağlantı: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery` |
| Authentication → Emails → Magic link | Metinde kod: `{{ .Token }}` |
| Authentication → Emails → SMTP Settings | Yayından önce kendi e-posta sunucun |

- Bağlantı şablonları değişmezse e-posta yalnız isteğin yapıldığı tarayıcıda çalışır.
- Magic link şablonunda `{{ .Token }}` yoksa e-postada kod görünmez, kodla giriş kullanılamaz.
- Supabase'in kendi e-posta sunucusu yalnız ekip üyelerinin adreslerine gönderir. Gerçek kullanıcılar için SMTP şarttır.

## Kararlar

| Konu | Karar |
|---|---|
| Doğrulama | E-posta doğrulanmadan giriş yapılamaz |
| Başarıdan sonrası | `/panel` açılır. Tasarım gelene kadar yalnız hesap bilgileri ve çıkış var |
| Oturum | HttpOnly çerez, tarayıcı kodu okuyamaz. `SITE_URL` https ise `Secure` |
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
