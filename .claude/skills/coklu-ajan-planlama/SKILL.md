---
name: coklu-ajan-planlama
description: Büyük bir işi yönetici rolüyle planlar, Opus ve Haiku alt ajanlarına (varsa Antigravity CLI'ye) böler, teslimleri denetler ve birleştirir. Kullanıcı "ajanlara böl", "sen yönet, onlar yapsın", "Opus ve Haiku çalışsın", "Antigravity ile yap" dediğinde ya da birbirinden bağımsız en az üç parçası olan bir özellik, ekran seti veya uygulama istediğinde kullan. Tek dosyalık değişiklik ve hata düzeltmede kullanma.
---

# Çoklu ajanla planlama

Sen yöneticisin: sözleşmeyi yazar, işi böler, teslimi denetler, birleştirirsin. Ajanlar yalnız kendi dosyalarını yazar.

## 1. Önce plan

1. **Hedefi oku.** Tasarımı, mevcut kodu ve belgeleri ajan başlatmadan oku. Ajan senin okuduğunu bilmez.
2. **Engelleri baştan yokla.** Ağ izni, API anahtarı, araç sürümü, yayın gereği. Kullanıcıdan istenecek her şey burada çıkmalı.
3. **Ortak temeli kendin yaz:** veri sözleşmesi (tipler), ortak bileşenler, gezinme, boş ekran dosyaları. Derleniyor olmalı.
4. **Planı dosyaya yaz** (`<proje>/PLAN.md`): kararlar ve nedenleri, ortak kurallar, dosya sahipliği tablosu.

Temel bitmeden ajan başlatma. Sözleşme yoksa paralel işler birbirini bozar.

## 2. Kime ne

| İşin özelliği | Kime | Neden |
|---|---|---|
| Ortak sözleşme, birleştirme, son denetim | Yönetici | Tek elden çıkmazsa çakışır |
| Oturum, yetki, para, sunucu kodu, veri taşıma | Opus | Hata pahalı ve ekranda görünmez |
| Çok durumlu akış: geri alma, yükleme, hata yolları | Opus | Tarif edilmeyen durumları kendisi bulmalı |
| Resmi belli ekran, liste, form, demo veri | Haiku | Hedef net, hata gözle görülür, hızlı ve ucuz |
| Aynı işin bağımsız ikinci denetimi | Antigravity ya da işi yazmamış başka bir ajan | Yazan, kendi hatasını görmez |

Kararsızsan şunu sor: **"Bu yanlış yapılırsa ekrana bakınca anlar mıyım?"** Evetse Haiku, hayırsa Opus.

## 3. Görev metni

Her görevde bulunmalı:

- Önce okunacak dosyalar (`PLAN.md` ve sözleşme en başta)
- Yazabileceği dosyalar, açıkça "başkasına dokunma"
- Hedefin resmi ya da örneği, tam dosya yolu
- **Çelişkide hangisi geçerli:** tasarım mı, mevcut kod mu. Yazmazsan ajan kendisi seçer.
- Boş, hatalı ve yükleniyor durumları
- Kendi portu ve ekran görüntüsü klasörü
- Yapılmayacaklar: commit, push, yayın, canlı veriye yazma, yeni paket
- Bitiş ölçütü: hangi komut temiz olmalı, neye bakılmalı
- Kısa rapor: yapılan, denenen, **denenemeyen**, sapmalar, ortak dosyada gereken

Başkalarının beklediği parçayı (demo veri gibi) o ajanın ilk adımı yap.

## 4. Denetim

Rapor kanıt değildir. Her teslimde:

1. Ekranı hedefle yan yana koyup kendin bak.
2. Yetki ve sunucu kodunu satır satır oku.
3. Tip, kural ve derleme denetimini kendin çalıştır.
4. Düzeltmeyi aynı ajana, numaralı ve ölçülü maddelerle geri gönder. Yenisini başlatma, bağlamı kaybolur.
5. Temiz parçayı hemen commit'le.

## 5. Antigravity CLI

`agy` 1.6.4 ile, Aralık 2026'da görülenler:

- Kurulum: `https://antigravity.google/cli/install.sh`. İzin gereken adresler: `antigravity.google`,
  `antigravity-cli-auto-updater-974169037036.us-central1.run.app`, `storage.googleapis.com`.
- Tarayıcısız kullanım: `~/.gemini/antigravity-cli/settings.json` içinde `{"modelProvider":"gemini"}` ve `GEMINI_API_KEY`.
- Bulut oturumunda anahtar sohbete yazılmaz. Ortam ayarları > Network secrets: `generativelanguage.googleapis.com`,
  başlık `x-goog-api-key`, ön ek boş. `GEMINI_API_KEY` sahte bir değer alır, vekil sunucu gerçeğini koyar.
- Tek seferlik iş: `agy -p "<görev>" --mode accept-edits --add-dir <klasör>`. Anahtar olmadığı için gerçek bir görevde **denenmedi**.
- Anahtarı işin başında iste. Gelmezse işi durdurma: kalan parçaları bitir, sonra kullanıcıya sor.

## 6. Kullanıcıya

- Hangi ajanın ne yaptığını, neyi geri gönderdiğini ve neyin denenmediğini söyle. İş yapmamış ajanı yapmış gibi gösterme.
- Yalnız kullanıcının verebileceği kararı sor. Kalanını seç ve bildir.
- Uzun işte kullanılabilir ilk sürümü erken ver.

Bu yöntemin gerçek bir işte nasıl gittiği: [ornek-vendora-mobil.md](ornek-vendora-mobil.md)
