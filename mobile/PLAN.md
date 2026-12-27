# Vendora mobil: plan ve görev dağılımı

Android uygulaması, APK olarak dağıtılır. Mağazaya çıkmaz.

## Kararlar

| Karar | Neden |
|---|---|
| Capacitor + React + Vite, ekranlar APK'nın içinde | Siteyi sarmaz, kamera ve geri tuşu yerlidir. Web projesinin tipleri, token'ları ve ikonları `@/` ile yeniden kullanılır |
| Veri doğrudan Supabase'den | Satırları RLS korur. APK içinde yalnız herkese açık anahtar bulunur |
| Fotoğraftan ilan ve serbest sohbet web sitesindeki iki uçtan geçer | OpenRouter anahtarı APK'ya konamaz, dosyayı açan herkes okur |
| Demo mağaza yalnız geliştirme sunucusunda | Ekranlar tasarımla aynı veriyle karşılaştırılır, APK'ya örnek veri girmez |

## Kurallar (bütün agent'lar)

1. Yalnız sana verilen dosyaları değiştir. Ortak dosyada eksik görürsen raporunda yaz.
2. Bağımlılık ekleme. Commit, push, deploy ve canlı veritabanına yazma yok.
3. Parçalar `src/ui/kit.tsx`, ikonlar `src/ui/icons.tsx`, `@/components/marketing/icons`, `@/components/panel/icons`.
   Tarih ve para `@/lib/panel/format`, adlar `@/components/panel/names`, paketler `@/lib/panel/limits`.
4. Veri yalnız `~/data` içindeki `api` ile gelir. Ortak veri `useShop()`, ekrana özel veri `useLoad()`.
   Her yazmadan sonra `reload()`. `false` dönerse `failedText` göster.
5. Ekranda yükleniyor, hata ve boş durumları olmalı. Yeni hesaplar boş açılır, boş durum en sık görülen hâldir.
6. Uygulamanın yapamadığı şeyi yapmış gibi gösterme. Web panelindeki karşılığı ne diyorsa onu de.
   Tasarımdaki sayılar örnektir, koda yazılmaz.
7. Metin Türkçe, kod ve yorum İngilizce, `docs/DESIGN.md` token'ları dışında renk yok.
8. Bitince: kendi dosyalarında `npm run typecheck` ve kökte `npx eslint mobile/<dosya>` temiz, ekran görüntüsü
   (`scripts/shot.mjs`) tasarımla yan yana bakılmış olmalı.

## Görevler

| Kim | Dosyalar | Neden o |
|---|---|---|
| Yönetici (ana oturum) | `src/ui`, `nav`, `shop`, `App`, `data/contract.ts`, `android/`, birleştirme, denetim | Ortak sözleşme tek elden çıkmalı, yoksa paralel iş çakışır |
| Opus 1 | `data/supabase.ts`, web tarafındaki iki uç | Oturum, yetki ve sunucu kodu: hatası en pahalı parça |
| Opus 2 | `Queue`, `Questions`, `Listings`, `ListingEdit`, `Assistant` | Çok durumlu akışlar, onay kuralları, fotoğraf yükleme |
| Haiku 1 | `data/mock.ts`, sonra `Home`, `Orders`, `Menu` | Tasarımdan veri aktarma ve okunan veriyi gösterme: net tarif, düşük risk |
| Haiku 2 | `Auth`, `Stores`, `Plan` | Sözleşmesi hazır formlar ve listeler |
| Opus 2 (ikinci tur) | `Alerts`, `Summary`, `Settings` | Antigravity için ayrılmıştı. API anahtarı gelmeyince kullanıcı Opus'un bitirmesine karar verdi |

Antigravity bu projede görev yapmadı. Görsel denetimi yönetici yaptı.
