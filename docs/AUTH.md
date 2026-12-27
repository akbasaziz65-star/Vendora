# Hesap hizmeti

Giriş ve kayıt Supabase Auth ile çalışır. İşlemler, sonuçlar ve veri tablosu [API.md](API.md) dosyasında.

## Kurulum

1. `.env.example` dosyasını `.env.local` adıyla kopyala ve doldur. Yalnız **publishable** anahtar kullanılır, `secret` veya `service_role` anahtarı bu projeye girmez.
2. Yeni projede `supabase/migrations/` altındaki SQL dosyalarını sırayla uygula. Mevcut projede uygulanmış dosyaları kontrol edip yalnız eksik migration'ları uygula.
3. Supabase panelinde aşağıdaki ayarları yap.

| Yer | Ayar |
|---|---|
| Authentication → URL Configuration | Site URL: canlı sitenin adresi, `https` ile, sonunda `/` olmadan. Redirect URLs: `<adres>/auth/confirm` ve `<adres>/auth/confirm?next=yeni-sifre`, hem canlı adres hem `http://localhost:3000` için |
| Authentication → Sign In / Providers → Email | Confirm email açık |
| Authentication → Emails → Confirm signup | Bağlantı: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email` |
| Authentication → Emails → Reset password | Bağlantı: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery` |
| Authentication → Emails → Magic link | Metinde kod: `{{ .Token }}` |
| Authentication → Emails → SMTP Settings | Yayından önce kendi e-posta sunucun |

- E-postadaki bağlantı doğrudan `/auth/confirm` sayfasına gelirse doğrulama ancak “Devam et” düğmesine basılınca gerçekleşir. Böylece bağlantıyı önceden açan e-posta tarayıcıları kodu tüketmez. Varsayılan Supabase bağlantısında kod siteye gelmeden kullanılabilir ve işlem ilk isteğin yapıldığı tarayıcıya bağlı kalabilir.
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
| Logo | Hesap açıksa üst satırdaki logo her sayfada `/panel` adresine gider, değilse ana sayfaya |

### Logo hesabın açık olduğunu nereden bilir

Tanıtım, giriş ve kayıt sayfaları oturumu göremez. Bunun için `vendora-signed-in` adında ikinci bir çerez var.

- **Yazan:** `proxy.ts`, `/panel` veya `/yeni-sifre` açıldığında. Oturum bitmişse aynı yerde siler. Çıkış da siler.
- **İçeriği:** Yalnız `1`. Kişiye ait bilgi taşımaz. Beni hatırla seçilmediyse oturumla birlikte tarayıcı kapanınca silinir.
- **Sınırı:** Tarayıcı kodu okuyabilir ve herkes yazabilir. Yalnız bağlantının yönünü seçer. Sayfa korumasında kullanma.
- **Eskimişse:** Logo `/panel` adresini açar, oturum olmadığı için `/giris` gelir ve çerez silinir. Oturum başka bir cihazdan kapatıldıysa çerez, erişim anahtarının süresi dolana kadar kalabilir.
- **Yalnız değişince yazılır:** `proxy.ts` her istekte çerez yazarsa Next.js bunu sunucu işleminin yazdığı çerez sayar ve paneldeki her kayıttan sonra sayfayı yeniden yükler.

## Doğrulama iletisi ulaşmadığında

Kayıt ekranı ilk istekten 60 saniye sonra yeniden gönderime izin verir. Girişte doğrulanmamış adres uyarısı alınca da bağlantı istenebilir. Yeniden gönderim yalnız e-posta adresiyle yapılır. Ekrandaki süre dolsa bile sağlayıcının kotası geçerli kalır.

1. Supabase projesinde Authentication → Users bölümünde adresin doğrulanma durumuna bak. Hesap zaten doğrulanmışsa giriş veya şifre sıfırlama akışını kullan.
2. Logs → Auth bölümünde deneme saatindeki `/signup` ve `/resend` olaylarını incele. `email_address_not_authorized` için [özel SMTP](https://supabase.com/docs/guides/auth/auth-smtp) yapılandır. `over_email_send_rate_limit` için gönderim sınırlarına bak.
3. Günlükte `user_repeated_signup` varsa adres zaten doğrulanmıştır ve Supabase e-posta göndermez. Ekran, hesabın varlığını söylememek için aynı yanıtı verir. Giriş yap veya şifreyi sıfırla.
4. Linke tıklanınca `localhost` açılıyorsa Redirect URLs listesinde canlı adres yoktur. Adres doğrulanmış olur ama oturum açılmaz. E-posta göndermeden denemek için `<SUPABASE_URL>/auth/v1/verify?token=x&type=signup&redirect_to=<adres>/auth/confirm` aç: yönlendirme canlı adrese gitmeli.
5. Sağlayıcı isteği kabul etmişse [teslimat kayıtlarında](https://supabase.com/kb/troubleshooting/not-receiving-auth-emails-from-the-supabase-project-OFSNzw) ret, engelleme ve gecikme durumunu incele. Gmail'de spam klasörüne bak. Tam günlükleri, doğrulama bağlantılarını veya SMTP parolasını paylaşma.

## Açık kalanlar

1. **Onay kaydı:** Kullanım koşulları ve KVKK metinleri yok. Kutu sunucuya gönderilmez, onay geçerli sayılmaz. Metinler gelmeden gerçek kullanıcı kaydı alınmamalı.
2. **Süreler:** Bağlantı ve kod süresi ile deneme sınırları Supabase'in varsayılanlarıdır.
3. **Bekleme süresi:** `rate_limited` kalan süreyi göstermez.
4. Hesap silme ekranı yok.

## Gizlilik

Form alanlarında `name` yoktur, JavaScript çalışmadan gönderilen form değer taşımaz. Değerler gönderim anında bir kez okunur. Şifre, kod ve kişisel veriler URL'ye, tarayıcı deposuna, konsola veya loga yazılmaz.
