# İstanbul Bütçe

![İstanbul Bütçe banner](assets/istanbul-budget-banner.svg)

İstanbul'da bekâr yaşam maliyetini hesaplamak, gelir ve giderleri takip etmek için tasarlanmış anonim bir bütçe hesaplayıcısıdır. Gelir-gider girdileri anlık olarak bütçe özeti, tasarruf oranı ve 12 aylık projeksiyon halinde sunulur.

## Özellikler

- Gelir ve gider kalemleri ekleme, düzenleme ve silme
- Standart, yeni mezun, kıdemli uzman ve kira/yemek kısıntısı profilleri
- Toplam gelir, toplam gider ve net tasarruf/açık özeti
- Tasarruf oranı ve 12 aylık birikim projeksiyonu
- Gider kategorilerinin pasta yerine yatay çubuklarla görünümü
- TÜİK hanehalkı tüketim ağırlıkları ile İstanbul bekâr referans kıyası
- Farklı gelir ve yaşam senaryolarının karşılaştırılması
- Bütçe, kira, mutfak ekonomisi ve acil durum fonu rehberleri
- Mobil uyumlu, tamamen tarayıcı tabanlı kullanım

## Ekran Görüntüsü

Görsel desteği için özgün proje banner'ı `assets/istanbul-budget-banner.svg` dosyasındadır:

[![İstanbul Bütçe](assets/istanbul-budget-banner.svg)](assets/istanbul-budget-banner.svg)

## Kurulum ve Çalıştırma

Bu proje herhangi bir derleme adımı veya paket bağımlılığı gerektirmez.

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

Alternatif olarak `index.html` dosyasını modern bir tarayıcıda doğrudan açabilirsiniz.

## Kullanım

1. Hazır profillerden birini seçin veya tüm alanları sıfırlayın.
2. Gelir tablosuna gelir kalemi, kategori ve tutar girin.
3. Gider tablosuna kira, fatura, ulaşım ve diğer giderleri ekleyin.
4. Özet kartlarını, kategori paylarını ve kıyas bölümünü anlık olarak inceleyin.
5. 12 aylık tasarruf projeksiyonunu kullanarak birikim hedefinizi değerlendirin.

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
│   └── istanbul-budget-banner.svg
├── index.html
├── style.css
├── app.js
└── README.md
```

## Kullanılan Teknolojiler

- HTML5
- CSS3 ve Bootstrap 5
- Vanilla JavaScript
- Bootstrap Icons
- SVG

## Gizlilik ve Veri Kullanımı

Tüm hesaplamalar kullanıcı tarayıcısında gerçekleştirilir. Uygulama hesapları veya bütçe verilerini bir sunucuya göndermez ve `localStorage` kullanmaz.

## Referans Notu

Sunulan TÜİK ve İstanbul yaşam referansları temsili değerlendirme amaçlıdır. Resmî yaşam maliyeti veya kişisel finansal tavsiye yerine geçmez.

## Lisans

Bu proje için kullanacağınız lisans dosyasını ekleyebilirsiniz. Önerilen seçenekler arasında MIT Lisansı veya projeye uygun farklı bir açık kaynak lisansı bulunur.
