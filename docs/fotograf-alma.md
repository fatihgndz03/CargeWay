# Araç / ürün fotoğraflarını resmi PDF'ten alma

Site sahibinin kararı (14 Aralık 2026): araç ve ürün kartlarında temsili görsel yerine üreticinin **resmi Türkiye**
broşür / katalog / föy PDF'indeki fotoğraflar; kaynak her fotoğrafta yazılı (`src/data/fotograflar.ts` → `FOTO_KAYNAKLARI`).

**Ek karar (17 Aralık 2026):** PDF bulunamayan araçlarda fotoğraf, üreticinin **resmi Türkiye model sayfasından** da
alınabilir. Yöntem: yerleşik tarayıcıda model sayfası açılır, sayfadaki `<img>` / `srcset` / CSS arka plan görsellerinin
en büyük sürümü sayfa JS'iyle (`fetch` → blob → canvas) okunur, aynı `kaydet` akışıyla `01.webp` / `01-k.webp` yazılır.
`FOTO_KAYNAKLARI`'nda `ad` "<Marka> Türkiye — <model> model sayfası", `url` model sayfasının adresi olur. Basın, bayi,
haber ve yabancı ülke siteleri kaynak olmaz.

**Ek karar (22 Aralık 2026):** Türkiye kaynağı yoksa üreticinin **her ülkedeki resmi sitesi** (global, Avrupa, Çin) kullanılabilir. Haber, bayi ve
fotoğrafçı siteleri yine kaynak olmaz. Kaynak adında ülke yazılır.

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

## Ek notlar (15 Aralık 2026)
- **Teknik föy / tablo okuma:** Tarayıcının PDF görüntüleyicisine tıklanamıyor (gömülü çerçeve). Küçük PDF'ler (≲ 300 KB)
  doğrudan buluta alınabilir: sayfada `window.__pdf = new Uint8Array(await (await fetch(location.href)).arrayBuffer())`,
  ardından 90 KB'lık parçalar base64 olarak döndürülür (ör. `'PDF0:'+btoa(...)+':END'`), bulutta birleştirilip
  `pdftoppm -r 110 -png` ile sayfa görüntüsüne çevrilir ve tablo görsel olarak okunur (Ford Explorer / Capri föyleri böyle okundu).
- **Araç çıktısı sınırı:** bir `browser_batch` en fazla ~2 × 170 KB'lık `__ham` parçası taşıyabiliyor; fazlası köprüde kesiliyor
  ("truncated: content too large for the device bridge"). Parçaları ikişer ikişer iste.
- `ham-birlestir.py` artık tüm oturumların araç çıktısı klasörlerini tarar (`TR_GLOB` ile değiştirilebilir); 4. argüman olarak
  çalışmanın başladığı zaman damgasını (saniye) vererek eski çıktıları dışarıda bırak.
- Ford broşürlerindeki görseller JPEG 2000 (JPXDecode) ve ~680–900 px genişliğinde; `TERS=0` ile çevrilir.
- Aynı modelin sürüm sayfaları aynı fotoğrafları paylaşabilir: `FOTO_KAYNAKLARI` girdisine `klasor: 'araclar/<klasör>'`.

## Ek not (16 Aralık 2026) — CMYK görseli tarayıcıda çevirme
Kia föylerindeki CMYK JPEG'ler `createImageBitmap` ile negatif çıkıyor. `__ham` ile parça parça almak yerine tarayıcıda
renkleri ters çevirip doğrudan webp almak daha hızlı ve yeterli kalitede (`scripts/foto/pdf-gorsel-tara.js` → `window.__disaT`):
çizimden sonra `getImageData` ile R/G/B = 255 − değer, sonra `convertToBlob`. Bulutta `ImageOps.autocontrast(cutoff=0.3,
preserve_tone=True)` ile hafif kontrast verilip `01.webp` / `01-k.webp` kaydedildi. Bir `browser_batch` içinde en fazla
2 tam boy görsel istenmeli.

## Ek not (16 Aralık 2026, 2. çalışma) — büyük broşürün metnini okuma
8 MB'lık Renault broşürünün metni (teknik tablo) için: tarayıcıda görsel akışlarının baytları çıkarılıp (`__imgs` aralıkları
atlanarak) ~1 MB'lık "görselsiz" PDF kuruldu, `CompressionStream('gzip')` ile ~340 KB'a sıkıştırılıp 100 KB'lık base64
parçalar halinde (`browser_batch` başına 2 parça) alındı; bulutta birleştirilip `pdftotext -layout` ile okundu (xref uyarıları
önemsiz). Font kodlaması düzgün olan PDF'lerde sayfa görüntüsüne gerek kalmıyor.
- Hyundai KONA Elektrik broşüründe bazı görseller ColorSpace'i yazmayan (ICC'li) CMYK JPEG: `__disaT` ters çevirmez, çıktı
  negatif gelir → bulutta `ImageOps.invert` ile düzeltildi.

## Ek not (17 Aralık 2026) — Flate + DCT görseller (Kia EV6 / EV9 föyleri)
Bu föylerde görsellerin filtresi `[/FlateDecode /DCTDecode]`: tarama betiğindeki `__aday` listesi (yalnızca `DCTDecode`)
boş kalır ve önizleme sayfası "OffscreenCanvas boyutu sıfır" hatası verir. `window.__imgs` listesine bakıp büyük görselleri
`await window.__disaK(<no>)` ile alın (önce `deflate` açılır, sonra JPEG çizilir, CMYK ters çevrilir; akış uzunluğu `/Length`
değerinden okunur, `endstream`'e kadar alınırsa açma hatası verir). Bir çağrıda en fazla 2 tam boy görsel.

## Ek not (17 Aralık 2026, 2. çalışma) — resmi model sayfasından alma (Škoda, Citroën)
- Görseller başka bir alan adındaki CDN'de (ör. `cdn.skoda.com.tr`) ise model sayfasından `fetch` CORS hatası verir.
  Çözüm: sekmeyi görsellerden birinin adresine götürün (`navigate`); artık aynı kökendesiniz, aynı CDN'deki diğer
  görselleri `fetch` → `createImageBitmap` → `OffscreenCanvas` → webp ile alabilirsiniz. Önce küçük bir kontak sayfası
  (numaralı küçük resimler) alıp seçin, sonra tam boy görselleri **ikişer ikişer** isteyin.
- Saydam PNG'ler (Citroën yapılandırıcı görselleri) tuvalde beyaz zemine çizilir.
- Web görselleri zaten düzeltilmiş olduğundan `KONTRAST=0 python3 scripts/foto/kaydet.py …` ile kaydedin.
- Bazı markaların "dijital katalog" PDF'i (Citroën `talep.citroen.com.tr/api/model-pdf?model=…`) yalnızca teknik tablo ve
  tek küçük görsel içerir; bu durumda model sayfası kullanılır ve neden `FOTO_KAYNAKLARI` yorumuna yazılır.

## Ek not (18 Aralık 2026) — Volvo / BMW model sayfaları ve araç çıktısı
- Volvo TR (`www.volvocars.com/tr/...`): görseller aynı alan adında; çıplak `.jpg` adresi 404 verir, sayfadaki `srcset`
  parametreleri gerekir: `?branch=prod_alias&quality=90&format=jpg&iar=0&w=1600`.
- BMW TR: görseller `bmw.scene7.com`'da → sekmeyi bir scene7 görseline götürüp aynı kökenden `fetch`
  (`/is/image/BMW/<ad>:16to9?fmt=jpg&wid=1600&qlt=90`; `:16to9` kırpımı çoğu görselde var).
- Opel TR'de Frontera sayfası `araclar/frontera/genel-bakis.html` (eski `frontera-elektrik.html` 404).
- Araç çıktısı ~100 KB'tan küçükse sohbete gelir ve dosyaya kaydedilmez; dönüş metninin sonuna `'.'.repeat(60000)`
  eklemek çıktıyı dosyaya düşürür (base64 bloğu `IMG0:…:END` arasında bozulmaz). Bir çağrıda 2 tam boy görsel yeterli.

## Ek not (18 Aralık 2026, 2. çalışma) — MINI / Mercedes model sayfası, Ford Puma ve VW ID. Buzz broşürü
- MINI TR ve Mercedes-Benz TR görselleri aynı alan adında (`/content/dam/...`): doğrudan `fetch` → `createImageBitmap` → webp.
  Mercedes `?im=Resize,width=1600` parametresini kabul ediyor; görseller kare (2400×2400) → bulutta yatay kırpıldı.
- Bir dönüşte ~500 KB'tan büyük webp köprüde kesiliyor ("truncated"): tam boy görselleri **tek tek** isteyin.
- Küçük PDF'ler (≲ 2 MB, ör. Puma Gen-E broşürü 1,6 MB) 560 KB'lık base64 parçalarla tümüyle buluta alınıp `pdfimages -j`
  ile çıkarılabilir; bu en temiz yol.
- VW ID. Buzz broşürü 73 MB, görseller Adobe CMYK JPEG: tarayıcı ve PIL'in düz dönüşümü negatif verir, basit RGB tersi
  soluk çıkar. Doğru yol: ham JPEG baytları (`__rp(no, parça)`, 560 KB'lık parçalar) buluta alınır, PIL'de CMYK kanalları
  tek tek ters çevrilip (`ImageOps.invert`) sonra RGB'ye dönüştürülür, hafif `autocontrast`.

## Ek not (19 Aralık 2026) — BYD Türkiye model sayfaları
- BYD TR "Teknik Broşürler" (`bydauto.com.tr/teknik-brosurler`) PDF'leri yalnızca teknik / donanım tablosu; fotoğraf yok.
- Model sayfaları `bydauto.com.tr/<model>` (atto2, dolphin, atto3, sealu-ev, seal, sealion7); görseller `bydauto.mncdn.com/storage/vehicles/...`.
  Görsel adresleri sayfa HTML'inden (`fetch('/<model>')` + düzenli ifade) toplanabilir; `*-mobil*` / `1080x2160` dikey kırpımları atlayın.
- Sekmeyi bir mncdn görseline götürüp aynı kökenden `fetch` → `createImageBitmap` → 1600 px webp (q 0.88); bir çağrıda 4–6 görsel sorunsuz.
- Seal'in ön görsellerinde Euro NCAP / iF ödül rozeti var → seçilmedi.

## Ek not (20 Aralık 2026) — BYD ATTO 3, Tesla Model Y ve ilk ürün fotoğrafı (Vestel EVC04)
- BYD model sayfalarında galeri görselleri `storage/vehicles/<model>/` altında değil, genel adlarla `storage/` kökünde de olabilir
  (`f01-2.jpg`, `f02-1-1.jpg`, `rhd-market-blue-15.jpg` …): sayfa HTML'indeki **tüm** mncdn adreslerinden kontak sayfası yapın.
- Tesla Türkiye (`tesla.com/tr_TR/<model>`): görseller `digitalassets.tesla.com/tesla-contents/image/upload/<dönüşüm>/<ad>`;
  sekmeyi bir görsele götürüp aynı kökenden `f_jpg,q_90,w_1600` dönüşümüyle `fetch`. Kontak için `w_640`.
- Vestel EVC04 PDF'indeki ürün görselleri `FlateDecode` + `DeviceCMYK` + ayrı `SMask` (gri maske): tarayıcıda
  `DecompressionStream('deflate')` ile açılıp basit CMYK→RGB (R = 255·(1−C)·(1−K) …) yapılır, maske ile beyaz zemine
  karıştırılır. Aynı belgedeki DCT CMYK görselleri renk ters çevirmeyle bile kararsız çıktı → Flate olanlar seçildi.
  Ürün kartı `object-contain` + beyaz zemin kullandığı için görsele kare kenar boşluğu eklendi.
- Bir dönüşte iki 1600 px webp (~300 KB base64) sorunsuz; çıktı `'.'.repeat(60000)` ile dosyaya düşürülür.

## Ek not (21 Aralık 2026) — Tesla Model 3, ABB ve Huawei Türkiye
- Tesla Model 3 sayfasında görseller sürüme göre adlı (`Model-3-Standard-*`, `-Premium-*`, `-Performance-*`): sitedeki sürümün
  (temel = "Standard") görsellerini seçin. Adresler `srcset` virgülleri yüzünden bölünemiyor; sayfa HTML'inde düzenli ifadeyle toplayın.
  Tesla `tr_tr` kılavuzu Model 3 için yok (S3 404).
- ABB Türkiye Terra AC sayfası (`new.abb.com/ev-charging/tr/terra-ac-duvar-tipi-sarj-unitesi`): sayfa görselleri küçük / tembel
  yüklü (`data-src`, `www07.abb.com`); "Broşür" bağlantısı TR PDF (`new.abb.com/docs/librariesprovider107/turkey/…`, 1,9 MB) →
  400 KB'lık base64 parçalarla buluta alınıp `pdfimages -j`. Görseller küçük (303 / 789 px).
- Huawei: `solar.huawei.com/tr/products/<ürün>/` Türkiye sayfası var (FusionSolar Türkiye); görseller `solar.huawei.com/dam/asset/view/<id>`
  aynı kökende, doğrudan `fetch`. Ekranında kişi görünen ana ürün görseli seçilmedi.

## Ek not (21 Aralık 2026, 2. çalışma) — BMW iX ve Schneider Türkiye
- BMW TR teknik veri sayfası ilk yüklemede bir "varsayılan" tablo gösterip birkaç saniye sonra "Model seçin" seçicisini ve seçili
  sürümün tablosunu yüklüyor (adres `…technical-data.html/bmw-ix-xdrive60/otomatik.bmw` olur). Değeri seçici göründükten sonra okuyun.
- BMW model sayfası görselleri sayfa HTML'inde `bmw.scene7.com/is/image/BMW/<ad>` olarak geçiyor (`_fb` = video kapak görseli,
  çoğu kişisiz); kontak sayfası için `?fmt=jpg&wid=640`.
- Schneider Electric TR ürün sayfası `se.com/tr/tr/product/<kod>/` (yoksa "Tüm Ürünler"e yönlenir). Görsel `download.se.com/files?
  p_Doc_Ref=<ref>&p_File_Type=rendition_1500_jpg` (1000 / 800 yok); sekmeyi download.se.com'a götürüp aynı kökenden `fetch`.

## Ek not (22 Aralık 2026) — Volvo EX60 / ES90, BMW i5
- Volvo TR model sayfası görselleri: sayfadaki `img` / `source` `srcset` adresleri (`/images/...`), `?w=1600&format=jpg&quality=90&branch=prod_alias&iar=0`.
  Galeride aynı görselin dikey (4:5, 640×800) ve yatay (16:9) sürümü var; yataylar genelde `-1` ya da `-16x9` sonekli.
- Volvo teknik sayfasındaki "Özellikler → Şarj etme" akordeonu kapalı; `button` metni "Şarj etme" olanlara tıklanınca OBC gücü görünür.
- Volvo destek "Yaklaşık şarj süreleri" makalesinin kimliği modelden bağımsız: `/tr/support/car/<model>/article/0ed816eed33d98cac0a8cc377bc12bc7-83c0c849d91ad5fac0a8cc3751bbe62b-8664b2fa77a7e089c0a8296870d1a409/`.
- BMW i5 genel sayfası `…/bmw-i/i5/bir-bakista.html` (diğer adlar 404); model adresleri `/tr/all-models.html` HTML'inden bulunur.
- VW TR (`binekarac.vw.com.tr`): `assets.volkswagen.com` görselleri yalnızca sayfadaki (base64 parametreli) adresle açılır; adresi sayfa ve
  `.cslider` HTML'inden aynen alın. PNG'ler ağır: `fetch`'leri arka planda başlatıp sonucu ayrı çağrıda okuyun.
- Audi TR: `emea-dam.audi.com/adobe/assets/<urn>/as/<ad>?width=1600`; adresler sayfa HTML'inde. Araç çıktısı ~460 bin karakterde kesiliyor.

## Ek not (23 Aralık 2026) — MG UK, Kia UK, Volvo EC40
- MG UK broşürleri `www.mg.co.uk/brochure` sayfasında listeli (`media.mgmotor.eu/<Model>_Brochure_<Ay>_<Yıl>.pdf`, ~10 MB). MGS5 broşüründe
  görseller DCT RGB (`__disaT` doğrudan çalışır); MG IM5 broşüründe JPXDecode (JPEG 2000) → tarayıcı açamıyor, fotoğraflar
  MG UK model sayfasından (`mgmotor-next.imgix.net/<ad>.jpg?w=1600&q=90&fm=jpg`, sekme imgix görseline götürülerek).
- Teknik tabloyu okumak için görsel akışlarını **silmek yerine sıfırla doldurun** (`P.fill(0,start,end)`), sonra gzip: ofsetler
  bozulmadığı için PDF 1.7 xref akışlı belgeler de `pdftotext` ile açılıyor (görselleri silinen sürümü qpdf onaramadı).
  Parçalar 330 KB (~500 bin karakter) halinde tek tek alınabiliyor.
- Kia UK teknik sayfası (`/uk/new-cars/<model>/specification/`): bölümler kapalı; başlık öğelerine `click()` sonra metin okunur.
  Görseller `kia.com/content/dam/...` aynı kökende; adlarda `-m` / `-t` / `767x` mobil kırpımları atlanmalı.
- Volvo stüdyo görsellerinde araç küçük kalıyor: 16:9 kırpılıp (1000–1100 px) kaydedildi.
- Bir dönüşte ~600 KB'tan büyük webp köprüde kesiliyor; ormanlık / ayrıntılı fotoğrafları tek tek isteyin.

## Ek not (23 Aralık 2026, 2. çalışma) — XPENG Almanya, Xiaomi
- XPENG Almanya (`xpeng.com/de/model/<model>`): sayfa HTML'inde "Technische Daten" PDF'i (`s-cdn.xpeng.com/commoncms/prod/.../<id>.pdf?name=Germany_<Model>_TechSpecs_<AAYYYY>`);
  0,4–0,6 MB → tarayıcıda `fetch`, 300 KB'lık parçalar base64 alınıp bulutta `pdftotext -layout`. Birleşik sütunlarda (X9 "FWD") eşleşmeyi `pdftoppm` sayfa görüntüsüyle doğrulayın.
- XPENG görselleri `s-cdn.xpeng.com` (CORS açık): `<adres>?x-oss-process=image/resize,w_1600/format,jpg/quality,Q_88`; kontak için `w_300`. `Mob` adlı dikey kırpımları atlayın.
- Xiaomi EV (`xiaomiev.com/su7`, `/yu7`): sürüm karşılaştırması ("版本对比") metin değil görsel kart (`s1.xiaomiev.com/.../56-1.png`, `46-1.png`); kartlar tuvale çizilip okunur.

## Ek not (24 Aralık 2026) — smart UK, MG4 EV Urban, Growatt, Schneider Almanya
- smart UK (`uk.smart.com/en/models/hashtag-<one|five>/`): görseller `d3us6q6u6nvlci.cloudfront.net/storyblok/g/<id>/<hash>/<ad>.jpg` (CORS açık);
  `?$smartResponsiveHiDPI$&wid=1600` ile tam boy. Teknik tablo `/specifications/` sayfasında metin olarak.
- Görselleri silinip gzip'lenen PDF neredeyse boş çıkıyorsa (Zeekr 009 broşürü, Growatt veri sayfası) metin eğrilere çevrilmiştir: `pdffonts` boş → sayfa
  `pdftoppm` ile görüntüye çevrilip okunur. Growatt veri sayfası (1,9 MB) 400 KB'lık parçalarla tümüyle alındı.
- PDF'teki CMYK + SMask ürün görseli: `pymupdf` ile `Pixmap(csRGB, Pixmap(doc, xref))` + `extract_image(xref)['smask']` maskesi, beyaz zemine yapıştırılıp kareye tamamlandı.
- Schneider ürün sayfasının ana görseli sayfa HTML'indeki ilk `p_Doc_Ref=..._Image_HR` (download.se.com `rendition_1500_jpg`).

## Ek not (24 Aralık 2026, 2. çalışma) — MG UK, Polestar UK, Sungrow
- MG UK broşürleri `media.mgmotor.eu/<ad>.pdf` (broşür sayfasının HTML'inde tam liste). Görselleri atılıp gzip'lenen PDF (~150–170 KB) tek
  seferde alınır; `pdftotext` xref hatası verir, **PyMuPDF** okur. MG model sayfası görselleri `mgmotor-next.imgix.net/<ad>?w=1600&fm=jpg&q=90`
  (CORS açık; mg.co.uk sekmesinden doğrudan `fetch`). Yapılandırıcı görsellerinin adında `engine-single` / `engine-dual` sürümü belirtir.
- Polestar UK görselleri `polestar.com/dato-assets/<id>/<ad>?w=1600&fm=jpg&q=90` (aynı köken).
- Sungrow: ürün sayfası `sungrowpower.com/en/products/ev-charger/<ürün>`, belgeler `?tab=2` (veri sayfası `info-support.sungrowpower.com/datasheet-materials/...pdf`,
  1 MB → 420 KB'lık 4 base64 parça). Görseller `official-oversears-file.sungrowpower.com/page-assets/<id>.png` (saydam PNG; beyaz zemine çizildi).
- Köprü sınırı: bir dönüşte ~490 KB'lık webp (≈ 650 KB base64) geçti; tam boy görselleri **tek tek** isteyin, aynı çağrıda ikincisi kesiliyor.

## Ek not (25 Aralık 2026) — Polestar 2, Leapmotor B03X, XPENG Almanya, Fronius yardım merkezi, Growatt
- Polestar UK model sayfasında galeri görselleri `dato-assets/94392/<id>-09-<n>-polestar-2-26-overview-gallery-d.png` (`-t` / `-m` tablet / mobil kırpımları atlayın); `?w=1600&fm=jpg&q=90`.
- Leapmotor (`leapmotor.net/models/<model>`): görseller `/images/default-source/<model>/...jpg` (aynı köken, 2480 px); broşür `docs/default-source/<model>-documents/...pdf` (11 MB) → görsel akışları sıfırla doldurulup gzip'lenince ~630 KB, iki parça; PyMuPDF metni okur.
- XPENG Almanya (`xpeng.com/de/model/<model>`): görseller `s-cdn.xpeng.com/commoncms/prod/<tarih>/<id>.jpg` (CORS açık); sayfa HTML'inden düzenli ifadeyle toplanıp kontak sayfası yapılır (dikey görseller mobil).
- Fronius yardım merkezi ürün sayfası (`fronius.com/en/help-center/solar-energy/products/e-mobility/wallbox/wattpilot-flex/<ürün>`): indirme listesinde "Picture Productimage ..." resmi ürün görseli (`~/downloads/Solar%20Energy/Pictures/...png`), aynı kökenden `fetch`.
- Growatt ürün sayfası ana görseli `upload/image/<tarih>.png` (600 px kare); veri sayfasında metin eğri → sayfa `pdftoppm` ile okunur.
- Wallbox Pulsar Plus veri sayfaları (support.wallbox.com) yalnızca çizim içeriyor; ürün fotoğrafı yok.

## Ek not (29 Aralık 2026, 2. çalışma) — OMODA & JAECOO İspanya, Deye, XPENG PDF metni
- OMODA & JAECOO İspanya (`omodajaecoo.es/modelos/<model>`): model sayfası hibrit + EV görsellerini birlikte gösteriyor; EV'yi kapalı ön ızgaradan ve "E5" / "J5 EV" plakasından ayırın. EV teknik sayfası `.../ev-ficha-tecnica` (metin tablo). Görseller `sanity.cdn.drivvn.tech/images/tol8quqm/production/<id>-<g>x<y>.jpg` (CORS kapalı): sekmeyi bir görsele götürüp aynı kökenden `?w=1600&fm=jpg&q=90`. Bir dönüşte iki 1600 px webp (~330 bin karakter) sorunsuz.
- Deye (`deyeinverter.com/product/ev-charger/ev-charger.html`): teknik tablo sayfa metninde; ürün görselleri `/deyeinverter/<tarih>/<ad>.png` (4000 px, beyaz zemin, aynı köken).
- PDF metni için görsel akışlarını sıfırlama sayfa JS'iyle tek adımda: `/Subtype /Image ... stream` ile `endstream` arasını `fill(0)`, sonra `CompressionStream('gzip')`; XPENG teknik belgeleri 0,35–1,1 MB'tan 115–190 KB'a iniyor, üç belge tek dönüşte alınabiliyor.

## Ek not (30 Aralık 2026) — Lynk & Co Almanya, Fox ESS
- Lynk & Co (`lynkco.com/de-de/cars/<model>`): görseller ve PDF'ler `fde-web-prd-001-gdegamg8eeebbuf9.z01.azurefd.net/-/jssmedia/lynkco-global-portal/media-library-2025/...` (CORS kapalı). PDF adresine **gitmeyin** (indirme penceresi açılır); sekmeyi bir görsele götürüp aynı kökenden `fetch`. Model sayfasının HTML'inde adresler `\u002F` kaçışlı; `?mw=640` küçük, parametresiz tam boy. `-exterior-front-l` / `-back-l` görsellerinde ölçü işaretleri (A, B, C) var → seçilmedi.
- Fox ESS: global sitenin ürün sayfasında teknik tablo yok, indirme sayfası filtreyi uygulamıyor; Fox ESS İngiltere (`fox-ess.uk/ev-chargers/`) veri sayfası bağlantısını ve saydam ürün PNG'lerini veriyor. Adı "ChatGPT-Image" olan görseller yapay → kullanmayın.

## Ek not (30 Aralık 2026, 2. oturum) — Leapmotor B03 / C10 AWD, go-e kablo askısı
- Leapmotor model sayfası görselleri sayfa HTML'inde `/images/default-source/<model>/...` (C10 MY27 için `c10-my27/`); `.tmb-0` küçük resimleri ve `b03-mobile-view` dikey kırpımları atlayın. 12 görsellik kontak sayfası tek çağrıda 45 sn'yi aşabiliyor: `__kontak(...).then(r=>window.__k=r)` ile arka planda başlatıp sonucu ayrı çağrıda okuyun.
- Leapmotor broşürleri (5–12 MB): görsel akışları sıfırlanıp gzip'lenince 280–550 KB; 370 bin karakterlik parçalar tek tek alınıp PyMuPDF ile okundu (`pip install pymupdf`).
- go-e mağaza görselleri `shop.go-e.com/wp-content/uploads/shop/articles/<makale no>_<n>_en.jpg` (aynı köken, 562 × 1000).

## Ek not (30 Aralık 2026, 3. çalışma) — Zeekr Avrupa, Fox ESS A Lite
- Zeekr Avrupa (`zeekr.eu/en-nl/models/<model>`): görseller ve ürün föyleri `www.datocms-assets.com/128969/<id>-<ad>` (CORS açık, imgix: `?w=1600&fm=jpg&q=90`; kontak için `?w=300`). Model sayfası HTML'inde 70+ görsel var; `still_0xx_web.jpg` (ortam) ve `1mb_..._cc1e_int_...` (iç, stüdyo) iyi adaylar; `cc1e_ext_3qf_<renk>` yapılandırıcı stüdyo görselleri. Föyler (1–5 MB) görsel akışları sıfırlanıp gzip'lenince 80–300 KB.
- Fox ESS veri sayfaları `fox-ess.com/Public/Uploads/...pdf`: sekmeyi `fox-ess.com`'a götürüp aynı kökenden `fetch`. 480 KB'lık PDF iki 330 bin karakterlik base64 parçayla tümüyle alınıp `pdfimages -list` + PyMuPDF (`Pixmap` + `extract_image(xref)['smask']`) ile ürün görseli beyaz zemine çıkarıldı (310 × 464 px, küçük). İngiltere sayfasındaki `Fox-ESS-wall-chargers-side-by-side.png` (A Lite + A Series) kare kırpıldı.


## Ek not (1 Ocak 2027) — ONVO (NIO), SolaX Türkiye
- ONVO (`onvo.cn/l60`): görseller `cdn-up-public.onvo.cn/www-alps-cn/www/l60/g1.6/soo/<bölüm>/<ad>-desktop.jpg` (CORS açık, 2232–2880 px); `-mobile` dikey kırpımları atlayın. Parametre tablosu `configuration.onvo.cn/index?model_code=L60&scene=office` (metin). Kılavuz PDF 51 MB: tarayıcıda `fetch`, görsel akışları sıfırlanıp gzip → 1,5 MB; 300 KB'lık 5 base64 parça (her biri ~400 bin karakter, araç çıktısı dosyaya düşer), `pdftotext -layout` Çince metni okur.
- SolaX Türkiye (`tr.solaxpower.com/products/<ürün>.html`; küresel sitede `our-products/`): ürün görselleri `/uploadfile/16/<tarih>/<ad>.png` (516 px saydam PNG, aynı köken). Sayfa üst menüsündeki görseller (logolar, inverterler) ilk `img` listesinde; ürün görselleri sayfanın ortasında.

## Ek not (2 Ocak 2027) — ONVO L80 / L90, go-e taban plakası
- ONVO L80 / L90 model sayfaları L60 ile aynı düzen: görseller `cdn-up-public.onvo.cn/www-alps-cn/www/l80/<bölüm>/...-desktop.jpg` (L90'da `l90/g1.3/...`); bazıları `admin-file-upload/<n>/<tarih>/<id>/...` altında. Parametre tablosu `configuration.onvo.cn` sekmesinden `onvo.cn` sayfalarına `fetch` CORS hatası verir → sekmeyi model sayfasına götürün. Kontak sayfası `fetch` + `OffscreenCanvas`; arka planda başlatılan `Promise` bu sitede sonuç yazmadı, doğrudan `await` ile çalıştı (çıktı dosyaya düşer).
- go-e mağaza ürün görselleri `CH-xx-xx_<n>_en.jpg`; olmayan numaralar 500 döner.

## Ek not (2 Ocak 2027, 2. çalışma) — GAC Avrupa, go-e çatı, Sigenergy
- GAC Avrupa (`gacgroup.com/en-eu/suv/<model>`): görseller `eu-www-resouce-cdn.gacgroup.com/static/EU/tenant/cms/common/<ay>/<ad>.webp`. **Sekmeyi bu CDN'e götürmeyin:** sunucu dosyayı indirme olarak gönderiyor (kullanıcıya kaydet penceresi açıldı). `fetch` CORS hatası verir, ama `new Image()` + `crossOrigin='anonymous'` + adrese `?cw=1` eklenince görsel yükleniyor ve tuvale çizilebiliyor (önbellekteki CORS'suz kopyayı atlamak için sorgu parametresi şart). Sayfa görsellerin bir kısmını tembel yüklüyor: önce sayfayı aşağı kaydırıp HTML'deki adresleri toplayın; `-m` adlı mobil / `-pe` kırpımları atlayın. Teknik tablo `/en-eu/configuration/<model>/2024` (metin).
- Sigenergy `wwwstatic.sigenergy.com` görselleri: `fetch` ve `crossOrigin` görsel ikisi de CORS hatası → bu yöntemle alınamadı.
- go-e mağazası: ürün görselleri yine `CH-xx-xx_<n>_en.jpg` (562 × 1000), kareye beyaz kenar PIL ile.
