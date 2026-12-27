# Örnek: Vendora mobil (Aralık 2026)

İstek: 13 sayfalık telefon tasarımını mağazasız bir Android uygulamasına çevirmek. Yönetici planlayacak; Opus, Haiku ve Antigravity çalışacak.
Sonuç: imzalı APK, 14 ekran, web sitesine iki yeni uç. Antigravity görev yapmadı.

## Akış

1. **Okuma:** tasarım, web panelinin tipleri, sorguları ve belgeleri. Çıkan karar: siteyi sarmak yerine ekranları APK'nın içinde taşıyan
   Capacitor uygulaması. Web'in tip, ikon ve renkleri yeniden kullanıldı.
2. **Temel (yönetici):** `contract.ts`, ortak bileşenler, gezinme, boş ekranlar, ekran görüntüsü aracı, `PLAN.md`.
3. **Dört ajan aynı anda**, çakışmayan dosyalarda. Yönetici bu sırada Android kabuğunu ve imzayı kurdu.
4. **Denetim ve geri gönderme**, ardından biten parçanın commit'i.
5. **Boş hesap turu ve son APK.**

## Kim ne yaptı

| Ajan | Görev | Neden o | Ne oldu | İlk tur |
|---|---|---|---|---|
| Opus 1 | Veri, oturum, iki sunucu ucu | Yetki hatası ekranda görünmez | Kod satır satır okundu, düzeltme gerekmedi. Kopyalamak yerine web kodunu ortaklaştırdı | 9 dk |
| Opus 2 | Onay, sorular, ilanlar, sohbet | Geri alma, yükleme, çevrimdışı gibi tarif edilmemiş durumlar | Düzeltme gerekmedi. Demo verinin hatalarını buldu | 10 dk |
| Haiku 1 | Demo veri, ana ekran, siparişler, menü | Resim belli, hata gözle görülür | Bir tur geri döndü: ölçüler büyük, rozetler yanlış hizalı | 5 dk |
| Haiku 2 | Giriş, mağazalar, paket | Net formlar | Bir tur geri döndü: tasarım yerine web metnini kullandı | 5 dk |
| Opus 2, ikinci tur | Uyarılar, özet, ayarlar | Bağlamı hazırdı, yeni ajan baştan okurdu | Düzeltme gerekmedi. Menüdeki hatayı buldu | 5 dk |
| Antigravity | Bu üç ekran ve bağımsız denetim | Farklı model ailesi | CLI kuruldu, API anahtarı gelmedi, iş yapmadı | - |

## Çıkan dersler

- **Çelişkiyi görev metninde çöz.** Haiku 2'ye "metinleri web'den al" ve "resme uy" birlikte denmişti. Hata görev metnindeydi.
- **Haiku "yakından uyuyor" diye rapor verir, ölçüler yine de kayabilir.** Yan yana resme bakmadan kabul etme.
- **Sayıyla geri bildir.** "Biraz küçült" yerine "satır 65 px, boşluk 12 px" tek turda sonuç verdi.
- **Kimsenin sahip olmadığı durumu yönetici dener.** Menü, özet okunamayınca tamamen kapanıyordu ve kullanıcı çıkış yapamıyordu.
  Boş hesap da ancak sonda, bütün ekranlarda birlikte görüldü. Demo veriye boş kip en baştan konmalı.
- **Anahtarı ilk mesajda iste.** Antigravity'nin anahtar istediği, ajanlar çalışmaya başladıktan sonra anlaşıldı ve iş onu bekledi.
- **Denenemeyeni açık yaz.** Gerçek telefon ve gerçek hesap bu ortamda yoktu, kullanıcıya deneme listesi verildi.
