# Littlebirdbox — Kurumsal Hediye Atölyesi

React + Vite ile hazırlanmış, mobil öncelikli kurumsal hediye vitrini.

## Çalıştırma

```bash
npm install
npm run dev
```

Üretim derlemesi: `npm run build` → `npm run preview`

## Yapı

| Dosya | Görevi |
| --- | --- |
| `src/App.jsx` | Sayfa bölümleri ve etkileşimler (menü, filtre, teklif listesi, form) |
| `src/data.js` | Ürünler, kategoriler, süreç adımları, görsel tanımları |
| `src/styles.css` | Tasarım sistemi ve responsive kurallar |
| `public/images/` | Yerel, optimize edilmiş WebP görseller |
| `public/logo-dark.webp`, `public/logo-light.webp` | Marka yazı logosu (açık zeminde koyu, koyu zeminde krem). Orijinal PNG'ler `kaynak-gorseller/logo/` içinde |

## Özellikler
- Mobilde tam ekran menü, yatay kaydırmalı kategori çipleri, sabit "teklif listesi" çubuğu
- Kategori filtresi + arama, teklif listesi (tarayıcıda saklanır), yan çekmece
- Ürün detay penceresi: karta ya da başlığa tıklayınca açılır (mobilde alttan açılan sayfa). İçerik listesi, tahmini adet ve kişiselleştirme seçenekleri, benzer konseptler, `←` `→` ile ürünler arası geçiş. Seçimler teklif listesine, çekmeceye ve forma taşınır (`QTY_OPTIONS`, `EXTRAS` ve ürün `desc` / `items` alanları `src/data.js` içinde)
- Scroll animasyonları (`prefers-reduced-motion` desteği)
- Klavye erişimi, `Esc` ile kapatma, 44px dokunma alanları, `safe-area` desteği

## Görseller
Tüm fotoğraflar [Unsplash](https://unsplash.com) üzerinden ücretsiz lisansla alınmış, 4:5 / 3:2 / 4:3 oranlarında kırpılıp her biri 2–3 genişlikte (`-400`, `-640`, `-900` vb.) WebP olarak `public/images/` içine konmuştur. Tarayıcı `srcset` ile ekranına uygun boyutu seçer; böylece mobilde yalnızca küçük sürüm indirilir.

Tüm fotoğraflara ortak bir ton uygulanmıştır (doygunluk hafif düşük, sıcak ısı, mat siyahlar); böylece farklı kaynaklardan gelen görseller tek set gibi durur. Kendi fotoğraflarınızı eklerken de benzer bir tonlama yapmanız tutarlılığı korur.

Kendi ürün fotoğraflarınızı kullanmak için aynı isimlerle (`p-red-400.webp` gibi) dosyaları değiştirmeniz ya da `src/data.js` içindeki `img` alanlarını güncellemeniz yeterlidir.

## Yayına almadan önce
- `src/data.js` içindeki `CONTACT` (e-posta, telefon, şehir) örnek değerlerdir; gerçekleriyle değiştirin.
- Sosyal medya: `src/data.js` içindeki `SOCIALS` listesinde `href` boş olan hesap sitede gösterilmez. Adresi yazınca ikon görünür.
- İletişim formu: `.env.example` dosyasını `.env` olarak kopyalayıp `VITE_FORM_ENDPOINT` alanına bir form servisi adresi (Formspree, Getform vb.) yazın; mesajlar oraya gönderilir. Boş bırakılırsa form, ziyaretçinin e-posta uygulamasını hazır mesajla açar.
- Ürün adları ve açıklamaları örnek konseptlerdir.

## Docker ile çalıştırma
Yayın sürümü, `Dockerfile` ile derlenip nginx üzerinden sunulur (root olmayan kullanıcı, gzip, önbellek başlıkları).

```bash
docker compose up --build        # http://localhost:8080
# ya da
docker build -t littlebirdbox .
docker run -p 8080:10000 littlebirdbox
```

İletişim formu adresini gömmek için: `VITE_FORM_ENDPOINT=https://formspree.io/f/xxxx docker compose up --build`
(Bu değer derleme sırasında siteye yazılır; değişirse imaj yeniden derlenmelidir.)

## Render'da yayın
1. Kodu GitHub'a gönderin (`main` dalı).
2. Render → **New → Blueprint** → depoyu seçin. `render.yaml` servisi Docker ile kurar. (Elle kurarsanız: **New → Web Service**, Runtime: **Docker**.)
3. `VITE_FORM_ENDPOINT` alanına Formspree adresini girin. Render bu değeri derlemeye otomatik aktarır; değiştirirseniz yeniden dağıtım (deploy) gerekir.
4. `main` dalına her gönderimde site otomatik güncellenir.

Not: Render'ın ücretsiz web servisi, bir süre ziyaret almazsa uyur; ilk açılış birkaç on saniye sürebilir. Uyumayan, yine ücretsiz seçenek **Static Site**'tır (Build: `npm install && npm run build`, Publish: `dist`); Docker gerekmez.

## Yazı tipleri
- Başlıklar: **Bodoni Moda Regular** (italik vurgular Bodoni Moda Italic). Google Fonts'tan `index.html` üzerinden yüklenir, ek dosya gerekmez.
- Gövde ve küçük yazılar: **Nexa Regular**, gerektiğinde **Semi Bold**. Nexa ticari bir fonttur; kullanım lisansınızın web yayınını kapsadığından emin olun. `.woff2` dosyalarını `public/fonts/` içine koyun (adlar için `public/fonts/LUTFEN-OKUYUN.txt`) ve `src/styles.css` başındaki iki `url(...)` yorumunu açın. O zamana kadar Montserrat kullanılır, tasarım bozulmaz.
- Tanımlar `src/styles.css` başındaki `@font-face` blokları ve `--serif` / `--sans` değişkenlerindedir.
