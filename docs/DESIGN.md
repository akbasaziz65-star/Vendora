# Vendora arayüz standartları

Bu belge Vendora'nın görsel dilini ve ortak bileşenlerini tanımlar. Temel hareket kuralları [motion.css](../app/motion.css) dosyasındadır.

## 3. Tasarım dili

Karakter: **koyu kabuk, açık panel, tek pastel vurgu.** Sakin, ferah, yuvarlak hatlı. Gradyan, neon, emoji ve ikinci bir vurgu rengi yok. Koyu tema yok.

### Token'lar

`app/globals.css`:

```css
@import "tailwindcss";

@theme {
  --color-shell: #3A3A3C;         /* sayfanın dış kabuğu */
  --color-dark: #2C2C2E;          /* koyu kart, mobil alt menü */
  --color-ink: #1C1C1E;           /* ana metin, ana buton */
  --color-body: #4A4A4D;          /* paragraf */
  --color-muted: #6B6B70;         /* yardımcı metin */
  --color-decor: #8E8E93;         /* yalnızca süs: büyük sıra no, çizgi */
  --color-ground: #F6F6F7;        /* panel zemini */
  --color-card: #FFFFFF;
  --color-fill: #F0F0F2;          /* nötr dolgu */
  --color-track: #EAEAEC;         /* sekme zemini */
  --color-line: #E2E2E6;          /* kenarlık, ayraç */
  --color-on-dark: #E5E5EA;       /* koyu zeminde metin */
  --color-on-dark-muted: #C7C7CC;

  --color-accent: #9DBDF2;
  --color-accent-soft: #EEF3FC;
  --color-info: #DCE8FB;
  --color-info-ink: #1C3F7A;
  --color-success: #D6F2D2;
  --color-success-ink: #2F6B2A;
  --color-warning: #F7DCC0;
  --color-warning-ink: #8A4B12;
  --color-danger: #FBDCDC;
  --color-danger-ink: #A3302F;

  --radius-sm: 8px;               /* durum etiketi, grafik çubuğu */
  --radius-md: 14px;              /* input, ikon kutusu, menü satırı */
  --radius-lg: 22px;              /* kart */
  --radius-xl: 28px;              /* ana panel, büyük bölüm, alttan açılan pencere */
  --radius-full: 9999px;          /* buton, sekme, avatar */

  --shadow-tab: 0 2px 8px rgb(28 28 30 / 0.08);
  --shadow-float: 0 18px 40px rgb(28 28 30 / 0.07);
  --shadow-hero: 0 30px 60px rgb(28 28 30 / 0.22);
}
```

### Renk

- Vurgu rengi seçili öğe, küçük işaret ve koyu zemindeki butonda kullanılır. Açık zeminde metin rengi **olamaz** (kontrast 1,9).
- Vurgu zemininde metin her zaman `ink`; beyaz olamaz.
- `decor` okunması gereken metinde kullanılmaz (beyazda 3,3). Yerine `muted`.
- Durum yalnız renkle anlatılmaz; yanında nokta ya da ikonla birlikte yazı olur.

### Köşe

Yalnızca beş değer var. Tasarımdaki ara değerleri şöyle yuvarla:

- 10 px ve altı: `sm`
- 11–17 px: `md`
- 18–25 px: `lg`
- 26–34 px: `xl`
- Yüksekliğinin yarısı kadar yuvarlatılmış her öğe (buton, sekme, mobil alt menü): `full`

### Yazı

- **Poppins** 400/500/600: arayüzün tamamı.
- **Instrument Serif** 400: tanıtım ve giriş sayfalarındaki büyük başlıklar ve bölüm numaraları. Panel başlıklarında kullanılmaz.
- İkisini de `next/font/google` ile yükle. Alt küme `latin` ve `latin-ext`; yoksa ğ, ş, ı, İ yedek fonta düşer.
- İmza kalıp: başlığın ilk yarısı düz, ikinci yarısı `<em>` ile italik. Örnek: "E-ticaretin yükünü *biz taşıyalım.*"

| Rol | Boyut | Ağırlık |
|---|---|---|
| Ana sayfa h1 | `clamp(50px, 7.4vw, 104px)`, satır 0.98, harf -2px | Serif 400 |
| Diğer tanıtım h1 | `clamp(48px, 6.4vw, 88px)`, satır 0.98, harf -2px | Serif 400 |
| Bölüm h2 | `clamp(38px, 4.6vw, 60px)`, satır 1.02, harf -1px | Serif 400 |
| Giriş/kayıt h1 | mobil 46px, masaüstü `clamp(42px, 4.4vw, 56px)` | Serif 400 |
| Kart başlığı | 19px | 500 |
| Paragraf | 14–16px, satır 1.65 | 400 |
| Buton | 13–15px | 500 |
| Bölüm etiketi | 12px, büyük harf, harf 2px | 500 |
| Yardımcı | 12px | 400 |

En küçük metin 11px. Tasarımdaki 10px'leri 11px yap.

### Boşluk ve yerleşim

- Ölçek: 4, 8, 12, 16, 20, 24, 28, 40, 48. Tasarımdaki 6, 7, 10, 14, 18, 22 gibi ara boşlukları en yakın değere yuvarla; ortadaysa büyüğünü al.
- Tanıtım sayfası: `shell` zemin, 14px dış boşluk, içinde `xl` köşeli `ground` panel, en fazla 1240px içerik.
- Bölüm dikey boşluğu `clamp(48px, 7vw, 96px)`; bölümler arasında 1px `line`.
- Alt bilgi panelin dışında, koyu kabuğun üstünde durur.

## 4. Bileşenler

| Bileşen | Kural |
|---|---|
| Ana buton | `ink` zemin, beyaz yazı, `full`, 44/50/52px. Bir bölümde en fazla bir tane |
| İkincil buton | Beyaz zemin, 1px `line`, `ink` yazı |
| Koyu zeminde buton | Beyaz ya da `accent` zemin, `ink` yazı |
| Yıkıcı buton | Beyaz zemin, `danger-ink` yazı |
| Input | 50px, `md`, 1px `line`, üstünde görünür etiket. Placeholder etiketin yerini tutmaz |
| Kart | Beyaz, `lg`, 20–28px iç boşluk, varsayılan gölgesiz |
| Sekme | `track` zemin, 4px iç boşluk, seçili olan beyaz ve `shadow-tab` |
| Site menüsü | Beyaz hap; aktif sayfa `ink` zemin, beyaz yazı |
| İkon | Satır içi SVG, 24 viewBox, `currentColor`, 1.8–2.2 çizgi, yuvarlak uç. Tasarımdaki path'leri kullan |

Ortak parçaları (`Button`, `Input`, `Card`, `Tabs`, `Logo`, `SiteHeader`, `SiteFooter`) bir kez yaz; sayfalarda kopyalama.

**Hareket:** 0,3–0,45 sn, `cubic-bezier(.2,.7,.2,1)`, 10–14px yukarı kayarak belirme. Yalnızca `transform` ve `opacity`. `prefers-reduced-motion` açıksa hepsi kapanır.
