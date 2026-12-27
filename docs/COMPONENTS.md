# Vendora bileşenleri

Yeni bir buton, alan, kart, sekme veya site parçası yazmadan önce buradakileri kullan. Renk ve ölçüler [DESIGN.md](DESIGN.md), temel hareket kuralları [motion.css](../app/motion.css) dosyasındadır.

**Durum:** Kod yazıldı, tarayıcıda ve derlemede henüz test edilmedi.

Ortak kurallar:

- Bileşenler native HTML özelliklerini ve `ref` değerini kabul eder.
- `className` yerleşim içindir (`mt-5`, `w-full`). Renk, yükseklik ve köşe için varyant kullan. Çakışan sınıflarda hangisinin kazanacağı garanti değildir.
- İkonlar satır içi SVG olarak verilir: 24 viewBox, `currentColor`, `aria-hidden="true"`. Boyutu bileşen ayarlar.
- Azaltılmış hareket tercihi `app/motion.css` içinde ele alınır, ayrıca kod gerekmez.

| Bileşen | Import | Tür |
|---|---|---|
| Button, ButtonLink | `@/components/ui/Button` | Server uyumlu |
| SectionLink | `@/components/ui/SectionLink` | Client |
| Input | `@/components/ui/Input` | Server uyumlu |
| PasswordInput | `@/components/ui/PasswordInput` | Client |
| Checkbox | `@/components/ui/Checkbox` | Server uyumlu |
| Card ve parçaları | `@/components/ui/Card` | Server uyumlu |
| Tabs ve parçaları | `@/components/ui/Tabs` | Client |
| Logo, LogoLink | `@/components/site/Logo` | Server uyumlu |
| AccountLogoLink | `@/components/site/AccountLogoLink` | Client |
| SiteHeader | `@/components/site/SiteHeader` | Server uyumlu |
| SiteFooter | `@/components/site/SiteFooter` | Server uyumlu |
| Hero ve parçaları | `@/components/marketing/Hero` | Server uyumlu |
| ServicesSection | `@/components/marketing/ServicesSection` | Server uyumlu |
| ServicesAccordion | `@/components/marketing/ServicesAccordion` | Client |
| ServiceBadge | `@/components/marketing/ServiceBadge` | Server uyumlu |
| HowItWorksSection | `@/components/marketing/HowItWorksSection` | Server uyumlu |
| IconTile | `@/components/marketing/IconTile` | Server uyumlu |
| OrderNumber | `@/components/marketing/OrderNumber` | Server uyumlu |
| FinalCTA | `@/components/marketing/FinalCTA` | Server uyumlu |
| FooterMotion | `@/components/marketing/FooterMotion` | Client |
| WaveText | `@/components/marketing/WaveText` | Client |
| ArrowPair | `@/components/marketing/ArrowPair` | Server uyumlu |
| SignupEmailForm | `@/components/marketing/SignupEmailForm` | Client |
| Reveal | `@/components/marketing/Reveal` | Client |
| Tanıtım ikonları | `@/components/marketing/icons` | Server uyumlu |
| AuthShell, AuthVisual | `@/components/auth/` | Server uyumlu |
| AuthNavigation, LoginForm, SignupForm, AuthNotice | `@/components/auth/` | Client |
| PageMain, PageHeading, SectionHeading, PointCards, PageCTA, FAQSection | `@/components/product-pages/shared/` | Server uyumlu |
| FAQAccordion, SignupWaveLink, ServicesGrid, StepDemo, WorkFlow, PlanStage, PlanLink, TableLight | `@/components/product-pages/` | Client |

Server uyumlu bileşene `onClick`, `onChange` gibi bir işlev ya da `loading` vereceksen onu bir Client Component içinde kullan.

## Button ve ButtonLink

`Button` işlem yapar, `ButtonLink` başka sayfaya veya bölüme götürür. Görünümleri aynıdır.

| Prop | Tip | Varsayılan | Açıklama |
|---|---|---|---|
| `variant` | `primary`, `secondary`, `accent`, `onDark`, `destructive` | `primary` | `accent` ve `onDark` koyu zemin içindir |
| `size` | `sm`, `md`, `lg` | `md` | En az 44, 50, 52 px yükseklik |
| `fullWidth` | `boolean` | `false` | |
| `leadingIcon`, `trailingIcon` | `ReactNode` | | |
| `iconMotion` | `forward`, `out` | | Sondaki oku hover'da 2 px oynatır |
| `iconOnly` | `boolean` | `false` | `true` ise `aria-label` zorunlu, `children` ikondur |
| `loading` | `boolean` | `false` | Yalnız `Button` |
| `loadingLabel` | `string` | `"Yükleniyor"` | Yalnız `Button`, erişilebilir ada eklenir |
| `type` | native | `"button"` | Yalnız `Button`, form için `submit` yaz |

`ButtonLink` ayrıca `next/link` özelliklerini alır, `href` zorunludur.

```tsx
<ButtonLink href="/kayit" trailingIcon={<ArrowIcon />} iconMotion="forward">
  Ücretsiz başla
</ButtonLink>

<Button type="submit" size="lg" fullWidth loading={pending}>
  Giriş yap
</Button>

<Button iconOnly aria-label="Taslağı sil" variant="destructive">
  <TrashIcon />
</Button>
```

- **Hareket:** Hover'da 2 px yükselir ve gölge belirir, basınca %2 küçülür. Yüklenirken metin ile dönen simge opaklıkla yer değiştirir.
- **Erişilebilirlik:** `loading`, `aria-disabled` ve `aria-busy` kullanır. Tıklama ve form gönderimi engellenir, klavye odağı kaybolmaz. Sonucu formda ayrıca `role="status"` ile duyur.
- **Metin:** Uzun metin satır atlar, buton yüksekliği büyür.

Yanlış kullanım:

```tsx
<Button onClick={() => router.push("/fiyatlar")}>Fiyatlar</Button> // ButtonLink kullan
<Link href="/kayit"><Button>Başla</Button></Link>                 // iç içe etkileşim
```

Bir bölümde en fazla bir `primary` buton olsun.

## SectionLink

Aynı sayfadaki bir bölüme götüren `ButtonLink`. Aynı özellikleri alır, `href` değeri `#` ile başlar. Hedef bölüme `id` ve `tabIndex={-1}` ver.

```tsx
<SectionLink href="#nasil-calisir" variant="secondary">
  Nasıl çalışır
</SectionLink>

<section
  id="nasil-calisir"
  tabIndex={-1}
  className="container-page shadow-none! outline-none!"
>
```

- **Kaydırma:** Next.js'in kendi bölüm geçişidir, ayrı bir kaydırma kodu yoktur. Yumuşaklık `motion.css` içindeki `scroll-behavior`, hedefin üstündeki 24 px `globals.css` içindeki `scroll-padding-block` ile gelir. Azaltılmış harekette sayfa doğrudan bölüme geçer.
- **Adres:** Bölüm adı adrese yazılır, geri tuşu önceki yere döner.
- **Klavye:** Odak da bölüme taşınır, sonraki Tab oradan devam eder. Next.js bunu kendisi yapmaz. Bütün bölümün çevresinde halka çıkmasın diye örnekteki son iki sınıf verilir.

Yanlış kullanım: düz `<a href="#…">` yazmak. Next.js onun geçmiş kaydını tanımaz, başka sayfadan geri dönüldüğünde ekran değişmez.

## Input ve PasswordInput

| Prop | Tip | Varsayılan | Açıklama |
|---|---|---|---|
| `label` | `string` | zorunlu | Her zaman görünür |
| `type` | `text`, `email`, `password`, `search` | `text` | `PasswordInput` içinde yok |
| `helperText` | `string` | | Hata varken de görünür |
| `error` | `string` | | Sorunu ve düzeltme yolunu yaz |
| `leadingIcon` | `ReactNode` | | Süs amaçlı |
| `trailingAction` | `ReactNode` | | 44 px kontrol, `PasswordInput` içinde yok |
| `labelAction` | `ReactNode` | | Etiket satırının sağı |
| `className` | `string` | | Input'a değil tüm alana uygulanır |

`required`, `disabled`, `readOnly`, `autoComplete`, `inputMode`, `value`, `defaultValue`, `onChange`, `name` ve `ref` input öğesine geçer. `id` verilmezse kendiliğinden üretilir.

```tsx
<Input
  ref={emailRef}
  id="email"
  type="email"
  label="E-posta"
  autoComplete="email"
  placeholder="ornek@magazan.com"
  required
  error={errors.email}
/>

<PasswordInput
  id="password"
  label="Şifre"
  autoComplete="new-password"
  helperText="En az 8 karakter."
  required
/>
```

- **Hareket:** Kenarlık ve 3 px odak halkası beklemeden görünür. Baştaki ikon opaklıkla, hata metni 12 px aşağıdan belirir. Göz ikonları yer değiştirir. Alan sallanmaz.
- **Erişilebilirlik:** Hata, `aria-invalid` ve `aria-describedby` ile bağlanır, önce hata sonra yardımcı metin okunur. Gönderimde ilk hatalı alana `ref` ile odaklan. Kendi mesajlarını gösteriyorsan forma `noValidate` ekle.
- **Boyut:** Yazı dokunmatikte 16 px, farede 15 px'tir.
- **Gizlilik:** Şifre saklanmaz ve loglanmaz. Hesap formlarında alana `name` verme, JavaScript yüklenmeden gönderilen form böylece değer taşımaz.

Yanlış kullanım: etiketi yalnızca `placeholder` ile vermek, `error="Geçersiz"` gibi yol göstermeyen mesaj yazmak.

## Checkbox

Native `checkbox` ve etiketi. Dokunma alanı en az 44 px yüksekliktedir ve etiketi kapsar.

| Prop | Tip | Varsayılan | Açıklama |
|---|---|---|---|
| `label` | `string` | zorunlu | |
| `helperText` | `string` | | Etiketin altında görünür |
| `error` | `string` | | Ne yapılacağını yaz |
| `className` | `string` | | Bütün alana uygulanır |

```tsx
<Checkbox id="remember" label="Beni hatırla" />
```

Diğer native özellikler ve `ref` input öğesine geçer. İşaret opaklık ve küçük bir büyümeyle belirir, basınca kutu %5 küçülür. Kutu 8 px köşeyle dengeli dursun diye tasarımdaki 18 yerine 24 px'tir.

## Card

| Prop | Tip | Varsayılan | Açıklama |
|---|---|---|---|
| `variant` | `default`, `dark`, `outlined`, `elevated` | `default` | `default` gölgesizdir |
| `padding` | `none`, `sm`, `md` | `md` | `sm` 20 px, `md` mobilde 20, 768 px'ten sonra 28 px |
| `as` | `div`, `article`, `section`, `li` | `div` | |
| `interactive` | `boolean` | `false` | İçinde bir `CardAction` gerekir |

| Parça | Görev |
|---|---|
| `CardHeader` | Üst satır: solda ikon veya başlık, sağda numara veya kontrol |
| `CardTitle` | 19 px başlık, `as` ile `h2`, `h3` (varsayılan), `h4` |
| `CardDescription` | Açıklama, koyu kartta rengi kendiliğinden açılır |
| `CardContent` | Serbest içerik, boş yüksekliği doldurur |
| `CardFooter` | Alt eylemler, aynı sıradaki kartlarda hizalı kalır |
| `CardAction` | Tıklanabilir kartın tek eylemi. `href` varsa link, yoksa buton |

```tsx
<Card>
  <CardHeader>
    <CardTitle>Bu ayki kullanım</CardTitle>
    <span className="text-xs text-muted">Örnek</span>
  </CardHeader>
  <CardDescription>Fotoğraftan ilan: 36 / 100</CardDescription>
  <CardFooter>
    <ButtonLink href="/fiyatlar" size="sm" variant="secondary">
      Paketleri gör
    </ButtonLink>
  </CardFooter>
</Card>

<Card interactive variant="outlined">
  <CardTitle>
    <CardAction href="/hizmetler">Fotoğraftan ürün ilanı</CardAction>
  </CardTitle>
  <CardDescription>Fotoğrafı yükle, taslak hazır.</CardDescription>
</Card>
```

Giriş hareketi isteğe bağlıdır ve kapsayıcıdan açılır:

```tsx
<div className="stagger grid gap-4 md:grid-cols-3">
  <Card className="animate-fade-up">…</Card>
  <Card className="animate-fade-up">…</Card>
</div>
```

- **Hareket:** Düz kart hareket etmez. `interactive` kart 2 px yükselir, gölgesi belirir, basınca %1 küçülür.
- **Erişilebilirlik:** Tıklama alanı ve odak halkası bütün kartı kaplar, okunan ad yalnızca başlıktır.

Yanlış kullanım: `Card` öğesine `onClick` vermek, `interactive` kartın içine ikinci bir buton koymak, `CardAction` olmadan `interactive` kullanmak, koyu kartın içine açık kart yerleştirmek.

## Tabs

Aynı sayfadaki panelleri değiştirir. Sayfalar arası gezinme için link kullan.

| Bileşen | Prop | Tip | Açıklama |
|---|---|---|---|
| `Tabs` | `defaultValue` | `string` | Kontrolsüz kullanımda zorunlu |
| `Tabs` | `value`, `onValueChange` | `string`, `(value) => void` | Kontrollü kullanımda ikisi de zorunlu |
| `TabList` | `aria-label` | `string` | Zorunlu |
| `TabList` | `fullWidth` | `boolean` | Eşit genişlikte sekmeler, varsayılan `false` |
| `Tab` | `value`, `disabled` | `string`, `boolean` | `value` her sekmede benzersiz olsun |
| `TabPanels` | | | Panelleri aynı alanda üst üste tutar |
| `TabPanel` | `value` | `string` | İlgili sekmeyle aynı değer |

```tsx
<Tabs defaultValue="samimi">
  <TabList aria-label="Cevap tonu">
    <Tab value="samimi">Samimi</Tab>
    <Tab value="resmi">Resmi</Tab>
  </TabList>
  <TabPanels className="mt-5">
    <TabPanel value="samimi">Merhaba Selin, kupamız makinede yıkanır.</TabPanel>
    <TabPanel value="resmi">Merhaba Selin Hanım, kupamız makinede yıkanabilir.</TabPanel>
  </TabPanels>
</Tabs>
```

- **Hareket:** Beyaz gösterge eski sekmeden yenisine kayar. Hareket sırasında yeni seçim yapılırsa bulunduğu yerden devam eder. Paneller çapraz geçiş yapar, alan en uzun panelin yüksekliğinde kalır.
- **Klavye:** Sol ve sağ ok, Home ve End hem odağı hem seçimi taşır. Pasif sekmeler atlanır. Tab tuşu seçili sekmeden panele geçer.
- **Erişilebilirlik:** Kapalı paneller `inert` olur. Odak kapanan paneldeyse seçili sekmeye taşınır.
- **Dar ekran:** Sığmayan sekmeler alt satıra geçer, yatay kaydırma oluşmaz.

Yanlış kullanım: sekmeyi site menüsü yapmak, karşılığı olmayan veya pasif bir `defaultValue` vermek, bir `Tab` için `TabPanel` yazmamak.

## Logo ve LogoLink

`Logo` yalnızca işarettir, link değildir. Ana sayfaya giden logo için `LogoLink` kullan. Panelin dışındaki sayfaların üst satırında `AccountLogoLink` vardır: hesap açıksa `/panel`, değilse ana sayfa açılır.

| Prop | Tip | Varsayılan | Açıklama |
|---|---|---|---|
| `variant` | `full`, `symbol` | `full` | Yalnız `Logo` |
| `tone` | `ink`, `light`, `mono` | `ink` | Açık zeminde `ink`, koyu zeminde `light`, mavi zeminde `mono` |
| `size` | `sm`, `md` | `md` | `md` header ve formlar, `sm` alt bilgi ve kart içi |
| `href` | `Link` ile aynı | `/` | Yalnız `LogoLink`. Bulunduğu alanın ana ekranı. Verirsen `aria-label` de yaz |

```tsx
<LogoLink />                          // açık panel
<LogoLink tone="light" size="sm" />   // koyu kabuk
<LogoLink href={panelRoutes.overview} aria-label="Vendora panel ana ekranı" />
<AccountLogoLink />                   // üst satır, href dışında LogoLink ile aynı
<Logo variant="symbol" />             // "Vendora" olarak okunur
<Logo variant="symbol" aria-hidden /> // yanında ad yazıyorsa
```

- **Çizim:** 24 × 22 viewBox içinde iki düz path. Gövde `currentColor`, sol uç `accent`. `mono` ucu da gövde rengine alır.
- **Hareket:** `LogoLink` hover'da yalnız sembolü 1 px kaldırır ve %5 büyütür, basınca link %2 küçülür.
- **Erişilebilirlik:** Yazı görünürken sembol okunmaz. `LogoLink` adı "Vendora ana sayfa", dokunma alanı 44 px. `AccountLogoLink` panele giderken adı "Vendora panel ana ekranı" olur.
- **Açık hesap:** `AccountLogoLink` bunu `vendora-signed-in` çerezinden anlar, ayrıntısı [AUTH.md](AUTH.md) içinde. Sayfa hep ana sayfa bağlantısıyla gelir, JavaScript çalışınca değişir.
- **Alt bilgi:** Oradaki logo `LogoLink` olarak kalmalı. `FooterMotion` onu `a[href="/"]` ile bulur, adres değişirse hareketi bozulur.
- **Sekme ikonları:** `app/icon.svg`, `app/favicon.ico` (16, 32, 48 px) ve `app/apple-icon.png` (180 px). Next.js bunları kendiliğinden bağlar. İşaret küçük boy için kalınlaştırılmış ayrı bir çizimdir.

Yanlış kullanım: `<Link><LogoLink /></Link>`, "Vendora" yazısını büyük veya küçük harfe çevirmek.

## Navigasyon verisi

Site bağlantılarının tek kaynağı `components/site/navigation.ts` dosyasıdır.

| Export | İçerik |
|---|---|
| `mainNavigation` | Hizmetler, Nasıl çalışır, Fiyatlar |
| `servicesItem`, `loginItem`, `signupItem` | Tek tek Hizmetler, Giriş yap, Ücretsiz başla |
| `authNavigation` | Hesap sayfalarındaki Giriş yap ve Kayıt ol |
| `footerNavigation` | Gizlilik, Kullanım koşulları, KVKK, İletişim |
| `authFooterNavigation` | Hesap sayfalarındaki Gizlilik ve Yardım |

Alt bilgi öğelerinde `href` isteğe bağlıdır. Adres yokken öğe düz metin olur. Gerçek adres gelince yalnızca veriye ekle, öğe linke dönüşür:

```ts
{ label: "Gizlilik", href: "/gizlilik" }
```

## SiteHeader

| Prop | Tip | Varsayılan | Açıklama |
|---|---|---|---|
| `entrance` | `boolean` | `false` | Yüklemede bir kez oynar: logo ve eylemler üst kenarlarından sallanarak iner, menü ortasından açılır |

Native `header` özelliklerini, `className` ve `ref` değerini alır. Kendisi Server Component'tir, tarayıcıda yalnız `AccountLogoLink`, `SiteNavigation`, `MobileNavigation` ve `HeaderStroke` çalışır. Bunları ayrıca import etmen gerekmez.

| Genişlik | Görünüm |
|---|---|
| 384 px altı | Logo ve menü butonu. Ücretsiz başla menünün içinde |
| 384–1023 px | Logo, Ücretsiz başla ve menü butonu |
| 1024 px ve üstü (`lg`) | Logo, ortada hap menü, Giriş yap ve Ücretsiz başla |

- **Orta hizalama:** Dış iki kolon eşittir, menü logo ve eylemlerin genişliğinden etkilenmez.
- **Aktif sayfa:** Adres birebir eşleşince `aria-current="page"` alır. Ana sayfada hiçbir öğe aktif değildir.
- **Hareket:** Header `app/(site)/layout.tsx` içindedir ve sayfa değişince yerinde kalır. Koyu gösterge eski sayfadan yenisine kayar, ana sayfadan gelince yerinde açılır. Sayfa değişince `liquidLens.ts` hapı hemen kalkar, yoksa iki koyu yüzey birbirini ters çevirir. Fareyle gezinirken `liquidLens.ts` ters renkli bir hapı linkler arasında akıtır: iki kenar ve yükseklik ayrı yaylardır, hedef değişince konum ve hız korunur.
- **Buton konturları:** Masaüstünde Giriş yap ve Ücretsiz başla hover'da çevresine bir çizgi çizer (`HeaderStroke`, hareketi `strokeMotion.ts`, geometrisi `capsule.ts`). Çizgi farenin girdiği kenardan başlar, tamamlanmışsa çıktığı kenara toplanır, yarıda kesilirse konumunu ve hızını koruyarak döner. Beyaz dolgu, yazı ve ok aynı ilerlemeden beslenir, bunlara ayrı hover geçişi ekleme.
- **JavaScript yokken:** Masaüstü menüsü çalışır, dar ekranda bağlantılar header altında listelenir.

### MobileNavigation

`SiteHeader` içinde, 1024 px altında çalışır. `className` menü butonuna uygulanır. Panel en yakın `relative` kapsayıcıya, yani header satırına göre konumlanır.

- **Açılış:** İki çizgi ortada birleşip X olur. Panel butonun olduğu köşeden sola ve aşağı açılır, linkler 50 ms arayla, eylemler en son gelir. Kapanışta panel aynı köşeye toplanır. Hareketler CSS geçişidir, yarıda kesilince bulunduğu yerden döner.
- **Kapanış:** Menü butonu, Escape, dışarı tıklama, link seçimi, sayfa değişimi, odağın menüden çıkması ve 1024 px üstüne geçiş. Escape ve link seçiminde odak menü butonuna döner.
- **Erişilebilirlik:** Butonun adı "Menü", durumu `aria-expanded` ile okunur. Kapalı panel `inert` olur. Odak hapsi ve kaydırma kilidi yoktur.

## SiteFooter

Zorunlu prop yok. Native `footer` özelliklerini alır. Açık panelin dışında, koyu kabuğun üstünde durur. Yan boşluğu kendi içindedir ve header ile aynı hizada başlar, ayrıca sarmalama. 768 px altında logo, bağlantılar ve telif alt alta gelir. Adresi olmayan öğelerde hover, imleç ve odak yoktur. Hiç link yokken `nav` öğesi de üretilmez.

Bütün tanıtım sayfalarında onu `FooterMotion` sarar: üst çizgi ortadan açılır, üzerindeki boncuk logoya düşüp V işaretinin mavi parçası olur. `SiteFooter` bu hareketi bilmez.

## Site iskeletini kurma

Bütün tanıtım sayfalarının iskeleti `app/(site)/layout.tsx` içindedir. Yeni bir tanıtım sayfasını `app/(site)/` altına koy ve yalnız `main` öğesini yaz. Klasör adındaki parantez adrese yansımaz:

```tsx
// app/(site)/layout.tsx
<>
  <div className="m-frame rounded-xl bg-ground">
    <SiteHeader entrance />
    {children} {/* sayfanın main öğesi */}
  </div>
  <FooterMotion>
    <SiteFooter />
  </FooterMotion>
</>
```

| Konu | Sorumlu |
|---|---|
| Koyu zemin | `html` öğesi, `globals.css` içinde hazır |
| 14 px dış boşluk, panel rengi ve köşesi | Sayfa veya layout |
| 1240 px genişlik ve yan boşluk | Header ve footer kendi içinde. Bölümlerde `container-page` kullan |
| Header dikey boşluğu | Header: 16 px, 1024 px'ten sonra 28 px |

- Panele `overflow-hidden` verme, mobil menüyü kırpar. Panele `transform` veya `isolate` gerekmez.
- Katmanlar: header `z-header` (20), menü açıkken `z-overlay` (30). Sayfadaki üst üste gelen kartlarda en fazla `z-raised` (10) kullan.
- Header şu an her tanıtım sayfasında ayrı kuruluyor, bu yüzden menüdeki gösterge sayfa değişince kaymaz, yeni yerinde belirir. Kayması için dört sayfa ortak bir layout'a taşınmalı, örneğin `app/(site)/layout.tsx`. Kök layout'a koyma, giriş ve kayıt sayfaları farklı bir kabuk kullanıyor.
- `entrance` ortak layout'ta yalnız ilk yüklemede oynar. Header her sayfada ayrı kuruluyorsa yalnız ana sayfada aç.

## Hero

Ana sayfanın ilk bölümü. Prop almaz. Tarayıcıda yalnız `HeroActions`, `HeroStage` ve `AnimatedSeal` çalışır, hiçbiri her karede React state güncellemez.

```tsx
import { Hero } from "@/components/marketing/Hero";

<main>
  <Hero />
</main>
```

| Parça | Görev | Prop |
|---|---|---|
| `Hero` | Başlık, açıklama, iki eylem, görsel ve köşe notları | Yok |
| `HeroVisual` | Satış kartı, dört küçük kart, çizgiler ve arka yüzeyler | Yok |
| `HeroHighlights` | "Fotoğraftan ilan taslağına" ve "Müşteri soruları" kartları | Yok |
| `SalesCard` | Örnek satış kartı | Native `figure` özellikleri |
| `SalesChart` | Yedi çubuklu örnek grafik | `className` |
| `FeatureCard` | Küçük bilgi kartı, tıklanmaz | `icon`, `tone` (`accent`, `success`, `warning`, `dark`), `title`, `text`, `className` |
| `HeroDecorations` | Yörünge çizgileri ve iki açık yüzey | Yok |
| `HeroSeal` | Dairesel yazı ve yıldız, `HeroDecorations.tsx` içinde | `className` |
| `icons.tsx` | Tasarımdaki ikonlar, 24 viewBox ve 2 birim çizgi | Native `svg` özellikleri, boyutu `className` ile ver |

**Veri.** `heroData.ts` içindedir. `features` dört küçük kartı, `sampleSales` satış kartını besler. Grafikteki `height` satış tutarı değil, en yüksek çubuğa göre yüzdedir ve tasarımdan ölçülmüştür. Bu değerleri "Örnek" etiketi olmadan kullanma.

**Kompozisyon.** Ölçüler `Hero.module.css` içindedir. Satış kartı sabit referanstır: küçük kartlar ve açık yüzeyler `--card` genişliğinden hesaplanır, bu yüzden tek değer bütün grubu ölçekler. Küçük kartların eğimi liste öğesinde `skewY` ile verilir.

| Genişlik | Yerleşim |
|---|---|
| 352 px altı | Satış kartı, altında tek sütun küçük kartlar. Çizgiler gizli |
| 352–767 px | Satış kartı, altında iki sütun küçük kartlar. Eylemler 480 px'ten sonra yan yana |
| 768–1023 px (`md`) | Küçük kartlar satış kartının çevresinde, iki büyük kart altta yan yana |
| 1024 px ve üstü (`lg`) | Tasarımdaki yerleşim. Büyük kartlar başlığın yanında, dairesel yazı ve köşe notları görünür |

Telefonda iki büyük kart gösterilmez, aynı özellikler küçük kartlarda vardır.

**Metin ve mühür.** Başlık ve açıklama ilk boyamada görünür. Başlıktaki kelimeler ve "biz taşıyalım." yalnızca 12 px yukarı kayar, açıklama hareket etmez. İlk buton yerine oturur, ikincisi onun arkasından çıkar (`HeroActions.module.css`). Köşe notları `.stage` öğesinin `data-phase` değerini izler, bu yüzden aynı kapsayıcıda ve ondan sonra gelmeli. `AnimatedSeal` harfleri gerçek genişliklerine göre dizer, yıldızın çarpışmaları `sealPhysics.ts` içindedir. Font veya boyut değişirse `advances` tablosunu yeniden ölç.

**Satış görseli.** `heroStageMotion.ts` görselin beşte biri görününce başlatır, ekrandan tamamen çıkınca başa sarar.

| Başlangıç | Öğe |
|---|---|
| 0 ms | Koyu kart |
| 350 ms | Çizgiler, sol üstten tek hızla |
| 550 ms | Arka yüzeyler kare gelir, 1250 ms'de uzamaya başlar |
| 1050–1650 ms | Dört kart, her biri 1600 ms sürer |
| 1700 ms | Sayaç, 2200 ms |
| 2000 ms | Çubuklar, vurgulu olan en son |
| Kart yerine oturunca | Tek salınım, en geç 7,2 sn'de durur |

**Hareket katmanları.** Her katman ayrı bir özellik kullanır, birbirini ezmez. Liste öğesi: `transform` yer ve çıkış, `translate` çıkış ve salınım. Kart: `transform` salınım, `rotate` fare eğimi, `scale` ve `translate` hover. Eğim, dönüşümlerden etkilenmeyen `offset*` ölçülerinden hesaplanır.

**Koyu kartın metni.** Beyaz kopya `data-text` özelliğinden gelir ve renk dalgasıyla aynı daireyle açılır, bu yüzden harfler tam dalganın kenarında renk değiştirir. Kopya ekran okuyucuya okunmaz.

**Koru.** "Soru asistanı" yazı parıltısı kullanıcının özel isteğidir, değiştirme. İki büyük karta dairesel invert ekleme. Bu hareketler yalnız ana sayfaya aittir, kuralları `.stage` ve `.highlight` altında tut, `SalesCard` ve `FeatureCard` giriş ekranında da kullanılır.

**CTA dalgası.** `WaveLayers` ve `waveHandlers` (`radialWave.ts`) koyu butona farenin girdiği yerden açılıp çıktığı yere kapanan ters yüzey verir. `FinalCTA` da aynı parçayı kullanır.

Hareketi azaltma tercihinde her şey son halinde görünür, sayaç, salınım, eğim, mercek ve yıldız çalışmaz.

**Erişilebilirlik.** Sayfanın tek `h1` başlığı buradadır. Satış kartı `figure` öğesidir ve örnek olduğu ekran okuyucuya da söylenir. Grafik tek bir görsel olarak okunur. Çizgiler, yıldız, dairesel yazı ve kişi şekilleri gizlidir.

**Tasarımdan bilinçli farklar.** "Canlı" yerine "Örnek", "Demoyu izle" yerine "Nasıl çalışır". Süre ve satış vaadi yerine "Fotoğraftan ilan taslağına" ve "Mağazana daha çok zaman". Bu ifadenin tamamı dairesel yazıya sığmadığı için orada "Daha çok zaman" yazar. Müşteri baş harfleri yerine anonim kişi şekilleri. Dairesel yazı 9,5 yerine 11 px. Gün adları çubuklara ortalı. "Soru asistanı" ikonu satış kartının altında kalmıyor.

**Yeniden kullanım.** Giriş ekranının görseli (PDF sayfa 14) aynı satış kartını, küçük kartları ve dairesel yazıyı kullanır. Düzeni `AuthVisual` içindedir.

## Ana sayfa bölümleri

Hero'dan sonra sırayla `ServicesSection`, `HowItWorksSection` ve `FinalCTA` gelir. Hiçbiri prop almaz. `HowItWorksSection` ve `FinalCTA` Server Component'tir, hareketleri ince istemci kabukları yürütür (`StepsStage`, `ClosingMotion`). `ServicesSection` istemcide çalışır.

Hero yalnız kendi alt boşluğunu taşır. Sonraki her bölüm kendi çizgisini ve üst boşluğunu getirir, yeni bir bölümde de aynı kalıbı kullan:

```tsx
<section aria-labelledby="…" className="container-page">
  <div className="border-t py-section">…</div>
</section>
```

`FinalCTA` istisnadır: önceki bölümün alt boşluğunu kullanır, çizgi eklemez ve panelin altında yan boşluk kadar yer bırakır.

## Hizmetler

Solda başlık, açıklama, `/hizmetler` bağlantısı ve açık hizmetin önizlemesi, sağda açılıp kapanan beş satır. Dar ekranda önizleme açık satırın içine girer.

| Dosya | Görev |
|---|---|
| `ServicesSection` | Bölümün tamamı. Prop almaz, seçimi ve ekran genişliğini bilir |
| `useSectionEntrance` | Giriş aşaması: `waiting`, `entering`, `ready`, `instant` |
| `ServicesAccordion`, `serviceMotion.ts` | Satırlar ve onları izleyen bütün hareket |
| `ServiceSymbol` | Numaranın yerine gelen, işini bir kez canlandıran ikon |
| `ServicePreview` | Önizleme kabuğu: `PreviewDeck` (yan kolon) ve `InlinePreview` (satır içi) |
| `service-previews/` | Beş sahne ve ortak parçaları (`Odometer`, `SneakerArt`) |
| `letterWave.ts` | İtalik başlıktaki harf dalgası |
| `ServiceBadge` | `status` değerini yazıyla söyler, rengi kendisi seçer |

`ServicesAccordion` seçimi kendisi tutmaz. `services`, `inline`, `openId`, `play` ve `onSelect` değerlerini `ServicesSection` verir.

**Veri.** `servicesData.ts` içindedir ve yalnız düz metin taşır.

| Alan | İçerik |
|---|---|
| `id` | Değişmeyen ad, `key` ve öğe kimliği için |
| `title` | Hizmet adı |
| `status` | `core` Çekirdek, `ai` Yapay zekâ, `soon` Yakında |
| `summary` | Tek başına anlaşılan bir cümle, satır kapalıyken de görünür |
| `description` | Açılınca görünen ayrıntı |
| `benefit` | Satıcının kazancı. Rakam ve vaat yazma |

`soon` henüz kullanılamayan özelliktir. Metinlerini hedef olarak yaz, çalışıyormuş gibi anlatma. Satırda onay işareti yerine saat ikonu çıkar.

**`/hizmetler` sayfası** aynı `services` dizisini ve `ServiceBadge` bileşenini kullanır. Bir hizmetin adını, durumunu, özetini veya kazancını değiştirmek iki sayfayı da günceller. İkon, adım ve karşılaştırmalar `id` ile eşleşen `serviceDetails.ts` dosyasındadır. Yeni bir hizmet eklersen oraya da yaz.

| Genişlik | Yerleşim |
|---|---|
| 352 px altı | Numara ve simge üstte, metin altlarında tam genişlikte |
| 352–1023 px | Numara, metin ve simge yan yana, bölüm başlığı listenin üstünde |
| 1024 px ve üstü (`lg`) | İki eşit kolon. Yer daralınca liste 480 px'te kalır, başlık kolonu küçülür |

Durum etiketi başlığın yanına sığmazsa alt satıra geçer.

- **Davranış:** Açık satır tek bir state değeridir. Yeni satır açılınca önceki kapanır, açık satıra yeniden basınca o da kapanır. Başlık, özet ve simgenin bulunduğu alanın tamamı tıklanır.
- **Satır hareketi:** Yüzey ve çizgi, ait oldukları satıra uzaklık olarak saklanır ve bu uzaklık yayla sıfıra iner. Satır büyüyünce aynı karede onlar da taşınır, hedef değişince konum ve hız korunur. Yeni bir satır hareketi gerekirse ayrı döngü açma, `serviceMotion.ts` içindeki `step` işlevine ekle. Satırdaki `--on`, `--px` ve `--py` değerleri başlık, etiket, numara ve butonun derinliğini verir.
- **Önizleme:** Her sahne 3,8–4,4 saniyelik saf CSS koreografisidir, zaman çizelgesi kendi CSS dosyasının başındadır. Temel stiller son karedir, keyframe yalnız başlangıcı anlatır. Kartın %35’i görününce başlar, ekrandan çıkınca son karesinde kalır. Seçim değişince eski kart durur ve geri çekilir, yenisi satır sırasının yönünden gelir, aynı anda en fazla iki kart vardır. Yeni sahne eklersen `ServicePreview.tsx` içindeki `scenes` dizisine yaz.
- **Örnek içerik:** "Örnek" ve "Yakında" etiketlerini kaldırma. İlan ve cevap taslak olarak biter, stok eşitleme planlanan özellik olarak anlatılır.
- **Giriş:** Bölüm ekranın yaklaşık beşte birini doldurunca bir kez oynar, ancak ekrandan tümüyle çıkınca sıfırlanır. Tıklama veya klavye odağı beklemeyi bitirir. Süreler `ServicesSection.module.css` başında yazılı.
- **Dar ekran:** Üstteki satır kapanırken basılan satır ekrandaki yerinde kalır (`serviceMotion.ts`). Kullanıcı kaydırırsa düzeltme bırakılır.
- **Erişilebilirlik:** Her başlık `h3` içinde gerçek bir butondur, `aria-expanded` ve `aria-controls` kullanır. Okunan ad hizmet adı ile durumudur. Kapalı ayrıntı odak almaz ve okunmaz. Numara ve simge gizlidir.
- **JavaScript yokken:** Bütün ayrıntılar açıktır, simge görünmez.
- **Tasarımdan bilinçli farklar:** PDF'nin 12. sayfasında satırların hepsi açık ve sağda yön oku var. Burada satırlar açılıp kapanır, simge 15. ve 18. sayfalardaki artı ile çarpıdır. "Ücretsiz dene" yerine "Hizmetlere göz at". Süre ve kazanç bildiren cümleler değişti, "her zaman" gibi mutlak onay sözleri çıkarıldı.

## Nasıl çalışır

Üç adımı sıralı liste olarak anlatır. Her kart tek bir bağlantıdır ve `/nasil-calisir` sayfasında kendi örneğini açar (`stepLinks`: `#magaza`, `#fotograf`, `#onay`). İçerik `HowItWorksSection.tsx` içindeki `steps` dizisindedir: `id`, `title`, `text`, `scene`.

Hero'daki "Nasıl çalışır" buraya gelir, bu yüzden `id="nasil-calisir"` değerini değiştirme. Menüdeki `/nasil-calisir` ayrı bir sayfadır.

| Dosya | Görev |
|---|---|
| `step-scenes/` | Üç çizim ve kendi hareketleri. Hepsi 320 × 176 birimlik alana çizilir |
| `stepsStory.ts` | Kartların ne zaman gelip hangi sırayla oynayacağı |
| `stepRopes.ts` | Kartları bağlayan ip ve boncuk |
| `stepHover.ts` | Eğim, yükselme ve kart kenarındaki ışık |
| `OrderNumber` | "01" biçiminde büyük serif numara. Süstür, okunmaz |

| Genişlik | Yerleşim |
|---|---|
| 640 px altı | Alt alta kartlar, çizim metnin üstünde. Boncuk karttan karta düşer |
| 640–1023 px | Alt alta kartlar, çizim metnin solunda |
| 1024 px ve üstü (`lg`) | Üç eşit kolon, boncuk yatay ilerler |

- **Hikâye:** Aynı kupa vitrinde durur, fotoğrafı çekilir, taslağa girer. Üç kart hemen görünür, yalnız sahneleri birbirini bekler. Önceki kart ekranda hiç görünmediyse kart beklemeden oynar.
- **Durumlar:** Kartın `data-step` değeri `waiting`, `enter`, `act`, `done` veya `still` olur. `data-echo` hover yanıtıdır, bir kez oynar ve fare erken ayrılsa da tamamlanır.
- **Yeni çizim eklerken:** Son hal öğenin kendi stilidir, keyframe yalnız başlangıcı taşır. İpin bağlandığı noktalar `stepRopes.ts` içindeki `outlets` ve `inlets` değerleridir, çizim değişirse onları da güncelle.
- **Anlam sınırı:** Mağaza çiziminde bağlantı kuruldu yazısı yoktur. Mührü "Sen" etiketli imleç basar, çünkü onayı satıcı verir.
- **Erişilebilirlik:** Sırayı `ol` anlatır, adım başlıkları `h3` öğesidir, çizimler `aria-hidden` taşır. Klavye odağı gelince bütün kartlar son haline geçer.
- **Tasarımdan bilinçli farklar:** Pazaryeri adları, bağlantılar doğrulanana kadar yazılmadı. "Son söz her zaman sende" yerine "Sen izin vermedikçe hiçbir şey yayınlanmaz". Büyük çizimler tasarımda yoktur.

## FinalCTA ve SignupEmailForm

`FinalCTA` sayfanın kayıt çağrısıdır: beyaz yüzey, başlık, açıklama ve e-posta formu. `SignupEmailForm` yalnız `className` alır, genişliğini sen verirsin.

```tsx
<SignupEmailForm className="mx-auto max-w-[30rem]" />
```

| Gönderilen değer | Sonuç |
|---|---|
| Boş | "E-posta adresini yaz." |
| Geçersiz adres | "Geçerli bir e-posta adresi yaz." |
| Geçerli adres | `/kayit` açılır |

- **Adres aktarılmaz:** Değer yalnız alanda durur. URL'ye, tarayıcı deposuna, çereze, konsola veya bir servise yazılmaz, kayıt sayfasına da taşınmaz. Alanın altındaki yazı bunu kullanıcıya söyler.
- **`name` değeri yoktur:** Bu bilinçli bir seçimdir, form JavaScript yüklenmeden gönderilse de adres URL'ye düşmez. Alana sonradan `name` verilmemeli.
- **Doğrulama:** Tarayıcının e-posta kuralı kullanılır, ayrı bir regex yoktur. Baştaki ve sondaki boşlukları da tarayıcı siler.
- **Erişilebilirlik:** Hata alanın altında çıkar ve odak alana gider. Enter ile gönderince odak zaten alandadır, hatayı bu durumda `role="status"` satırı okur. Yazmaya başlayınca hata kalkar.
- **Dar ekran:** 480 px altında buton alanın altına iner ve tam genişlik olur.
- **Kayıt sayfasıyla bağlantısı:** `/kayit` adresi boş formla açılır. Adresin hazır gelmesi istenirse yalnız bellekte taşınsın ve alanın altındaki yazı da değişsin.
- **Tasarımdan bilinçli farklar:** Hap biçimli alan yerine ortak `Input` ve görünür etiket. "Kurulum ücreti yok, istediğin zaman bırak" sözü doğrulanmadığı için kullanılmadı.
- **Çizimler:** `ClosingArt` zarfı ve paketi çizer, `closingScene.ts` formun olaylarını onlara bağlar. Form bu dosyaları bilmez ve hiçbir hareketi beklemez.
  - Zarf (`envelopeMotion.ts`): Kapak 140 dereceyi geçmeden mektup çıkmaz, mektup içeri girmeden kapak inmez. Hızlı odak değişiminde sıra bozulmaz.
  - Paket (`parcelMotion.ts`): Üç yüzü gerçek bir kutunun izdüşümüdür. Havadayken yer çekimiyle düşer, "Başla" üzerindeyken havada tutulur. Gölge hep yerde kalır.
  - Panel konturu (`panelStroke.ts`): Alana en yakın kenardan iki yöne çizilir, karşıda birleşir.
- **Çizimlerin bildiği:** Yalnız alanın boş ve geçerli olup olmadığı. Adresi okumaz, göstermez, saklamaz.
- **Dar panel:** İki çizim küçülüp başlığın üstüne geçer. Panel 816 px ve üstündeyken iki yanda durur.

## Reveal

İlk ekranın altındaki blokları görünüme girince bir kez belirtir. Kendisi hareket eklemez, üzerindeki ve içindeki `animate-*` sınıflarını o ana kadar bekletir. İçeriği Server Component kalabilir.

| Prop | Tip | Varsayılan | Açıklama |
|---|---|---|---|
| `as` | `div`, `li` | `div` | |
| `delay` | `50`, `100`, `150` | Yok | Blok görününce beklenecek ek süre, ms |

Diğer `div` özelliklerini de alır, `ref` almaz.

```tsx
<Reveal className="stagger">
  <p className="eyebrow animate-fade-up">Hizmetler</p>
  <h2 className="headline animate-fade-up text-section">…</h2>
</Reveal>

<ul>
  {services.map((service) => (
    <Reveal as="li" key={service.id} delay={50} className="animate-fade-up">
      …
    </Reveal>
  ))}
</ul>
```

- **Başlama anı:** Bloğun üst kenarı ekranın altından 64 px yukarı çıkınca başlar. Birlikte görünen bloklar 50 ms arayla sıralanır.
- **Bir kez oynar:** Blok görününce gözlem bırakılır. Bütün sayfa tek bir `IntersectionObserver` kullanır.
- **İçerik gizli kalmaz:** Sunucu blokları görünür gönderir, tarayıcı kodu yalnız ekranın altında kalanları bekletir. JavaScript veya `IntersectionObserver` yokken, azaltılmış harekette ve yazdırırken her şey görünür.
- **İçteki gecikme:** `--enter-delay` değeri bloktan içeri miras kalır. Sonradan açılan içeriğe `[--enter-delay:0ms]` ver.

Ana sayfa artık `Reveal` kullanmaz. Oradaki bölümler ekrandan tamamen çıkınca başa sarılır: Hizmetler `useSectionEntrance`, diğerleri `watchScene` ile çalışır. `watchScene` bloğa `data-scene` yazar (`waiting`, `playing`, `still`). Odak içerideyken hiçbir blok sıfırlanmaz.

Yanlış kullanım: uzun bir bölümün tamamını tek `Reveal` içine almak, ilk ekrandaki içerik için kullanmak. Orada `animate-*` sınıfı yeterlidir.

## Ürün sayfaları

`/hizmetler`, `/nasil-calisir` ve `/fiyatlar`. Bileşenler `components/product-pages/` altında: `shared/` üç sayfanın ortak parçaları, `services/`, `how-it-works/` ve `pricing/` sayfaların kendi parçaları.

```tsx
<PageMain>
  <div className="container-page pt-7 pb-section lg:pt-12">
    <PageHeading eyebrow="Hizmetler" title="Düz yarı," accent="italik yarı." lead="…" />
    {/* sayfanın etkileşimli bölümü */}
  </div>
  <section aria-labelledby="…" className="container-page">
    <div className="border-t py-section">…</div>
  </section>
  <PageCTA id="…" title="Düz yarı," accent="italik yarı." text="…">
    <SignupWaveLink />
  </PageCTA>
</PageMain>
```

### Ortak parçalar

| Bileşen | Prop | Açıklama |
|---|---|---|
| `PageMain` | `children` | Sayfanın `main` öğesi. Panel, header ve footer layout içindedir |
| `PageHeading` | `eyebrow`, `title`, `accent`, `lead`, `align` (`start`, `center`), `mark`, `accentClassName` | Sayfanın tek `h1` öğesi. `accent` italik yarıdır, `mark` altındaki çizimdir |
| `SectionHeading` | `id`, `eyebrow`, `title`, `accent`, `text` | Bölüm `h2` başlığı. Üst boşluğu `py-section` olan `border-t` bloğun ilk öğesi olmalı, ışık o çizgiden geçer |
| `PointCards` | `points`: `title`, `text`, `marker` | Üç bilgi kartı. `marker` numara veya ikon kutusu |
| `FAQSection` | `id`, `title`, `accent`, `items` | Solda başlık, sağda sorular |
| `FAQAccordion` | `items`: `id`, `question`, `answer` | Yalnız sorular. İlk soru açık başlar, aynı anda en fazla biri açıktır |
| `PageCTA` | `id`, `title`, `accent`, `text`, `tone` (`light`, `dark`), `children` | Son çağrı. Panel ilk bağlantıya tepki verir. `dark` üzerinde `onDark` buton kullan |
| `SignupWaveLink` | | Ana sayfadaki dalgalı "Ücretsiz başla" butonu |
| `ToggleIcon` | `open`, `size` (`sm`, `md`) | Çarpıya dönen artı. Kapsayan alana `group/toggle` ver |
| `IconBox` | `tone`, `className` | `IconTile` bileşeninin ek renkli hali: `soft`, `info`, `neutral` |
| `icons.tsx` | | Yalnız bu sayfaların ikonları, `marketing/icons.tsx` ile aynı aile |

- **`useKeepInPlace`:** Üstteki uzun bir panel kapanınca basılan başlık ekrandan kaçmasın diye sayfayı fark kadar kaydırır. Değişimden önce ve sonra birer konum okur, sürekli ölçüm yapmaz. Listeye `overflow-anchor: none` ver.
- **`enterDelay(ms)`:** Bir öğenin `animate-*` gecikmesini satır içi stil olarak verir.
- **Başlıklar:** Ana sayfadaki gibi kelimeler sırayla yükselir, italik yarı açılır, harfler farenin altında dalgalanır (`WaveText`). `h1` ilk kareden itibaren okunur. `h2` ekrandan çıkıp dönünce yeniden oynar.
- **SSS hareketi:** `faqMotion.ts`. Yerleşim hemen son halini alır, yalnız görünen kağıt taşınır. Bütün kenarlar aynı yayı kullandığı için satır aralıkları hareket sırasında değişmez. Hızlı basınca hareket bulunduğu yerden sürer.
- **Son çağrı:** `ctaMotion.ts`. Üst kenardan ipli bir yıldız iner ve sallanarak durur. İlk butona gelince panelin konturu butondan başlayıp çevreyi dolaşır.
- **`PointCards`:** Kartlar üst kenarlarından sırayla açılır. İşaretin karttan sonra yerleşmesi için gecikmesinde `--turn` değerini kullan.
- `IconBox` ve `ToggleIcon`, `components/marketing/` içindeki benzerlerinden ayrı yazıldı. O klasör başka bir çalışmaya ayrılmıştı, sonra birleştirilebilir.

### Hizmetler sayfası

`ServicesGrid` hizmet kartlarını, `ServicePanel` açık kartın içeriğini, `ServiceComparison` karşılaştırmayı çizer.

| Genişlik | Yerleşim |
|---|---|
| 768 px altı | Tek kolon. 640 px altında karşılaştırma hücreleri alt alta gelir ve etiketini kendi içinde gösterir |
| 768–1023 px | İki kolon, açık kart tam genişlik |
| 1024 px ve üstü | Üç kolon, açık kart tam genişlik |

- DOM ve klavye sırası hiç değişmez. Açık kartın üstünde kalan kartlar satırı boşluk bırakmadan paylaşır, altındakiler tasarımdaki üçlü düzende kalır.
- `soon` durumundaki hizmette başlık "Nasıl çalışacak" olur, onay işareti yerine saat çıkar ve "Bu hizmeti dene" görünmez.
- **Kart hareketi:** Yerleşim hemen son halini alır, `gridMotion.ts` yalnız görüneni taşır. Kartın dört kenarı ayrı birer yaydır, metin esnemez. Parçalar `data-part` ile bulunur. Kart başlığına yeni bir öğe eklersen sol kenarı izlemesi için `data-start`, sağ kenarı izlemesi için `data-end` ver.
- **Kapanış:** Kapanan ayrıntılar yerinde solar ve bu sırada `inert` olur. Karta yeniden basılırsa aynı hareket geri döner. Hareket sürerken odak ayrıntılara girerse kart anında son haline geçer.
- **Kontur:** `cardOutline.ts`. Hover'da açık mavi çizgi imlecin girdiği noktadan iki yana ilerler. Açık kartın koyu çizgisi düğmenin köşesinden başlar.
- **Sahneler:** `ServiceScene`, açık kartın çizimini kart her açıldığında bir kez oynatır. Hangi çizimin geleceğini `serviceDetails.ts` içindeki `motion` belirler. Her çizim `services/scenes/` altında kendi dosyasındadır ve üst üste duran `Layer` katmanlarından oluşur. Zaman çizelgesi CSS dosyasının başında yazar. Sahnelere yazı, rakam veya satış verisi ekleme.
- **`soon` sahnesi** plan gibi görünür: kesikli yol, saat, onay işareti yok. Hizmet açılmadan bunu değiştirme.
- **Bağlantı çizgisi:** Açık mavi çizgi adımlardan karşılaştırmaya geçer. 1024 px'ten sonra kolonların arasından iner ve her satırda bir düğümden geçer.

### Nasıl çalışır sayfası

`StepDemo` adımları ve önizlemeleri gösterir. Önizlemeler `steps` içinde hazır React öğesi olarak gelir ve Server Component kalır.

- **Yeni önizleme satırı:** Belirmesini istediğin öğeye `{...row(2)}` ver, sayı sıradır. İçindeki küçük işarete `data-settle=""` eklersen satırdan az sonra yerleşir.
- **Tutarlılık:** Bütün önizlemeler aynı hücrededir, yüksekliği en uzunu belirler. Panel ve satırlar geçişle belirir, hızlı seçimde bulunduğu yerden döner. Keyframe yalnız küçük vurgulardadır. Seçili olmayan önizleme `inert` olur.
- **Kupa:** `cupFlight.ts`, kupayı fotoğraf ile taslak arasında tek bir kopyayla uçurur. İki uç `data-cup` ile bulunur. Yön değişince kupa havada döner. Hareket sırasında asıl çizimler gizlidir, bu yüzden ekranda hep tek kupa vardır.
- **Tarama:** Çizim, ışık çizgisi ve ışık bandı aynı süreyle ve aynı özellikle kesilir. Süreyi `StepDemo.module.css` içindeki `--scan-start` ve `--scan-time` değerlerinden değiştir. Bir alanın ne zaman yazılacağını `--found` belirler.
- **Kelime kelime yazılan metin:** Metni `<Words>` içine koy. Boşluklar gerçek kaldığı için cümle normal okunur ve kopyalanır. Satıcı notunu yazan kalem `pencilMotion.ts` içindedir.
- **Klavye:** Dikey sekmelerdir. Ok tuşları, Home ve End çalışır. Kendiliğinden ilerlemez.
- **Örnek ekranlar:** Her birinde "Örnek" etiketi ve açıklama vardır, içlerinde buton yoktur. Pazaryeri adları yalnız `StorePreview.tsx` içindedir ve entegrasyon listesi değildir. Örnek ilan `sampleListing.ts` dosyasındadır.
- **`ProcessDiagram`:** 1024 px'ten sonra yatay, altında dikey. Şema görünüme girince iş altı adımdan bir kez geçer. `WorkFlow` bir adımı, önceki bittiğinde ve adım ekranda göründüğünde başlatır. Adımın işi ne kadar tuttuğu `takes` alanındadır (ms). CSS'te bir adımın süresini değiştirirsen bu değeri de güncelle.

### Fiyatlar sayfası

Bütün paket verisi `pricing/pricingData.ts` içindedir. Kartlar, karşılaştırma tablosu ve ücretsiz paket sorusu oradan okur.

| Değişiklik | Yer |
|---|---|
| Fiyat | Paketin `prices` değeri: `paid(aylık dolar)` |
| Limit veya özellik | `features` |
| Karttaki satırlar ve sırası | Paketin `highlights` dizisi |

- Yıllık fiyat 12 aylık tutardır, indirim içermez. Fiyatlar bilgi içindir, ödeme henüz açık değil.
- **`BillingPeriodSelector`:** İki gerçek radyo düğmesidir, seçimi tarayıcı tutar. Fiyatı `Pricing.module.css` değiştirir, bu yüzden seçici `styles.plans` içinde kalmalı. JavaScript olmadan da çalışır.
- **Dönem geçişi:** `PlanStage`, seçiciyi ve kartları `periodMotion.ts` dosyasına bağlar. Işık seçiciden ücretli kartlara gider, fiyat ışık varınca döner, ardından 12 ay göstergesi dolar veya boşalır. Fikir değişirse yoldaki ışık seçiciye geri döner. 1024 px altında çizgi yoktur, kartlar sırayla tepki verir. Fiyatı dönemle değişmeyen paket hareket etmez.
- **Kartlar:** 1024 px'ten sonra satırları `subgrid` ile ortaktır, fiyat, buton ve liste aynı hizada başlar. Bir karta altıncı satır ekleme. Işığın kart kenarındaki çizimi `absolute` olduğu için satır kaplamaz. 768–1023 px arasında liste sağ kolona geçer.
- **Kart eğimi:** `cardSwing.ts` yalnız fareyle çalışır. Kart dokunulan yerden hafifçe itilir ve düz konumuna döner. Yükselmez ve imleci değiştirmez, çünkü kartın kendisi tıklanmaz.
- **Tablo:** Gerçek `table` öğesidir. 768 px altında özellik adı satırın üstüne çıkar, paket adları üstte sabit kalır. Bilgi gizlenmez. `TableLight`, farenin altındaki satırı ve sütunu kayan iki ışıkla gösterir, yalnız süstür.
- Paket butonlarının hepsi `/kayit` sayfasını açar. Seçilen paket veya dönem taşınmaz.

### Tasarımdan bilinçli farklar

- "Onayın olmadan", "her zaman sende" gibi mutlak onay sözleri "Sen izin vermedikçe hiçbir şey yayınlanmaz" ile değişti. Zaman tasarrufu, diğer araçlar hakkında genelleme ve "ajan tarzını öğrenir" cümleleri kullanılmadı.
- Etsy satırındaki "Bağla" butonu durum etiketi oldu. İkinci ve üçüncü adımın tasarımı yok, birinciden türetildi.
- Ücretsiz paketin butonu beyaz. Tasarımda iki koyu buton var, DESIGN.md bir bölümde en fazla bir ana buton istiyor.
- Süreç şemasına ince çizgi eklendi, tasarımda yalnız ok var. Tablet ve mobil düzenlerin tasarımı yok.
- Açık hizmet kartındaki çizimler, bağlantı çizgisi ve 12 ay göstergesi tasarımda yok, hareket çalışmasında eklendi.
- Pazaryeri listesi, veri saklama, limit yenileme ve iptal sorularında henüz karar verilmediği açıkça yazıyor.

## Hesap sayfaları

`/giris` ve `/kayit` aynı kabuğu kullanır. Kabuk `app/(auth)/layout.tsx` içindedir. Sayfa değişince logo, başlık, seçici ve ürün görseli yerinde kalır, yalnız form yeniden kurulur. Yazılan şifre diğer sayfaya geçmez.

```tsx
// app/(auth)/giris/page.tsx
<AuthPage name="login">
  <LoginForm />
</AuthPage>
```

| Parça | Görev | Prop |
|---|---|---|
| `AuthShell` | Üst satır, başlık, seçici, alt bilgi ve görsel | `children` |
| `AuthStage` | İki sütun, `data-auth` ve hareketin bağlandığı öğe | `children`, `visual` |
| `AuthPage` | Sayfanın formunu sarar, geçişte sırasını bekler | `name` |
| `AuthHeading` | Tek `h1` ve açıklama. Metinler `authPages.ts` içinde | Yok |
| `AuthNavigation` | Giriş yap ve Kayıt ol seçicisi. Sekme değil, iki sayfa linki | `className` |
| `AuthSwitch` | Form altındaki "Hesabın yok mu?" satırı, `AuthNavigation.tsx` içinde | `question`, `href`, `className` |
| `LoginForm`, `SignupForm` | Formlar | Yok |
| `AuthNotice` | Hata veya başarı mesajı, gönder düğmesinin üstünde | `notice` |
| `NewPasswordForm` | `/yeni-sifre` formu. Bu ekran `app/(account)/layout.tsx` içindeki sade kabuğu kullanır | Yok |
| `AuthVisual` | Ana sayfa kartlarından kurulan görsel | `className` |

Tarayıcıda `AuthStage`, `AuthHeading`, `AuthNavigation`, `AuthPage` ve formlar çalışır, kalanı Server Component'tir.

### Form yazma

Kurallar `lib/authValidation.ts`, davranış `useAuthForm`, hizmet `lib/auth.ts` içindedir. Hizmetin girdileri ve sonuçları [API.md](API.md), kurulumu ve kararları [AUTH.md](AUTH.md) dosyasında.

```tsx
const rules = { email: validEmail }; // bileşenin dışında

const form = useAuthForm(rules);

<form noValidate onSubmit={handleSubmit} {...form.fieldEvents}>
  <Input id="email" type="email" label="E-posta" error={form.errors.email} />
  <AuthNotice notice={form.notice} />
  <Button type="submit" loading={form.pending === "signIn"}>Giriş yap</Button>
  <p role="status" className="sr-only">{form.announcement}</p>
</form>
```

- **Alan adı `id` ile verilir**, `AuthField` değerlerinden biridir. `name` yazma: JavaScript çalışmadan gönderilen form böylece değer taşımaz.
- `form.check(element)` bütün alanları, `form.check(element, "email")` yalnız birini doğrular. Hata varsa ilk hatalı alana gider ve `false` döner.
- `form.send(element, ad, istek)` bekleme ve sonuç durumunu yönetir, ikinci gönderimi engeller.
- **Doğrulama zamanı:** Form açılırken hata yoktur. Başka bir metin alanına geçince dolu alanlar, gönderince hepsi denetlenir. Yazarken yeni hata çıkmaz, düzelen alanın hatası kalkar.
- **Duyuru:** Odak hatalı alana giderse hatayı alan okur. Odak yerinde kalıyorsa gizli durum satırı okur. İkisi birlikte konuşmaz.

### Yerleşim ve hareket

| Genişlik | Yerleşim |
|---|---|
| 1023 px ve altı | Tek kolon, en fazla 410 px form. Görsel gizli |
| 1024 px ve üstü (`lg`) | Solda form, sağda görsel |

- Form ekrandan uzunsa sayfa doğal olarak kayar, görsel yanında sabit kalır.
- Formun üst boşluğu ekran yüksekliğine bağlıdır. Dikey ortalama yok, yoksa seçici iki sayfada farklı yerde dururdu.
- Görselin düzeni kendi genişliğine göre `AuthVisual.module.css` içinde değişir. 620 px altında küçük kartlarda ikon metnin üstüne çıkar. Dairesel yazı ve müşteri kartı yalnız yer varken görünür.
- İlk açılış sırası: başlık 0, açıklama 50, seçici 100, alanlar 150–230, ana eylem 280, yardımcı bağlantılar 320 ms. Bu girişler yalnız ilk ziyarette oynar.

### Sayfa geçişi

Tek bir sayı vardır: 0 giriş, 1 kayıt. Panel, form sütunu, kartlar, başlık, seçici ve mobil örtü bu sayıdan ve hızından çizilir. Yön değişince aynı hareket bulunduğu yerden döner.

1. Tıklama veya geri tuşu `crossing.ts` dosyasını başlatır ve `authGate.ts` içindeki kapıyı kapatır. Yeni sayfa hazırlanır ama ekrana gelmez, eski form yerinde kalır. Tıklamada adres de formla birlikte değişir.
2. Panel (mobilde örtü) formun tamamını kapatınca kapı açılır, React yeni formu yerleştirir. Formun kopyası veya görüntüsü alınmaz.
3. Sayfa gecikirse hareket formun önünde yavaşlayıp bekler. Kapı en geç 1,5 saniyede açılır.
4. Hareket bitince satır içi stiller silinir, yerleşimi yalnız CSS tutar. JavaScript yokken ve azaltılmış harekette sayfa doğrudan değişir.

| Dosya | Görev |
|---|---|
| `crossing.ts` | Süreler, yön değişimi, kapı, döngü |
| `panelMotion.ts` | 1024 px ve üstü: panel ile form sütununun yer değiştirmesi |
| `wipeMotion.ts` | 1023 px ve altı: formun üstünden geçen örtü |
| `elasticSheet.ts`, `sheetShape.ts`, `SheetArt.tsx` | Esneyen yüzey: kenar, köşe, ışık çizgisi |
| `deckMotion.ts`, `sealMotion.ts` | Kart destesi, satış kartı, çubuklar, katmanlar, yıldız |
| `titleMotion.ts`, `pillMotion.ts`, `rowsMotion.ts` | Başlık, seçici, form satırları |
| `fieldMotion.ts` | Alanlar arası odak halkası, şifre gözü |
| `lookMotion.ts` | Fareye göre derinlik, ilk açılıştaki sayaç |

- `data-crossing` geçiş sırasında kabukta durur: önce `moving`, sonra `settling`. `data-entered` ilk geçişten sonra kalıcıdır.
- Katmanlar `data-panel`, `data-stage` gibi adlarla bulunur. Bir öğede `transform` geçişin, `translate` ve `rotate` farenin, içteki öğe giriş animasyonunundur.
- Satır yer değişimi (hata çıkınca veya kalkınca) `rowsMotion.ts` ile yumuşar. Formun doğrudan çocuklarına kendi `transform` değerini verme.

**Erişilebilirlik.** Görsel ekran okuyucudan gizlidir. Başlığın diğer sayfaya ait satırı `aria-hidden` ve görünmezdir. Tarayıcının odak halkası anında çıkar, akan halka yalnız ona eklenir. Sayfa değişince Next.js yeni sayfa başlığını duyurur. Form altındaki geçiş linki sayfayla birlikte gittiği için odağı seçiciye taşır.

**Tasarımdan bilinçli farklar.** "Daha çok satış" yerine "Sana daha çok zaman". "Canlı" yerine "Örnek". Beni hatırla boş başlar. Gizlilik ve Yardım adresleri olmadığı için düz metin. Satış kartında gün adları var, çünkü ana sayfadaki kartın aynısı. Kayıt ve mobil ekranların tasarımı yok, giriş ekranından türetildi.

## Ortak hareket sınıfları

| Sınıf | Görev |
|---|---|
| `raise` | `lift` ve opaklıkla beliren gölge. 1 px kenarlık ister, saydam olabilir |
| `--press-scale` | `press` küçülme oranı, varsayılan 0.98 |
| `hover-fill` | Linkin arkasında opaklıkla beliren zemin, aktif sayfada çıkmaz. Rengi `--hover-fill`. Link veya kapsayıcısı `isolate` olmalı |
| `SlidingIndicator` | Tabs ve site menüsünün ortak kayan göstergesi, `components/ui/SlidingIndicator.tsx` |
| `useRouteIndicator` | Göstergeyi sayfa değişiminde kaydırır, `components/site/useRouteIndicator.ts`. Link listesi ortak bir layout'ta olmalı |
| `animate-spin` | Yalnızca yükleme simgesi |
| `stretched` | Link veya butonun alanını kartına yayar, `CardAction` kullanır |

## Yönetim paneli

Kabuk `app/(panel)/panel/layout.tsx`, parçalar `components/panel/`, veriler `lib/panel/` içindedir. Layout ve her sayfa `getSeller()` çağırır: oturum yoksa `/giris` açılır.

| Parça | Görevi |
|---|---|
| `PanelState` | Kayıtlı veri ve yoldaki değişiklikler. Değişiklik hemen görünür, kaydedilemezse geri döner. Her işlev kaydedilip kaydedilmediğini söyler: başarı mesajını ancak o zaman yaz |
| `PanelPage` | Genel bakış ve Vendora AI dışındaki sayfaların başlığı ve genişliği. Hesabın kendi verisinde `own` ver |
| `ChoiceBar` | Kayan göstergeli seçim. `filter` listeyi süzer, `setting` değer seçer |
| `SwitchRow`, `ProgressBar`, `Note`, `Outcome` | Açma düğmesi, kullanım çubuğu, not, işlem sonucu ve geri alma |
| `EmptyState`, `EmptyScene` | Boş liste ve çizimi. `scene` neyin eksik olduğunu anlatır (`empty/EmptyScene.tsx`). Çizim bir kez oynar, sonra yalnız fareye ve dokunuşa cevap verir. Başka yerde `EmptyScene` tek başına kullanılabilir, `size` ile küçülür |
| `AskTwice` | Geri alınamayan işlemden önceki soru. Kart `section` ve `relative isolate` olmalı. İki blok arasında açılan soru için `Question`, `DangerLine` ve `askBetween` |
| `FocusLine` | Odaklanan alanın kenarını basılan noktadan çizer. Alanları taşıyan `relative` kutunun son çocuğu olur. Odak halkası bundan bağımsızdır |
| `useGlide`, `announce` | Listede kalan satırları yeni yerine kaydırır, gidenleri bir kopyayla uğurlar. Satırlara `data-row`, listeye `relative` ver. Satır bir karar yüzünden değişecekse hemen önce `announce("approved")`, `"rejected"` ya da `"restored"` çağır |
| `useMark` | Onay kuyruğu ve sorularda seçili satırın çubuğunu kaydırır, ayrıntıya hangi yönden geleceğini söyler |
| `queue/` | Onay kuyruğu ve sorular. `useReview` seçme, düzenleme, onaylama, reddetme ve geri almayı ortak yürütür |
| `listings/`, `alerts/`, `summary/`, `assistant/`, `stores/`, `settings/` | Kendi sayfalarının parçaları |
| `plan/` | Paket sayfasının yükseltme bölümü. Ödeme kapalıdır, düğmeler yalnız bunu söyler, paketi değiştirmez |
| `PanelFrame` | Kenar çubuğu, daraltma ve açık yüzey. Tercih `vendora-sidebar` çerezinde durur. Logo Genel bakış'a gider, oradayken sayfayı yeniden istemez |
| `SidebarNavigation`, `navigation.ts` | Menü, sayaçlar ve bütün panel adresleri. Adresi başka yerde yazma |
| `HeaderActions` | Vendora AI, uyarılar ve hesap menüsü. `compact` yalnız baş harfleri gösterir |
| `PanelSearch` | Sayfadaki kayıtlarda arar, yazılan metni göndermez. Büyük küçük harf ve Türkçe harf farkını yok sayar. Liste kapanırken son sonuçlar yerinde kalır, ama odak alamaz |
| `SectionTitle`, `SampleLabel` | Bölüm başlığı. Örnek veri varsa `sample` ver |
| `SalesPanel` | Dönem seçimli satış istatistiği. Fareyle veya klavyeyle bakılan kanal (`look`) geçicidir, tıklanan kanal (`selected`) kalır |
| `OrderTable`, `RecentSales`, `TodayCards`, `Shortcuts` | Genel bakışın bölümleri |
| `Avatar`, `StatusBadge`, `OrderBadge` | Baş harfler ve durum etiketleri |

- **Veri** — Panel okumaları `lib/panel/queries.ts`, kayıtlar `lib/panel/actions.ts`, uzun ajan istekleri ve sohbet geçmişi `lib/panel/agentClient.ts` üzerinden yürür. Ayrıntılar [API.md](API.md#panel-verileri) dosyasında. Paket limitleri `lib/panel/limits.ts` ile fiyat sayfasının verisinden okunur.
- **İlanlar** — `usePanelWriter` yazma sırasını ve hata bilgisini panel açıkken sayfalar arasında korur. Tam yenilemede bu bellek sıfırlanır. İlan düzenleme ve Ayarlar, kaydedilmemiş değişiklikler için `useLeaveGuard` kullanır.
- **Biçim:** Tutar, tarih ve geçen süre `lib/panel/format.ts` ile yazılır.
- **Hareket:** Menü göstergesi `SlidingIndicator` ile çalışır. Kenar çubuğu daralınca yeni genişlik hemen uygulanır, yalnız yüzeyin kenarı kayar. Sayfaların ortak girişi ve Genel bakışın kendi hareketleri aşağıda.
- **Dar ekran:** `lg` altında menü bir düğmeyle açılır. Telefon tasarımı gelene kadar geçicidir.
- **Dürüst metin:** Yapay zekâ, pazaryeri, bildirim ve kalıcı kayıt henüz yok. İlgili düğmeler bunu söyler, gönderildi veya yayınlandı demez.
- **Toplu onay:** Ajanın emin olmadığı taslaklar her zaman satıcıda kalır.
- **Örnek veride PDF'den farklar:** En çok satan ürün her yerde kupa (42 adet). Etsy bağlı olmadığı için hiçbir ilan veya soruda geçmez. Hafta, bugün biten son 7 gündür.

### Panel sayfalarının ortak hareketleri

- **Giriş:** `PanelPage` başlığı ve sayfanın bloklarını sırayla getirir (`PanelPage.module.css`). Bir ızgaranın ya da listenin öğeleri tek tek gelsin istersen `data-cascade=""` ver. Bu bloklara ayrıca `animate-fade-up` ekleme.
- **Sonuç mesajı:** `Outcome` görünüp kaybolurken altındaki bloklar zıplamaz, kayarak yer açar (`makeRoom.ts`). Sayfa mesajla açılırsa hareket olmaz.
- **Rakamlar ve çubuklar:** Değişebilen sayılarda `Metric` kullan. `ProgressBar` yeni değere eskisinden akar.
- **Yay eğrisi:** `--spring` panelin kabuğunda tanımlıdır, yalnız küçük parçalarda kullan.
- **Bekleme halkası:** Menüdeki halka `useLinkStatus` ile çalışır, yalnız sayfa gerçekten beklenirken görünür.
- **Yön:** `PanelFrame` gidilen yönü `data-way` ile yazar. Yeni sayfanın başlığı ve blokları menüde aşağı inerken alttan, yukarı çıkarken üstten, ürüne girerken sağdan, dönerken soldan gelir. Geçiş hiçbir yerde sayfayı bekletmez.
- **Ürün fotoğrafı:** İlan kartı ile düzenleme sayfası arasında fotoğrafın bir kopyası uçar (`listings/photoTravel.ts`). Çerçeveye `data-photo-id` ve `data-photo-at` ver.
- **Durum metni:** Metni değişen düğmede `SwapLabel` kullan (`components/ui/`). İçindeki "…" canlı noktalara dönüşür, bu yüzden yalnız gerçekten süren işte yaz.
- **Bekleme sahneleri:** `listings/WritingScene` ve `assistant/Thinking` yalnız gerçek durumla başlar ve biter. İlerleme yüzdesi göstermezler, çünkü ne kadar kaldığı bilinmez. Onay işareti ancak kayıtlı taslak geldiğinde çıkar.
- **Azaltılmış hareket:** Hepsi kapanır, son görünüm hemen çıkar.

### Genel bakışın hareketleri

Çizimler ve hareket dosyaları `components/panel/overview/` içindedir. Yalnız /panel ekranı kullanır.

| Parça | Görevi |
|---|---|
| `Metric` | Basamakları dönen sayı. `value` biçimlenmiş metindir, `delay` ilk dönüşü geciktirir. Sayı değişince yalnız farklı basamaklar döner: artışta yukarı, azalışta aşağı |
| `SalesRing` | Satış halkası. `active` tutarı taşıyan kanal, `looked` o an bakılan kanal var mı. Biçim `ringShape.ts`, geçişler `ringMotion.ts` içinde |
| `RowGlow` | Bir listenin satırları arasında kayan tek ışık. Konumlu kutunun son çocuğu olur, satırları `rows` seçicisiyle bulur. Satırı tıklanabilir göstermez |
| `PaperStack`, `AgentOrbit` | Bekleyen taslaklar ve ajanın işleri. Kâğıtların yüzü taslağın türünden, uydular yapılan işlerden gelir. Sıfır olan işin uydusu yoktur |
| `LookBox` | İçindekiler fareye doğru dönebilsin diye `--look-x` ve `--look-y` değerlerini yazar |
| `createPose`, `watchPointer`, `watchVisits`, `untilEntrance` | Yayları CSS değişkenlerine yazar, farenin yerini söyler, çizimin ekrana girişini bildirir, kartın girişini bekletir |
| `signal`, `onSignal` | Kısayola bakılınca aynı konudaki karta haber verir. Yalnız görseldir, veri taşımaz |

- **Sıra:** Açılışın zaman çizelgesi `Overview.module.css` dosyasının başında. Yeni bir blok `--enter-delay` değerini oradan alır, içindekiler `calc(var(--enter-delay, 0ms) + …)` ile onu izler. Ekranın altındaki blokta `Reveal` kısa bir gecikme yazar.
- **İş bölümü:** React bitmiş görünümü ve `data-*` değerlerini yazar. Hareket dosyaları yalnız iki durumun arasını satır içi stillerle çizer ve durunca döngüyü kapatır. Fare kayarken React state'i değişmez, yalnız bakılan kanal değişince değişir.
- **Azaltılmış hareket:** Son görünüm hemen çıkar. Halka seçimi, satır ışığı ve sayılar çalışmaya devam eder, yalnız aradaki hareket olmaz.
