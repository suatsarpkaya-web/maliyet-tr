# Teknik analiz ve faz notları

## Mevcut çalışma akışı

```text
DOMContentLoaded
  -> bindEvents()
  -> initializeBudget()
       -> localStorage kaydını oku
       -> kayıt yoksa varsayılan profili yükle
       -> renderRows()
       -> updateAll()
  -> Supabase Auth oturumunu kontrol et
       -> yalnız oturum durumunu göster; yerel veriyi yükleme/yedekleme
  -> renderScenarios()
  -> renderBlogs()

Kullanıcı girdisi
  -> alanı doğrula
  -> gelir/gider durumunu güncelle
  -> localStorage'a kaydet
  -> ilgili görünümü yenile

Kayıt silme
  -> onay al
  -> silinen kaydı geçici olarak tut
  -> localStorage'ı güncelle
  -> geri alma bildirimi göster
```

## Sorumluluklar

- `app.js`: Profil, referans ve rehber verileri; uygulama durumu; DOM çizimi, olay bağlama ve doğrulama akışı.
- `assets/js/utils/calculations.js`: Arayüzden bağımsız gelir/gider toplamları ve kategori toplamları.
- `assets/js/utils/validators.js`: Kalem adı, tutar, kategori ve tarih alanı doğrulaması.
- `assets/js/services/storageService.js`: Şema sürümlü localStorage okuma, yazma ve temizleme; v1 kayıtlarını v2'ye taşır.
- `assets/js/services/monthlyService.js`: Aylık filtreleme, tekrarlayan gider yansıtma, tarih aralığı ve CSV üretimi.
- `assets/js/services/reportingService.js`: Aylık toplamlar, önceki ay karşılaştırması, en yüksek gider kategorisi ve birikim senaryoları.
- `assets/js/config/supabaseConfig.js`: Tarayıcıda kullanılabilen Supabase URL ve publishable key ayarları.
- `assets/js/services/supabaseService.js`: Supabase Auth ve oturum kullanıcısına ait tek yedek kaydı için CRUD çağrıları; API hatalarını üst katmana iletir.
- `supabase/migrations/20261202232653_create_user_budget_data.sql`: JSONB yedek tablosu, kullanıcı yabancı anahtarı ve RLS politikaları.
- `index.html`: Sayfa yapısı ve uygulama scriptlerinin sıralı yüklenmesi.
- `tests/calculations.test.js`: Hesaplama modülünün birim testleri.
- `tests/monthlyService.test.js`, `tests/reportingService.test.js`, `tests/storageService.test.js` ve `tests/validators.test.js`: Aylık servis, raporlama, saklama ve doğrulama testleri.

## Faz 1 değişiklikleri

- Özet ve senaryo hesaplamaları `calculateTotals` fonksiyonunda birleştirildi.
- Kategori giderlerini birleştiren tekrarlar `calculateCategoryTotals` fonksiyonuna alındı.
- Hesaplama modülü tarayıcıda global namespace, Node.js testlerinde CommonJS üzerinden kullanılabilir. Klasik script yüklemesi, `index.html` dosyasını doğrudan açma desteğini korur.
- Toplam, açık, sıfır gelir ve birden fazla aynı kategori senaryoları test edildi.

## Faz 2 değişiklikleri

- Gelir ve giderler tarihleriyle beraber `istanbul-butce-data` anahtarı altında tarayıcıda saklanır ve yenilemede geri yüklenir.
- Geçersiz veya okunamayan kayıt otomatik silinmez ya da üzerine yazılmaz; kullanıcıya bildirilir. “Tüm kayıtları sıfırla” açık onayıyla kaydı temizleyebilir.
- Profil değiştirme ve tüm kayıtları sıfırlama öncesi onay alınır.
- Silme onaylıdır; son silinen kayıt oturum içinde geri alınabilir.
- Boş ad, negatif/boş/geçersiz tutar ve geçersiz tarih reddedilir. Hatalı alan değişiklikte önceki değere döner.
- Tarayıcı depolaması şifreli değildir. Bulut yedeği Faz 5'e kadar eklenmemişti; mevcut Faz 5 akışıyla birlikte veri yalnız açık yedekleme isteğinde Supabase'e gönderilir.

## Faz 3 değişiklikleri

- Ay seçici, seçili aya göre gelir/gider tablolarını ve özetleri filtreler; geçmiş en fazla 120 ayı kapsar.
- Aylık toplam gider bütçesi, kategori bazlı limitler ve tasarruf hedefi ay bazında saklanır; aşım ve hedef durumu gösterilir.
- Özel gelir ve gider kategorileri kullanıcı verisiyle birlikte saklanır.
- Tekrarlayan gider, başlangıç ayından sonraki seçili aylara yansıtılır; ayda bulunmayan günler o ayın son gününe kırpılır.
- Seçili ayın işlemleri başlık satırı, CSV kaçışlama ve UTF-8 BOM ile dışa aktarılır.
- v1 kayıtları v2 şemasına otomatik taşınır. “Tüm kayıtları sıfırla” kayıtları ve Faz 3 ayarlarını da temizler.
- Aylık servis, CSV, tekrar kuralı ve veri şeması geçişi birim testleriyle kapsanır.

## Faz 4 değişiklikleri

- Chart.js ile son 12 ayın aylık gelir ve gider grafiği eklendi.
- Seçili ayın en yüksek gider kategorisi ve önceki aya göre gelir, gider ve net değişimleri gösterilir.
- Mevcut düzen, giderlerin %10 azalması ve %10 artması varsayımlarıyla 12 aylık birikim senaryoları grafiği eklendi; varsayımlar arayüzde açıklanır.
- Faz 3'te eklenen aylık toplam/kategori bütçesi aşım uyarıları korunur.
- Raporlama hesapları için dönem, tekrar eden gider, karşılaştırma ve senaryo testleri eklendi.
- Görüntülenen ay seçicisi bütçe kartının başlığına taşındı; dar ekranlarda başlıkla dikey, geniş ekranlarda yatay hizalanır.

## Faz 5 değişiklikleri

- Supabase Auth üzerinden e-posta/parola kaydı, giriş ve çıkış eklendi; oturum açmak yerel veriyi kendiliğinden göndermez.
- Kullanıcı açıkça başlattığında, mevcut bütçe durumu oturum kullanıcısına bağlı tek bir bulut yedeği olarak kaydedilir. Geri yükleme yerel veriyi değiştirmeden önce onay alır; yedek silme de kullanıcı tarafından başlatılır. Otomatik eşitleme yoktur.
- `user_budget_data` tablosu JSONB şema kontrolü ve `auth.users` yabancı anahtarı içerir. RLS, her SELECT/INSERT/UPDATE/DELETE işlemini `auth.uid() = user_id` ile sınırlar.
- İstemcide yalnızca Supabase publishable key bulunur; gizli `service_role` anahtarı kullanılmaz. Supabase JS UMD, config ve servis scriptleri uygulama kodundan önce yüklenir.
- Yeni migration, bağlı `istanbul-butce` production projesine uygulandı. E-posta doğrulama ve redirect allowlist ayarları Supabase Dashboard üzerinden yönetilir.
- Supabase servis testleri auth akışını, kullanıcıya bağlı yedek CRUD'ını, hataları ve uyumsuz yedek şemasını kapsar.

## Faz 6 değişiklikleri

- GitHub Actions, `main` dalına gönderim ve pull request'lerde birim testlerini ve JavaScript sözdizimi kontrollerini çalıştırır.
- Vercel ve Supabase Edge Function yanıtlarına `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` ve `Permissions-Policy` başlıkları eklenir. GitHub Pages için referrer politikası HTML meta etiketiyle belirtilir.
- Vercel dağıtım girdileri `.vercelignore` ile sınırlandırılır; Supabase CLI geçici dosyaları ve sunucu yapılandırması statik istemciye taşınmaz.
- Supabase site adresi, Storage'ın HTML dosyalarını `text/plain` sunması nedeniyle ana Vercel adresine yönlendirilir; statik siteyi GitHub Pages ve Vercel yayınlar.
- Üç canlı adres HTTPS üzerinden 200 döndürür; GitHub Actions CI ve GitHub Pages dağıtımı başarılıdır. Vercel yanıtında ve Supabase yönlendirmesinde güvenlik başlıkları doğrulanır; yedek tablosunda RLS etkin ve dört kullanıcı politikası kurulu durumdadır.
- Gerçek test hesabıyla giriş, sentetik veri yedekleme, okuma, geri yükleme, yedek silme ve çıkış akışı tarayıcıda denendi. Uzak yedek silindi ve ayrılmış test origin'indeki yerel veri temizlendi. Çıkış sonrası yerel oturumun kaldırıldığı doğrulandı; tarayıcıda global `/logout` isteği `ERR_ABORTED` raporlandığı için sunucu tarafı token iptali ayrıca doğrulanamadı.
- Vercel üzerinden masaüstü ve 390 px mobil tarayıcı kontrolü yapıldı; Chart.js ve Supabase SDK yüklenir, konsol hatası ve yatay taşma görülmedi. Supabase site adresi Vercel'e bir yönlendirmede ulaşır.

## Sonraki fazlar

Yeni faz önerileri kullanıcı geri bildirimiyle belirlenmelidir.
