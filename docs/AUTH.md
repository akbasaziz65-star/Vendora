# Hesap formları ve backend bağlantısı

Bu belge backend'i bağlayacak geliştirici içindir. Giriş ve kayıt sayfaları hazır, hesap hizmeti bağlı değil. Aşağıdaki tipler formların ihtiyacını gösterir, **kararlaştırılmış bir API sözleşmesi değildir**. Karar verilenler `docs/API.md` dosyasına yazılacak.

## Bağlantı noktası

Yalnız [lib/auth.ts](../lib/auth.ts) içindeki `auth` nesnesi değişir. Formlar bu nesneyi çağırır, sağlayıcıyı veya adresi bilmez. Şu an dört işlem de hiçbir veri almadan `not_connected` döner.

| İşlem | Girdi | Nerede kullanılır |
|---|---|---|
| `signIn` | `email`, `password`, `remember` | `/giris`, Giriş yap |
| `signUp` | `fullName`, `storeName`, `email`, `password` | `/kayit`, Hesap oluştur |
| `requestPasswordReset` | `email` | `/giris`, Şifremi unuttum |
| `requestOneTimeCode` | `email` | `/giris`, E-postama tek kullanımlık kod gönder |

- Ad, mağaza adı ve e-postanın başındaki ve sonundaki boşluklar silinir. Şifre yazıldığı gibi gelir.
- Formdaki kontroller yalnız kolaylık içindir, sunucu hepsini yeniden doğrulamalı.

## Sonuçlar

Her işlem `{ ok: true }` veya `{ ok: false, error }` döner.

| `error.code` | Formun yaptığı |
|---|---|
| `not_connected` | "Hesap hizmeti henüz bağlı değil. Bilgilerin gönderilmedi." |
| `validation_error` | `fieldErrors` metinlerini ilgili alanın altında gösterir ve ilk hatalı alana gider. Alan yoksa genel bir uyarı çıkar |
| `network_error` | İnternet bağlantısını kontrol etmesini ister |
| `server_error` | Biraz sonra yeniden denemesini ister |
| `rate_limited` | Beklemesini ister |

İşlem hata fırlatırsa form bunu çevrimdışıysa `network_error`, değilse `server_error` sayar.

## Alanlar

| Alan | Kural |
|---|---|
| `fullName`, `storeName` | Boş olamaz. Alfabe veya biçim sınırı yok |
| `email` | Tarayıcının e-posta kuralı |
| `password` | Kayıtta en az 8 karakter, girişte yalnız boş olamaz |
| `consent` | Kayıtta zorunlu, `signUp` girdisinde yok |

## Kararlaştırılacaklar

1. **Başarıdan sonrası:** Form şu an `ok: true` için bir şey yapmaz. Yönlendirme veya bildirim `components/auth/useAuthForm.ts` içindeki `send` işlevine eklenecek.
2. **Oturum:** Yöntemi, süresi ve `remember` değerinin süreye etkisi.
3. **Yanlış e-posta veya şifre:** Ayrı bir hata kodu gerekiyor mu? Mesaj, hesabın var olup olmadığını ele vermemeli.
4. **Kayıt:** E-posta doğrulaması olacak mı, kayıtlı adres nasıl bildirilecek?
5. **Şifre sıfırlama ve tek kullanımlık kod:** Süre, deneme sınırı ve sonraki ekranlar. Bu ekranlar yazılmadı.
6. **Bekleme süresi:** `rate_limited` kalan süreyi de taşıyacak mı?
7. **Onay kaydı:** Kullanım koşulları ve KVKK metinleri yok, bu yüzden kutu sunucuya gönderilmiyor. Metinler gelince hangi sürümün ne zaman onaylandığı nasıl saklanacak?

## Gizlilik

Form alanlarında `name` yoktur. JavaScript çalışmadan gönderilen form URL'ye veya sunucuya değer taşımaz. Değerler yalnız alanlarda durur, gönderim anında bir kez okunur ve sayfa değişince kaybolur. URL, tarayıcı deposu, çerez, konsol ve analitiğe yazılmaz. Bağlantı kurulurken de bu korunmalı.
