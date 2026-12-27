# Vendora

Vendora, küçük mağazalar için ilan hazırlama, müşteri sorularını yanıtlama ve stok takibi akışlarını gösteren Türkçe bir e-ticaret arayüzüdür. Bu sürüm Next.js App Router, React, TypeScript ve Tailwind CSS ile geliştirilen frontend'i içerir.

## Yerel kurulum

Node.js 20.9.0 veya daha yeni bir sürüm ve npm gerekir. Proje klasöründe şu komutları çalıştırın.

```sh
npm ci
npm run dev
```

[Ana sayfayı açın](http://localhost:3000). Hesap işlemleri için `.env.example` dosyasını `.env.local` adıyla kopyalayıp doldurun. Değerler yoksa site açılır, hesap formları bağlı olmadığını söyler. Poppins ve Instrument Serif yazı tipleri için ilk derlemede internet bağlantısı gerekebilir.

## Sayfalar

| Adres | İçerik |
| --- | --- |
| `/` | Tanıtım, örnek satış grafiği ve hizmetler |
| `/hizmetler` | Hizmet ayrıntıları ve karşılaştırmalar |
| `/nasil-calisir` | Mağaza, fotoğraf ve taslak onayı örnekleri |
| `/fiyatlar` | Aylık ve yıllık paket karşılaştırması |
| `/giris`, `/kayit` | Giriş, kayıt, şifre sıfırlama ve tek kullanımlık kod |
| `/yeni-sifre`, `/baglanti-gecersiz` | E-postadaki bağlantıların açtığı ekranlar |
| `/panel` | Yönetim paneli, yeni hesap boş açılır: genel bakış, onay kuyruğu, ilanlar, sorular, uyarılar, haftalık özet, Vendora AI, mağazalar, paket, ayarlar ve siparişler |

## Entegrasyon durumu

Hesap işlemleri Supabase ile çalışır. [Kurulum ve kararlar](docs/AUTH.md) ile [işlemler ve veri](docs/API.md) ayrı belgelerde. Kullanım koşulları ve KVKK metinleri hazır olmadan gerçek kullanıcı kaydı alınmamalı.

Paket fiyatları yalnız bilgi içindir, ödeme henüz açık değil. Örnek satış ve mağaza verileri yalnız eski mağazalarda bulunur. Gerçek mağaza bağlantısı ve ilan yayınlama işlemleri yapılmaz.

## Geliştirme

- [Bileşenler](docs/COMPONENTS.md) ve [tasarım sistemi](docs/DESIGN.md)

Tasarım referansı `design/desktop.pdf` yerelde tutulur. Uygulamayı çalıştırmak için gerekmez.
