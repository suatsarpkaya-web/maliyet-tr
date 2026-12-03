# Maliyet-TR

[![CI](https://github.com/suatsarpkaya-web/istanbul-butce/actions/workflows/ci.yml/badge.svg)](https://github.com/suatsarpkaya-web/istanbul-butce/actions/workflows/ci.yml)

Maliyet-TR; inşaat, ev, malzeme, üretim ve benzeri işler için esnek bir gelir-gider hesaplayıcısıdır. Kullanıcı gelir ve gider kalemlerinin adını kendisi belirler. Aylık sonuçlar, ayrı kalem grafikleri ve indirilebilir raporlar otomatik oluşturulur.

## Özellikler

- Her ay için birbirinden bağımsız gelir ve gider hesapları; geçmiş aylar sonradan düzenlenebilir.
- Ay başına en fazla 30 gelir ve 30 gider kalemi; ilk satır hazırdır ve ekleme düğmesi listenin hemen altındadır.
- Gelir ve gider toplamı, net fark ve otomatik değerlendirme anında güncellenir.
- Gelirler ve giderler adlarıyla ayrı ayrı yatay grafiklerde, tutar ve toplam içindeki paylarıyla rapor tablolarında gösterilir.
- Seçilen yılın 12 aylık gelir, gider ve net fark özeti; satıra tıklayarak aya geçiş.
- Giriş yapmış kullanıcılar için Markdown (`.md`), PDF (tarayıcı yazdır penceresi) ve PNG rapor indirme.
- Aylık maliyet verileri yalnızca bu tarayıcıda saklanır; Supabase yalnızca hesap doğrulaması için kullanılır.
- Eski İstanbul Bütçe kaydı ve Supabase yedekleri yeni uygulama tarafından okunmaz, taşınmaz veya silinmez.
- Duyarlı masaüstü ve mobil arayüz.

## Çalıştırma

Derleme veya paket kurulumu gerekmez. Projeyi klonladıktan sonra:

```bash
python -m http.server 4173
```

Tarayıcıda `http://localhost:4173` adresini açın. Grafik için Chart.js CDN bağlantısında internet gerekir; kütüphane yüklenemese bile toplamlar ve rapor tabloları çalışır. Rapor indirme hesabı için Supabase bağlantı ayarları ve internet gerekir.

## Kullanım

1. Ay seçicisinden hesaplamak istediğiniz ayı seçin. Geçmiş ayların kayıtları ayrı saklanır.
2. Gelir ve gider satırlarına kalem adını ve tutarı girin; listenin hemen altındaki düğmeyle yeni satır ekleyin.
3. Rapor bölümünde toplamları, ayrı isimli grafikleri, kalemlerin payını ve 12 aylık özeti inceleyin.
4. MD, PDF veya PNG indirmek için hesap oluşturup giriş yapın. PDF için yazdır penceresinde **PDF olarak kaydet** seçeneğini kullanın.

Kalem adları sabit kategorilere bağlı değildir. Örneğin “Daire satışı”, “Beton”, “İşçilik”, “Pasta satışı” veya “Un ve malzeme” yazabilirsiniz.

## Veri ve gizlilik

Yeni hesap, tarayıcıdaki `maliyet-tr-data` alanında `YYYY-MM` ay anahtarlarıyla saklanır. Önceki sürümün Maliyet-TR kayıtları açılışta geçerli aya taşınır. İstanbul Bütçe'ye ait `istanbul-butce-data` alanı ve varsa eski Supabase yedekleri korunur; bu uygulama bunları kullanmaz.

Hesap oluşturma/giriş Supabase Auth ile yapılır ve yalnızca rapor indirme özelliğini açar. Gelir-gider verileri Supabase'e, uygulama sunucusuna veya hesap servisine gönderilmez; giriş yapmak eşitleme ya da yedekleme başlatmaz. Raporlar tarayıcıda oluşturulur. Tarayıcı verileri şifreli değildir; aynı tarayıcı profiline erişebilen kişiler kayıtlara erişebilir. Cihaz veya tarayıcı değiştirildiğinde yerel hesaplar kendiliğinden taşınmaz.

## Canlı yayın

- [Maliyet-TR — Vercel](https://istanbul-butce.vercel.app/)
- [Maliyet-TR — GitHub Pages](https://suatsarpkaya-web.github.io/istanbul-butce/)
- [GitHub Pages doğrudan giriş](https://suatsarpkaya-web.github.io/istanbul-butce/index.html)
- [Supabase eski adres yönlendirmesi](https://qbuigwfbdflkgqeujhhp.supabase.co/functions/v1/site)

GitHub deposu ve Vercel alan adı eski proje adını kullanmaya devam eder. Sitede görünen ürün adı Maliyet-TR'dir.

## Proje yapısı

```text
.
├── assets/js/config/supabaseConfig.js
├── assets/js/services/
│   ├── costStorageService.js
│   ├── reportExportService.js
│   └── supabaseService.js
├── assets/js/utils/calculations.js
├── tests/
├── index.html
├── style.css
├── app.js
└── package.json
```

Mevcut sayfa `supabaseService.js` içindeki Auth işlemlerini kullanır; geçmiş sürümden kalan bulut yedekleme metotlarını çağırmaz.

## Testler

Node.js 18 veya üzeriyle:

```bash
npm test
```

GitHub Actions, `main` dalına gönderimlerde ve pull request'lerde birim testlerini ve JavaScript sözdizimi kontrollerini çalıştırır.
