# Araç / ürün fotoğraflarını resmi PDF'ten alma

Site sahibinin kararı (14 Aralık 2026): araç ve ürün kartlarında temsili görsel yerine üreticinin **resmi Türkiye**
broşür / katalog / föy PDF'indeki fotoğraflar; kaynak her fotoğrafta yazılı (`src/data/fotograflar.ts` → `FOTO_KAYNAKLARI`).

Bulut ortamından üretici sitelerine erişim kapalı; PDF, kullanıcının bilgisayarındaki **yerleşik tarayıcıda** açılır ve
içindeki görseller sayfadaki JavaScript ile (yalnızca tarayıcının kendi API'leri; dışarıdan betik YÜKLENMEZ) okunur.

1. Tarayıcıda PDF adresine git; `scripts/foto/pdf-gorsel-tara.js` içeriğini `javascript_exec` ile çalıştır.
   Çıktı: görsel listesi + `IMG:` önizleme sayfası (araç çağrı sonucu dosyaya kaydedilir; `scripts/foto/img-coz.py` ile çöz).
   Önizlemede `#numara` yazar. CMYK görseller önizlemede negatif görünür (normal).
2. RGB (DeviceRGB / ICC) görsel: `await window.__disa(<no>)` → küçültülmüş webp (`img-coz.py` ile çıkar).
   Birden fazlası `browser_batch` ile tek seferde alınabilir.
3. CMYK veya JPEG2000 (JPXDecode) görsel: ham bayt `window.__ham(<no>, <parça>, 400000)`; parçaları
   `scripts/foto/ham-birlestir.py <no> <parça sayısı> <çıktı.webp> [başlangıç-zaman-damgası]` birleştirip RGB'ye çevirir.
   CMYK renkler ters çıkarsa `TERS=1` (varsayılan), JPX / RGB için `TERS=0`.
   Not: 110 KB'tan küçük araç çıktıları dosyaya kaydedilmez, sohbete gelir; `__ham` boşlukla doldurur.
4. Seçilenleri `src/assets/fotograflar/araclar/<slug>/01.webp` (≤1600 px) + `01-k.webp` (720 px) olarak kaydet;
   `FOTO_KAYNAKLARI`'na kaynak (ad, PDF adresi, erişim tarihi) ekle. Kişi odaklı / logo yakın çekim fotoğraf seçme.
5. PDF'i kullanıcının bilgisayarına indirmek her seferinde "Kaydet" penceresi açar; gerekmedikçe indirme.
