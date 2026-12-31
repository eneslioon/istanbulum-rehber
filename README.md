# İstanbul'um — Cebindeki Şehir & Keşif Rehberi

İstanbul'un **39 ilçesini** kapsayan **266 seçkin mekan**, interaktif **Yeşillenen Harita**, **22 etkinlik**, **17 hazır rota**, **17 kaşif rozeti**, **Fotoğraf Albümü**, **Pratik Şehir Kiti**, **Boğaz Gecesi (Karanlık Mod)** ve tam **Türkçe / İngilizce (TR / EN)** dil desteği sunan modern şehir & keşif rehberi.

## Özellikler
- **266 Mekan & 39 İlçe:** İlçe, kategori, ücretsiz/Müzekart ve henüz gezmediklerim filtreleri + Türkçe/İngilizce arama.
- **Yeşillenen Harita (Leaflet + OpenStreetMap):** Gerçek 39 ilçe sınırları, gezilen yerlerin yeşillenmesi ve haritadan mekan detayına geçiş.
- **Etkinlikler & Hazır Rotalar:** 22 İstanbul etkinliği ve ilerleme çubuklu 17 kürasyonlu rota.
- **Kişiselleştirme & Albüm:** "Gezdim" işaretleme, not/puan, fotoğraf ekleme ve 10 üzerinden puanlama. Sunucu ve üyelik yoktur; tüm veriler yalnızca ziyaretçinin kendi tarayıcısında (localStorage) saklanır.
- **Çift Dilli & Mobil Uyumlu:** Tek tıkla TR/EN geçişi, Boğaz Gecesi koyu modu ve masaüstü/tablet/mobil tam uyumu.
- **Paylaşılabilir Bağlantılar:** `#map`, `#events` gibi sekme ve `#place/<mekan-id>` gibi mekan bağlantıları.

## GitHub Pages ile Yayınlama
1. Depo ayarlarından **Settings → Pages** bölümüne girin.
2. **Source** olarak **Deploy from a branch** → **main** / **/ (root)** seçip kaydedin.

`_config.yml`, mobil uygulama kaynağının (`mobile/`) siteyle birlikte yayınlanmasını engeller.

## Yerelde Çalıştırma
```
python3 -m http.server 8123
```
Ardından `http://localhost:8123` adresini açın. Kurulum veya derleme adımı yoktur.

## Klasörler
- `data/` — mekan, ilçe, etkinlik, rota ve İngilizce çeviri verileri
- `js/` — `store.js` (yerel kayıt), `i18n.js` (TR/EN), `map.js`, `ui.js`, `app.js`
- `assets/places/` — sitede kullanılan 800 piksellik mekan görselleri (`<mekan-id>.jpg`)
