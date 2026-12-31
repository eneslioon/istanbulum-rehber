# İstanbul'um mobil uygulaması

İstanbul'um sitesinin iOS ve Android uygulaması: 266 mekan, 39 ilçe, yeşillenen harita, 17 rota, 22 etkinlik, rozetler, notlar ve fotoğraf günlüğü. Türkçe ve İngilizce, açık ve koyu tema. Hesap ve sunucu yok, her şey cihazda saklanır.

Expo SDK 58, React Native, Expo Router ve TypeScript ile yazıldı.

## Çalıştırma

```bash
npm install
npx expo start
```

`i` iOS simülatöründe açar; iPhone'da denemek için Expo Go ile QR kodu okut.

Android'de harita MapLibre kullanır ve Expo Go'da bulunmaz. Android için `npm run android` uygulamayı derleyip kurar (Android SDK gerekir).

## Kontroller

```bash
npm run typecheck && npm run lint && npm test
```

## Veri

Mekan, rota ve etkinliklerin kaynağı sitedeki `../data/*.js` dosyalarıdır. Orada bir şey değişince `npm run data` ile uygulama verisini yenile, `src/data` içini elle düzenleme. Yeni fotoğrafın küçültülmüş hâlini `assets/places/` içine koy.

## Klasörler

- `src/app`: ekranlar
- `src/features`: ekranlara ait bileşenler ve mantık
- `src/core`: veri, arama, depo, tema, rozetler
- `src/i18n`: Türkçe ve İngilizce metinler

## Harita

iOS'ta Apple Haritalar, Android'de MapLibre ile OpenFreeMap (OpenStreetMap verisi) ve Esri uydu görüntüsü kullanılır. İkisi de anahtar istemez.

## Yayından önce

- `app.json` içine iOS `bundleIdentifier` ekle.
- Android için kendi imza anahtarını oluştur; APK şu an deneme anahtarıyla imzalanıyor.
- `eas build` ile mağaza paketini üret.
