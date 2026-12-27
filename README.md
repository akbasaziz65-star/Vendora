# Vendora

**E-ticaretin yükünü biz taşıyalım.**

Vendora, küçük mağazalar için geliştirilen Türkçe bir satıcı panelidir. Ürün fotoğrafından ilan taslağı yazar; siparişleri, stoğu, müşteri sorularını ve uyarıları tek ekranda toplar. Son karar her zaman satıcıdadır: onay vermediği hiçbir şey yayınlanmaz.

[Canlı siteyi aç](https://vendora-sand-eight.vercel.app)

> Vendora geliştirme aşamasındadır. Pazaryeri bağlantısı, ilan yayınlama ve ödeme henüz çalışmaz. Ayrıntılar [Neler çalışıyor?](#neler-çalışıyor) bölümünde.

## Neden Vendora?

Tek başına satış yapan biri fotoğraf çeker, ilan yazar, soru yanıtlar, stok sayar ve sipariş hazırlar. Vendora'nın amacı bu işlerin tekrar eden kısmını üstlenmek, satıcıya yalnız kontrol edip karar vermeyi bırakmaktır. Teknik bilgi gerektirmeyecek şekilde tasarlandı.

## Nasıl çalışır?

1. **Fotoğrafı yükle.** Ürünün fotoğrafını panele ekle.
2. **Taslağı al.** Yapay zekâ başlığı ve açıklamayı yazar, ürün türünü seçer. Fotoğraftan emin olamadığı bilgileri uydurmaz, ayrıca belirtir.
3. **Kontrol et ve onayla.** Metni düzelt, fiyatı ve stoğu gir, hazır olunca onayla.

## Panelde neler var?

| Bölüm | Ne işe yarar? |
| --- | --- |
| Genel bakış | Satışların ve günün işlerinin özeti |
| Onay kuyruğu | Kararını bekleyen ilan ve cevap taslakları |
| İlanlar | Ürün ekleme, fotoğraftan taslak yazdırma ve düzenleme |
| Müşteri soruları | Sorular ve cevap taslakları |
| Uyarılar | Stok ve fiyat uyarıları |
| Haftalık özet | Haftanın satış özeti |
| Vendora AI | Satış, stok, kargo ve paket hakkı sorularına panel verileriyle yanıt, kampanya önerisi |
| Siparişler | Siparişler ve durumları |
| Bağlı mağazalar | Pazaryeri bağlantıları |
| Paket ve kullanım | Mevcut paket, kalan haklar ve üst paketler |
| Ayarlar | Yazı tonu ve mağaza tercihleri |

## Paketler

| | Ücretsiz | Başlangıç | Pro |
| --- | --- | --- | --- |
| Aylık fiyat | $0 | $20 | $50 |
| Fotoğraftan ilan | 10 | 100 | 500 |
| Müşteri sorusu cevabı | Yok | 300 | 1.500 |
| Bağlanabilen mağaza | 1 | 2 | 5 |

Fiyatlar şimdilik bilgi içindir. Her yeni hesap boş olarak ve Ücretsiz paketle açılır.

## Neler çalışıyor?

**Çalışan**

- Kayıt, giriş, şifre sıfırlama ve tek kullanımlık kod
- Satıcı paneli ve ilan düzenleme
- Fotoğraftan ilan taslağı
- Vendora AI'nin panel verilerinden verdiği hazır yanıtlar

**Sınırlı**

- Vendora AI'ye sorulan serbest sorular ve fotoğraftan ilan, ücretsiz yapay zekâ modelleriyle çalışır. Modeller yoğun olduğunda yanıt gecikebilir ya da gelmeyebilir.

**Henüz yok**

- Trendyol, Hepsiburada ve Etsy hesaplarına gerçek bağlantı
- İlanların ve müşteri cevaplarının pazaryerine gönderilmesi
- Ödeme ve paket değiştirme
- Kullanım koşulları ve KVKK metinleri. Bunlar hazır olmadan gerçek kullanıcı kaydı alınmamalı.

## Teknoloji

- **Arayüz:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Hesap, veritabanı ve fotoğraflar:** Supabase
- **Yapay zekâ:** OpenRouter
- **Yayın:** Vercel

## Kendi bilgisayarında çalıştır

Node.js 20.9.0 veya daha yeni bir sürüm gerekir.

```sh
npm ci
npm run dev
```

Ardından [localhost:3000](http://localhost:3000) adresini aç. Hesap ve panel için `.env.example` dosyasını `.env.local` adıyla kopyalayıp doldur. Değerler olmadan yalnız tanıtım sayfaları kullanılabilir. Yazı tipleri için ilk derlemede internet bağlantısı gerekebilir.

## Belgeler

- [Hesap kurulumu ve kararlar](docs/AUTH.md)
- [İşlemler, veri ve yapay zekâ](docs/API.md)
- [Bileşenler](docs/COMPONENTS.md)
- [Tasarım sistemi](docs/DESIGN.md)
