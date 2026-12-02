# İstanbul Bütçe

[![CI](https://github.com/suatsarpkaya-web/istanbul-butce/actions/workflows/ci.yml/badge.svg)](https://github.com/suatsarpkaya-web/istanbul-butce/actions/workflows/ci.yml)

![İstanbul Bütçe banner](assets/istanbul-budget-banner.svg)

İstanbul'da bekâr yaşam maliyetini hesaplamak, gelir ve giderleri takip etmek için tasarlanmış, öncelikle tarayıcıda çalışan bir bütçe hesaplayıcısıdır. Hesap özelliği isteğe bağlıdır; gelir-gider girdileri anlık olarak bütçe özeti, tasarruf oranı ve 12 aylık projeksiyon halinde sunulur.

## Özellikler

- Gelir ve gider kalemleri ekleme, düzenleme ve silme
- Kayıtları tarihle birlikte bu tarayıcıda saklama ve sayfa yenilendiğinde geri yükleme
- Silme onayı ve son silinen kaydı geri alma
- Profil değişikliğinde mevcut kayıtlar için onay
- Aya göre gelir ve gider filtreleme, en fazla 120 aylık geçmiş
- Aylık toplam gider bütçesi, kategori limitleri ve tasarruf hedefleri
- Özel gelir/gider kategorileri ve başlangıç ayından itibaren tekrarlayan giderler
- Seçili ayın UTF-8 CSV dışa aktarımı
- Son 12 ayın gelir-gider grafiği, en yüksek gider kategorisi ve önceki ay karşılaştırması
- Mevcut düzen, giderleri %10 azaltma ve giderleri %10 artırma varsayımlarıyla 12 aylık birikim senaryoları
- Standart, yeni mezun, kıdemli uzman ve kira/yemek kısıntısı profilleri
- Toplam gelir, toplam gider ve net tasarruf/açık özeti
- Tasarruf oranı ve 12 aylık birikim projeksiyonu
- Gider kategorilerinin pasta yerine yatay çubuklarla görünümü
- TÜİK hanehalkı tüketim ağırlıkları ile İstanbul bekâr referans kıyası
- Farklı gelir ve yaşam senaryolarının karşılaştırılması
- Bütçe, kira, mutfak ekonomisi ve acil durum fonu rehberleri
- İsteğe bağlı Supabase hesabı ile e-posta/parola kaydı ve girişi
- Kullanıcı isteğiyle buluta yedekleme, onaylı geri yükleme ve yedeği silme
- Yedek kayıtlarına kullanıcı bazlı erişim ve veritabanı RLS politikaları
- Mobil uyumlu, tamamen tarayıcı tabanlı kullanım

## Ekran Görüntüsü

Görsel desteği için özgün proje banner'ı `assets/istanbul-budget-banner.svg` dosyasındadır:

[![İstanbul Bütçe](assets/istanbul-budget-banner.svg)](assets/istanbul-budget-banner.svg)

## Kurulum ve Çalıştırma

Uygulamayı çalıştırmak için derleme adımı veya runtime paket kurulumu gerekmez.

1. Projeyi klonlayın:

   ```bash
   git clone https://github.com/kullanici-adiniz/istanbul-butce.git
   cd istanbul-butce
   ```

2. Dilediğiniz şekilde çalıştırın:

   ```bash
   python -m http.server 4173
   ```

3. Tarayıcıda `http://localhost:4173` adresini açın.

İsteğe bağlı Supabase hesap ve bulut yedeği özellikleri için uygulamayı HTTP üzerinden açın; `file://` adresinde bulut oturum yönlendirmeleri çalışmayabilir. Temel bütçe özellikleri çevrimdışı kullanılabilir; Supabase hesabı ve CDN kütüphaneleri için internet bağlantısı gerekir.

## Kullanım

1. Hazır profillerden birini seçin veya tüm alanları sıfırlayın.
2. Gelir tablosuna gelir kalemi, kategori ve tutar girin.
3. Gider tablosuna kira, fatura, ulaşım ve diğer giderleri ekleyin; kayıt tarihini gerektiğinde düzenleyin.
4. Görüntülenen ayı seçip o ay için gider bütçesi, kategori limitleri ve tasarruf hedefi belirleyin.
5. İsterseniz özel kategori ekleyin; düzenli giderlerde “Her ay” seçeneğini kullanın.
6. Özet, kategori payı, kıyas ve aylık geçmişi inceleyin; seçili ayı CSV olarak indirin.
7. 12 aylık tasarruf projeksiyonunu kullanarak birikim hedefinizi değerlendirin.
8. İsterseniz hesap panelinden kayıt/giriş yapın. Veriler otomatik gönderilmez; buluta yedekleme, geri yükleme ve silme işlemlerini ayrıca başlatmanız gerekir. Geri yükleme yerel bütçe verisinin üzerine yazacağı için onay ister.

## Supabase Bulut Yedeği

Uygulama yerel kayıtları varsayılan olarak `localStorage` içinde tutar. Hesaba giriş yapmak bu kayıtları buluta yüklemez. “Buluta yedekle” mevcut bütçe verisinin anlık görüntüsünü, oturum açmış kullanıcıya bağlı tek bir yedek olarak kaydeder; bu özellik cihazlar arası canlı eşitleme değildir. Geri yükleme mevcut yerel bütçe durumunun yerini alır ve ayrıca onay gerektirir.

Supabase istemci ayarları `assets/js/config/supabaseConfig.js` dosyasındadır. Tarayıcıdaki publishable key herkese açık istemci anahtarıdır; gizli `service_role` anahtarını istemciye veya depoya eklemeyin. `user_budget_data` tablosu kullanıcı kimliğiyle sınırlandırılır ve SELECT/INSERT/UPDATE/DELETE işlemleri Row Level Security (RLS) politikalarıyla korunur. Yeni migration'ı bağlı Supabase projesine uygulamak için Supabase CLI ile `supabase db push --remote --skip-vault` kullanın. E-posta doğrulaması ve yönlendirme adresleri Supabase Dashboard > Authentication ayarlarında yönetilir.

## Canlı Yayın

Proje Vercel, GitHub Pages ve Supabase üzerinde yayınlanmıştır:

- [İstanbul Bütçe Vercel canlı site](https://istanbul-butce.vercel.app/)
- [İstanbul Bütçe canlı site](https://suatsarpkaya-web.github.io/istanbul-butce/)
- [GitHub Pages doğrudan giriş](https://suatsarpkaya-web.github.io/istanbul-butce/index.html)
- [Supabase yedek canlı site](https://qbuigwfbdflkgqeujhhp.supabase.co/functions/v1/site)
- [Supabase projesi](https://supabase.com/dashboard/project/qbuigwfbdflkgqeujhhp)

Statik dosyalar public Storage bucket’ında tutulur; Edge Function dosyaları doğru `Content-Type` başlığıyla sunar.
Vercel ve GitHub Pages sürümleri tamamen statik çalışır; Supabase bağlantısı bu site için zorunlu değildir.

## Proje Yapısı

```text
.
├── assets/
│   ├── js/
│   │   ├── config/
│   │   │   └── supabaseConfig.js
│   │   ├── services/
│   │   │   ├── monthlyService.js
│   │   │   ├── reportingService.js
│   │   │   ├── supabaseService.js
│   │   │   └── storageService.js
│   │   └── utils/
│   │       ├── validators.js
│   │       └── calculations.js
│   └── istanbul-budget-banner.svg
├── docs/
│   └── technical-analysis.md
├── supabase/
│   ├── config.jsonc
│   └── migrations/
│       └── 20261202232653_create_user_budget_data.sql
├── tests/
│   ├── calculations.test.js
│   ├── monthlyService.test.js
│   ├── reportingService.test.js
│   ├── supabaseService.test.js
│   ├── storageService.test.js
│   └── validators.test.js
├── index.html
├── style.css
├── app.js
├── package.json
└── README.md
```

## Kullanılan Teknolojiler

- HTML5
- CSS3 ve Bootstrap 5
- Vanilla JavaScript
- Bootstrap Icons
- Chart.js (grafik raporları için CDN)
- Supabase JS v2 (isteğe bağlı hesap ve bulut yedeği için CDN)
- SVG
- Node.js test runner (birim testleri için)

## Testler

Hesaplama birim testlerini çalıştırmak için Node.js 18 veya üzeri gereklidir:

```bash
npm test
```

GitHub Actions, `main` dalına gönderimlerde ve pull request'lerde birim testlerini ve JavaScript sözdizimi kontrollerini çalıştırır.

Mevcut çalışma akışı ve faz notları için [teknik analiz](docs/technical-analysis.md) belgesine bakın.

## Dağıtım

GitHub Pages `main` dalının kök dizininden, Vercel ise bağlı GitHub projesinden yayınlanır. Supabase statik site aynasını güncellemek için:

```bash
supabase storage cp --remote --experimental --content-type "text/html; charset=utf-8" index.html ss:///site/index.html
supabase storage cp --remote --experimental app.js ss:///site/app.js
supabase storage cp --remote --experimental style.css ss:///site/style.css
supabase storage cp --remote --experimental --recursive assets ss:///site
supabase functions deploy site --use-api --no-verify-jwt
```

`.vercelignore`, proje kaynağı olmayan Supabase yapılandırma ve geçici CLI dosyalarının Vercel dağıtımına dahil edilmesini önler.

## Gizlilik ve Veri Kullanımı

Hesaplamalar tarayıcıda yapılır ve bütçe verileri varsayılan olarak bu tarayıcı profilindeki `localStorage` alanında saklanır. Giriş yapmak tek başına veri göndermez; kullanıcı açıkça yedekleme işlemini başlatırsa bütçe anlık görüntüsü doğrudan Supabase'e iletilir. E-posta/parola kimlik doğrulaması Supabase Auth tarafından yürütülür. Bulut yedekleri kullanıcı bazlı RLS ile korunur; `localStorage` şifreli değildir ve aynı tarayıcı profiline erişebilen kişiler yerel verileri görebilir. Paylaşılan cihazlarda dikkatli kullanın.

## Referans Notu

Sunulan TÜİK ve İstanbul yaşam referansları temsili değerlendirme amaçlıdır. Resmî yaşam maliyeti veya kişisel finansal tavsiye yerine geçmez.

## Lisans

Bu proje için kullanacağınız lisans dosyasını ekleyebilirsiniz. Önerilen seçenekler arasında MIT Lisansı veya projeye uygun farklı bir açık kaynak lisansı bulunur.
