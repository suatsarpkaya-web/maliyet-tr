# Maliyet-TR

[![CI](https://github.com/suatsarpkaya-web/maliyet-tr/actions/workflows/ci.yml/badge.svg)](https://github.com/suatsarpkaya-web/maliyet-tr/actions/workflows/ci.yml)

Maliyet-TR; inşaat, ev, malzeme, üretim ve benzeri işler için esnek bir gelir-gider hesaplayıcısıdır. Kullanıcı gelir ve gider kalemlerinin adını kendisi belirler. Aylık sonuçlar, ayrı kalem grafikleri ve indirilebilir raporlar otomatik oluşturulur.

## Özellikler

- Her ay için birbirinden bağımsız gelir ve gider hesapları; geçmiş aylar sonradan düzenlenebilir.
- Ay başına en fazla 30 gelir ve 30 gider kalemi; ilk satır hazırdır ve ekleme düğmesi listenin hemen altındadır.
- Gelir ve gider toplamı, net fark ve otomatik değerlendirme anında güncellenir.
- Gelirler ve giderler adlarıyla ayrı ayrı yatay grafiklerde, tutar ve toplam içindeki paylarıyla rapor tablolarında gösterilir.
- Seçilen yılın 12 aylık gelir, gider ve net fark özeti; satıra tıklayarak aya geçiş.
- Hesap, e-posta veya şifre gerektirmeden Markdown (`.md`), PDF (tarayıcı yazdır penceresi) ve PNG rapor indirme.
- Aylık maliyet verileri ve raporlar yalnızca tarayıcıda işlenir; sunucuya veya Supabase'e gönderilmez.
- Eski İstanbul Bütçe kaydı ve Supabase yedekleri yeni uygulama tarafından okunmaz, taşınmaz veya silinmez.
- Duyarlı masaüstü ve mobil arayüz.

## Çalıştırma

Derleme veya paket kurulumu gerekmez. Projeyi klonladıktan sonra:

```bash
python -m http.server 4173
```

Tarayıcıda `http://localhost:4173` adresini açın. Grafik için Chart.js CDN bağlantısında internet gerekir; kütüphane yüklenemese bile toplamlar ve rapor tabloları çalışır. MD ve PNG indirme hesap gerektirmez; PDF için tarayıcının yazdırma penceresi kullanılır.

## Kullanım

1. Dönem seçiciyi açıp ay ve yılı seçin; kalem simgesinden ay/yılı elle de girebilirsiniz. Geçmiş ayların kayıtları ayrı saklanır.
2. Gelir ve gider satırlarına kalem adını ve tutarı girin; listenin hemen altındaki düğmeyle yeni satır ekleyin.
3. Rapor bölümünde toplamları, ayrı isimli grafikleri, kalemlerin payını ve 12 aylık özeti inceleyin.
4. MD veya PNG raporunu doğrudan indirin. PDF için yazdır penceresinde **PDF olarak kaydet** seçeneğini kullanın. Hesap açma veya giriş yapma gerekmez.

Kalem adları sabit kategorilere bağlı değildir. Örneğin “Daire satışı”, “Beton”, “İşçilik”, “Pasta satışı” veya “Un ve malzeme” yazabilirsiniz.

## Veri ve gizlilik

Yeni hesap, tarayıcıdaki `maliyet-tr-data` alanında `YYYY-MM` ay anahtarlarıyla saklanır. Önceki sürümün Maliyet-TR kayıtları açılışta geçerli aya taşınır. İstanbul Bütçe'ye ait `istanbul-butce-data` alanı ve varsa eski Supabase yedekleri korunur; bu uygulama bunları kullanmaz.

Hesap oluşturma, giriş, e-posta veya şifre adımı yoktur. Gelir-gider verileri ve rapor içeriği bu tarayıcıda işlenir; Supabase'e veya uygulama sunucusuna gönderilmez. Tarayıcı verileri şifreli değildir; aynı tarayıcı profiline erişebilen kişiler yerel kayıtlara erişebilir. Cihaz veya tarayıcı değiştirildiğinde yerel hesaplar kendiliğinden taşınmaz.

## Canlı yayın

- [Maliyet-TR — Vercel](https://istanbul-butce.vercel.app/)
- [Maliyet-TR — GitHub Pages](https://suatsarpkaya-web.github.io/maliyet-tr/)
- [GitHub Pages doğrudan giriş](https://suatsarpkaya-web.github.io/maliyet-tr/index.html)
- [Supabase eski adres yönlendirmesi](https://qbuigwfbdflkgqeujhhp.supabase.co/functions/v1/site)

GitHub deposu `suatsarpkaya-web/maliyet-tr` olarak adlandırılmıştır. Vercel'in mevcut proje adresi `istanbul-butce.vercel.app` olarak kalır.

## Proje yapısı

```text
.
├── assets/js/services/
│   ├── costStorageService.js
│   └── reportExportService.js
├── assets/js/utils/calculations.js
├── tests/
├── index.html
├── style.css
├── app.js
└── package.json
```

Önceki İstanbul Bütçe sürümüne ait Supabase dosyaları depoda tarihsel uyumluluk için durur; mevcut sayfa bunları yüklemez veya çağırmaz.

## Testler

Node.js 18 veya üzeriyle:

```bash
npm test
```

GitHub Actions, `main` dalına gönderimlerde ve pull request'lerde birim testlerini ve JavaScript sözdizimi kontrollerini çalıştırır.
