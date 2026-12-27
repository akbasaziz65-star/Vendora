# Vendora mobil

Android uygulaması. Mağazada yok, APK olarak kurulur. Plan ve kararlar: [PLAN.md](PLAN.md)

## Geliştirme

```sh
npm ci && (cd .. && npm ci)
cp .env.example .env.local   # iki Supabase değerini doldur
npx vite
```

`http://localhost:5173/?demo` tasarımdaki mağazayı, `?demo&ekran=queue` tek bir ekranı, `?demo&cikis` girişi, `?demo&bos` yeni açılmış boş hesabı açar.
Demo yalnız geliştirme sunucusunda vardır. Tasarım boyunda ekran görüntüsü: `scripts/shot.mjs`.

## APK

Gerekenler: Node 24, JDK 21, Android SDK (`platforms;android-37.0`, `build-tools;37.0.0`) ve `android/local.properties` içinde `sdk.dir`.

1. `android/app/build.gradle` içinde `versionCode` değerini bir artır. Artmazsa telefon güncellemeyi kurmaz.
2. İmza dosyaları `vendora-release.jks` ve `keystore.properties` repoda **yoktur**. `keystore.properties` içindeki `storeFile`
   anahtarın tam yolunu göstermeli.
3. Derle:

```sh
npm run build && npx cap sync android
cd android && VENDORA_KEYSTORE_PROPERTIES=/tam/yol/keystore.properties ./gradlew assembleRelease
```

Çıktı: `android/app/build/outputs/apk/release/app-release.apk`. Başka bir anahtarla imzalanan sürüm eskisinin üstüne kurulmaz.

## Web sitesine bağlı olanlar

Fotoğraftan ilan ve sohbet yanıtları sitedeki `/api/mobile/ilan` ve `/api/mobile/sohbet` uçlarından gelir
([API.md](../docs/API.md)). Site bu uçlarla yayınlanmadan ikisi çalışmaz.
