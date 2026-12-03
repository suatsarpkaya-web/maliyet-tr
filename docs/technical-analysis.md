# Teknik analiz ve faz notları

## Güncel ürün: Maliyet-TR

```text
DOMContentLoaded
  -> MaliyetStorage ile yalnızca maliyet-tr-data kaydını oku
  -> v1 Maliyet-TR kaydını v2 YYYY-MM ay haritasına taşı
  -> seçili ayın gelir/gider satırlarını çiz ve olayları bağla
  -> seçili ayın toplamlarını, isimli grafikleri ve rapor tablolarını oluştur
  -> seçili yılın 12 aylık özetini oluştur

Kullanıcı girdisi
  -> satırdaki kalem adı/tutarı güncelle
  -> seçili ayın yerel kaydını güncelle
  -> toplamları, ayrı isimli gelir/gider grafiklerini ve raporu yenile

Rapor dışa aktarma
  -> Supabase Auth oturumunu doğrula (yalnızca indirme izni)
  -> raporu istemcide Markdown, yazdırılabilir PDF veya PNG olarak üret
  -> maliyet verisini Supabase'e göndermeden dosyayı indir
```

## Güncel sorumluluklar

- `app.js`: Aylık seçici, 30 satır sınırı, yerel otomatik kayıt, isimli grafikler/raporlar, 12 aylık özet, istemci tarafında dışa aktarma ve yalnızca indirme izni için Auth.
- `assets/js/utils/calculations.js`: Arayüzden bağımsız toplam hesaplama.
- `assets/js/services/costStorageService.js`: `maliyet-tr-data` kaydını doğrulayarak okuma/yazma; v1'den v2 aylık yapıya geçiş; ay başına gelir ve gider listelerinde en fazla 30 satır.
- `assets/js/services/reportExportService.js`: Markdown raporu üretimi ve kullanıcı metinlerinin tabloya güvenli aktarımı.
- `assets/js/services/supabaseService.js`: Supabase Auth oturumu; sayfa yalnızca `signUp`, `signIn`, `signOut`, `getSession` ve `onAuthStateChange` kullanır. Eski yedekleme metotları çağrılmaz.
- `index.html` ve `style.css`: Maliyet-TR'nin aylık, dışa aktarma ve duyarlı tek sayfalı arayüzü.
- `tests/`: Hesaplama, aylık depolama/taşıma, rapor üretimi ve önceki sürüm servis testleri.

Supabase Auth, gelir-gider verilerini taşımaz ve hesap verisini dışa aktarmaz. Rapor içeriği tarayıcıda üretilir; kullanıcı giriş yapmışsa dosya istemciden indirilir. Önceki İstanbul Bütçe uygulamasının ayrıntıları aşağıdaki faz notlarında tarihsel kayıt olarak korunur. Yeni arayüz eski `istanbul-butce-data` kaydını ve Supabase yedeklerini okumaz, taşımaz veya silmez.

## Önceki ürünün faz geçmişi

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

## Maliyet-TR aylık hesaplar ve raporlar

- Her ayın gelir/gider listeleri `maliyet-tr-data` içindeki `months` haritasında `YYYY-MM` anahtarıyla ayrılır. Ay seçici ve önceki/sonraki kontrolleri geçmiş dönemleri sonradan düzenlemeye izin verir.
- V1 Maliyet-TR kayıtları geçerli aya taşınır. Eski İstanbul Bütçe localStorage anahtarı ve Supabase yedek tablosu etkilenmez.
- Gelir ve gider listeleri ayrı ayrı en fazla 30 kalem destekler; her satırın adı ve tutarı gelir/gider grafiklerinde ve rapor dökümünde görünür. Pay yüzdesi, ait olduğu toplam üzerinden hesaplanır.
- Seçili takvim yılının tüm 12 ayı gelir, gider ve net farkla gösterilir; aya tıklamak o ayı açar. Boş aylar da listede yer alır.
- MD raporu `reportExportService.js` ile üretilir; PDF tarayıcı yazdırma arayüzüyle, PNG ise istemci canvas'ında üretilir.
- Supabase Auth rapor indirme düğmelerini açar; hesap servisinin `saveBackup`, `loadBackup` ve `deleteBackup` metotları kullanılmaz. Maliyet verisi ağ isteğine eklenmez.
- Testler aylık kayıt ayrımı, v1 taşıma, 30 kalem sınırı, hatalı kayıt koruması ve Markdown kaçışlama/kalem dökümünü kapsar.

Önceki ürünün blog/rehber bölümü, profil, bütçe hedefleri ve bulut yedekleme arayüzleri yeni sayfaya dahil değildir.

## Sonraki fazlar

Yeni faz önerileri kullanıcı geri bildirimiyle belirlenmelidir.
