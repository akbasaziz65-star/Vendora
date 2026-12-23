# Vendora

Vendora, küçük mağazalar için ilan hazırlama, müşteri sorularını yanıtlama ve stok takibi akışlarını gösteren Türkçe bir e-ticaret arayüzüdür. Bu sürüm Next.js App Router, React, TypeScript ve Tailwind CSS ile geliştirilen frontend'i içerir.

## Yerel kurulum

Node.js 20.9.0 veya daha yeni bir sürüm ve npm gerekir. Proje klasöründe şu komutları çalıştırın.

```sh
npm ci
npm run dev
```

[Ana sayfayı açın](http://localhost:3000). Bu sürümde ortam değişkeni gerekmez. Poppins ve Instrument Serif yazı tipleri için ilk derlemede internet bağlantısı gerekebilir.

## Sayfalar

| Adres | İçerik |
| --- | --- |
| `/` | Tanıtım, örnek satış grafiği ve hizmetler |
| `/hizmetler` | Hizmet ayrıntıları ve karşılaştırmalar |
| `/nasil-calisir` | Mağaza, fotoğraf ve taslak onayı örnekleri |
| `/fiyatlar` | Aylık ve yıllık paket karşılaştırması |
| `/giris`, `/kayit` | Hesap formları ve yerel doğrulama |

## Entegrasyon durumu

Hesap hizmeti henüz bağlı değil. [Hesap arayüzü](lib/auth.ts) bağlantı kurulana kadar `not_connected` döndürür. [Hesap akışları ve entegrasyon notları](docs/AUTH.md) backend çalışması için bekleyen kararları açıklar.

Satış ve mağaza verileri örnektir. Ücretli paket fiyatları ve indirimler yer tutucudur. Ödeme, gerçek mağaza bağlantısı ve ilan yayınlama işlemleri yapılmaz.

## Geliştirme

- [Bileşenler](docs/COMPONENTS.md) ve [tasarım sistemi](docs/DESIGN.md)
- [Frontend kapsamı](docs/FRONTEND.md) ve [ilerleme kaydı](docs/PROGRESS.md)

Tasarım referansı `design/desktop.pdf` yerelde tutulur. Uygulamayı çalıştırmak için gerekmez. Toplu kontroller E1 aşamasını bekliyor.
