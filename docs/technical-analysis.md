# Teknik analiz ve faz notları

## Güncel ürün: Maliyet-TR

```text
DOMContentLoaded
  -> MaliyetStorage ile yalnızca maliyet-tr-data kaydını oku
  -> gelir/gider satırlarını çiz ve olayları bağla
  -> toplamları, net farkı, değerlendirmeyi ve grafiği oluştur

Kullanıcı girdisi
  -> satırdaki kalem adı/tutarı güncelle
  -> adlandırılmış kalemlerden toplamları hesapla
  -> rapor ve grafiği anında yenile
  -> yeni kayıt alanına kaydet
```

## Güncel sorumluluklar

- `app.js`: Serbest adlandırılmış gelir/gider satırları, ekleme/silme, otomatik rapor ve grafik.
- `assets/js/utils/calculations.js`: Arayüzden bağımsız toplam hesaplama.
- `assets/js/services/costStorageService.js`: `maliyet-tr-data` kaydını doğrulayarak okuma, yazma ve temizleme; iki listede en fazla 30 satır.
- `index.html` ve `style.css`: Maliyet-TR'nin sade ve duyarlı tek sayfalı arayüzü.
- `tests/calculations.test.js` ve `tests/costStorageService.test.js`: Toplam, kayıt biçimi, kayıt sınırı ve bozuk kayıt davranışı testleri.

Önceki İstanbul Bütçe uygulamasının ayrıntıları aşağıdaki faz notlarında tarihsel kayıt olarak korunur. Yeni arayüz eski `istanbul-butce-data` kaydını ve Supabase yedeklerini okumaz, taşımaz veya silmez. Eski arayüzdeki rehber/blog, karşılaştırma, profil, aylık bütçe ve bulut hesabı yeni sayfaya yüklenmez.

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

## Maliyet-TR sadeleştirmesi

- Sayfa İstanbul yaşam maliyeti profilinden genel amaçlı gelir-gider aracına dönüştürüldü. Kullanıcı kalem adını serbestçe belirleyebilir; inşaat, ev veya üretim giderleri için sabit kategori gerekmez.
- İlk gelir ve gider satırı hazırdır. Ekleme düğmeleri satırların hemen altındadır. Her iki liste 30 kaleme kadar destekler; böylece gelir tarafında istenen en az beş satır da karşılanır.
- Toplam gelir, toplam gider, net fark, otomatik değerlendirme ve karşılaştırma grafiği her düzenlemede güncellenir.
- Yeni kayıtlar `maliyet-tr-data` anahtarında saklanır. Önceki `istanbul-butce-data` kaydı ve Supabase verisi taşınmadan, değiştirilmeden korunur.
- Blog/rehber bölümü, blog verileri ve olay bağları; profil, kıyas, aylık bütçe, hedef ve bulut hesabı arayüzleri yeni sayfadan kaldırıldı.

## Sonraki fazlar

Yeni faz önerileri kullanıcı geri bildirimiyle belirlenmelidir.
