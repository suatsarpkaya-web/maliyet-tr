# Maliyet-TR

[![CI](https://github.com/suatsarpkaya-web/istanbul-butce/actions/workflows/ci.yml/badge.svg)](https://github.com/suatsarpkaya-web/istanbul-butce/actions/workflows/ci.yml)

Maliyet-TR; inşaat, ev, malzeme, üretim ve benzeri işler için basit bir gelir-gider hesaplayıcısıdır. Kalem adlarını kullanıcı belirler; toplamlar, net fark, otomatik rapor ve grafik giriş sırasında güncellenir.

## Özellikler

- Gelir ve gider kalemlerini anında ekleme, düzenleme ve silme
- En az 5 gelir kalemi desteği; gelir ve gider listelerinde 30 kaleme kadar kullanım
- Kalem adı ve tutar üzerinden anlık toplam, net fark ve otomatik değerlendirme
- Gelir ve gider toplamlarını karşılaştıran grafik
- Kayıtları yalnızca bu tarayıcıya otomatik kaydetme
- Eski İstanbul Bütçe kayıtlarını yeni hesapla karıştırmayan ayrı kayıt alanı
- Mobil ve masaüstü ekranlara uyumlu sade arayüz

## Çalıştırma

Derleme veya paket kurulumu gerekmez. Projeyi klonladıktan sonra:

```bash
python -m http.server 4173
```

Tarayıcıda `http://localhost:4173` adresini açın. Grafik için Chart.js CDN bağlantısında internet gerekir; kütüphane yüklenemese bile toplamlar ve rapor çalışır.

## Kullanım

1. Gelir ve gider alanlarındaki satırlara dilediğiniz kalem adını ve tutarı girin.
2. Her listenin hemen altındaki ekleme düğmesiyle yeni satır oluşturun.
3. Toplamları, net farkı ve grafiği otomatik güncellenen rapor bölümünde inceleyin.

Kalem adları sabit kategorilere bağlı değildir. Örneğin “Daire satışı”, “Beton”, “İşçilik”, “Pasta satışı” veya “Un ve malzeme” yazabilirsiniz.

## Veri ve gizlilik

Yeni hesap, tarayıcıdaki `maliyet-tr-data` alanında saklanır. Hesap açma, bulut eşitlemesi veya otomatik sunucu aktarımı yoktur. Tarayıcı verileri şifreli değildir; aynı tarayıcı profiline erişebilen kişiler kayıtlara erişebilir.

Önceki İstanbul Bütçe verileri `istanbul-butce-data` alanında bulunuyorsa yeni arayüz bunları **okumaz, taşımaz veya silmez**. Böylece önceki bütçe kayıtları korunurken yeni hesap temiz başlar.

## Canlı yayın

- [Maliyet-TR — Vercel](https://istanbul-butce.vercel.app/)
- [Maliyet-TR — GitHub Pages](https://suatsarpkaya-web.github.io/istanbul-butce/)
- [GitHub Pages doğrudan giriş](https://suatsarpkaya-web.github.io/istanbul-butce/index.html)
- [Supabase eski adres yönlendirmesi](https://qbuigwfbdflkgqeujhhp.supabase.co/functions/v1/site)

GitHub deposu ve Vercel alan adı eski proje adını kullanmaya devam eder. Sitede görünen ürün adı Maliyet-TR'dir.

## Proje yapısı

```text
.
├── assets/js/services/costStorageService.js
├── assets/js/utils/calculations.js
├── tests/
│   ├── calculations.test.js
│   └── costStorageService.test.js
├── index.html
├── style.css
├── app.js
└── package.json
```

Eski İstanbul Bütçe sürümüne ait Supabase ve aylık raporlama kaynakları depoda tarihsel olarak durur; yeni sayfa bunları yüklemez veya kullanmaz.

## Testler

Node.js 18 veya üzeriyle:

```bash
npm test
```

GitHub Actions, `main` dalına gönderimlerde ve pull request'lerde testleri ve JavaScript sözdizimi kontrollerini çalıştırır.
