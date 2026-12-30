# Odak planı — araç modelleri, şarj üniteleri, güneş enerjisi (GES)

**Site sahibinin kararı (10 Aralık 2026):** "Araç geliştirmeyi (3D) durdur, siteyi geliştir, site yapısını düzenle,
yeni araç modelleri ekle, araçlara uygun şarj ünitelerini araştır. Ağırlığımız: araç modelleri, şarj üniteleri, solar yapılar."

Aynı gün verilen yanıtlar:
- Menü: yalnızca sıra değişsin → Araçlar · Ürünler · Güneş Enerjisi · Kurulum · Şarj Haritası (+ TR'de Haberler · Rehber).
- 3D araç (PR #5, `arac-3d` dalı): **tamamen beklesin**, dokunulmaz. Araç sayfaları `gelistirme`'de 3D'siz yeniden kuruldu.
- Araca uygun ünite: araç sayfasında öneri (aracın AC gücüne göre) + ürün sayfasında "uygun araçlar".
- Solar: GES + şarj tanıtım sayfası, mağazada solar ürünler, güneşle şarj uyumlu ünitelerin işaretlenmesi.

## Kurallar (CLAUDE.md'de de)
- (22 Aralık 2026: artık üreticinin her ülkedeki resmi kaynağı geçerli, önce Türkiye.) Araç değerleri yalnızca üreticinin **resmi Türkiye** kaynağından (kaynak + belge tarihi + erişim tarihi). Kaynakta
  ayrıca yazmayan alan boş; çıkarım yazılmaz (ör. "arkadan itiş" → motor sayısı yazılmaz).
- İstasyon gücüyle verilen süre ("100 kW istasyonda 26 dk") aracın en yüksek DC gücü sayılmaz → DC boş.
- Ürün değerleri üreticinin ürün / veri sayfasından; fiyat yok. Güneşle şarj işareti yalnızca üretici kaynağında açıkça
  yazıyorsa, gereken ek donanımla (sayaç, enerji yöneticisi, Powerwall vb.).
- Tasarruf / geri ödeme / üretim rakamı kaynaksız yazılmaz.

## Yapılanlar
### 2026-12-10 — `aaf9b28` (PR #4)
- Menü sırası; masaüstü menü 1280 px üstü (1024'te öğeler iki satıra kırılıyordu).
- 15 yeni kaynaklı araç (toplam 31): BYD Atto 2 / Seal U / Sealion 7, Kia EV3, Hyundai Inster, Škoda Elroq / Enyaq,
  Opel Frontera Elektrik, Citroën ë-C3, Peugeot E-208, Renault 5 E-Tech, Mercedes CLA 200+, BMW iX1 eDrive20,
  Volvo EX40, MINI Countryman E. Marka eklendi: Škoda, Opel, Citroën, MINI.
- `/araclar/:slug` (TR/EN/AZ): bilgiler, kaynaklar, uygun şarj üniteleri (`src/lib/uyum.ts`), teklif bağlantısı ("Aracım: …").
- Ürün sayfasında "bu üniteyle tam AC gücünde şarj olabilen araçlar".
- `/gunes-enerjisi` (TR/EN/AZ); mağazada "Hibrit inverter" kategorisi ve "Güneşle şarj uyumlu" sekmesi; teklif formu `?ges=1`.
- Yeni ürünler: SMA eCharger 22, Huawei SCharger-7KS/22KT, GoodWe HCA G3 (şarj); Huawei SUN2000-3–10KTL-M1,
  Fronius Symo GEN24 10.0 Plus, SMA Sunny Tripower Smart Energy, GoodWe ET PLUS+ (inverter).
- Güneşle şarj bilgisi eklenen mevcut üniteler: Wallbox Pulsar Plus / Plus Socket / Max, Zaptec Go 2, Tesla Wall Connector.
  Vestel EVC04, ABB Terra AC, Schneider EVlink Pro AC kaynaklarında güneş özelliği yok → işaretsiz. Easee Charge Core:
  Easee'nin genel makalesi Equalizer ile güneş şarjından söz ediyor ama Charge Core adını anmıyor → işaretsiz.

### 2026-12-10 (zamanlanmış çalışma) — adım 1–3 (PR #4)
- `b22f1e0` `/araclar`: AC filtresi (7,4 kW'a kadar / 10,5–11 kW / 22 kW; paket farkı varsa her değer kendi sınıfında),
  "yalnızca kaynaklı modeller", DC gücüne göre sıralama (DC'si kaynakta olmayanlar sonda). Filtreler adreste: `?ac=k22&kaynakli=1&sira=dc`.
- `e3b56ad` Araç sayfası: evde yaklaşık şarj süresi tablosu (7,4 tek faz / 11 / 22 üç faz). Süre = batarya ÷ aracın alacağı güç;
  yalnızca kesin olan satırlar hesaplanır (üç fazlı araç + üç fazlı ünite; tek fazlı araç + 7,4 kW). Varsayımlar sayfada.
- Ana sayfa: ürün vitrininin altına "Araçlar" (AC gücüne göre kısayollar + kaynaklı 6 örnek araç; tembel yüklenir) ve
  "Güneş enerjisi + şarj" bölümleri. Eski statik araç kartları (kaynaksız "SUV / Sedan" etiketleri) kaldırıldı.

### 2026-12-11 (zamanlanmış çalışma) — adım 4 (PR #4)
- 3 yeni kaynaklı araç (toplam 34): **Peugeot E-3008** (3008 teknik broşürü "Elektrik 210 hp": 73 kWsa, AC 11, DC 160),
  **Ford Puma Gen-E** (teknik föy Haziran 2025: net 43 kWh, önden çekiş, DC 100; AC 11 şarj süresi satırından),
  **Volkswagen ID. Buzz Pure** (VW Ticari Türkiye: 63 kWh, AC 11, "DC Şarj Kapasitesi 165 kW'a kadar").
- Yeniden denenip yine eklenemeyenler: Fiat 600e (TR teknik sayfa batarya / AC yazmıyor; "100kw'lık DC hızlı şarj soketi"
  ifadesi istasyon mu araç mı belirsiz), Dacia Spring (tablo hâlâ JS ile yükleniyor), Cupra Tavascan (TR kaynağı bulunamadı),
  VW ID.4 (TR sayfası yalnızca 125 kW / menzil; batarya, şarj yok), VW ID.7 (TR model listesinde yok),
  Ford Explorer EV (teknik föy Ağustos 2026'da net 52/58/79 kWh ve DC 105/145/185 var ama metinden sütun eşleşmesi kesin
  çıkarılamadı → PDF'i görsel olarak açan bir çalışmada eklenmeli), Kia EV4 (TR sayfası yalnızca 81,4 kWh; şarj gücü yok).

### 2026-12-11 — adım 5 (PR #4)
- Mağazaya 2 güneşle şarj uyumlu ünite: **Fronius Wattpilot Flex Home 11 C6 / 22 C6** (ürün sayfası: 11/22 kW, 1↔3 faz otomatik,
  6 m Tip 2 kablo, IP66, LAN + Wi-Fi; güneş fazlasıyla 1,38–11/22 kW, "ek bileşen gerekir") ve **SolarEdge Home EV Charger (EU)**
  (veri sayfası DS-000191-EU, 17 Haziran 2024: 4,6–22 kW, IP54 / IK10, RDC-DD ≥ 6 mA, 3 yıl; uyumlu SolarEdge inverter şartı).
  İkisinde de "Türkiye'de satışı doğrulanmadı" notu. Wattpilot kullanım kılavuzu PDF'i okunamadı (IK, DC 6 mA, OCPP boş).

### 2026-12-11 — adım 7 (PR #4)
- `/araclar/sarj-tablosu` (TR/EN/AZ): batarya + AC'si kaynaklı tüm araçlar tek tabloda — 7,4 kW (tek faz) / 11 / 22 kW (üç faz)
  ünitede aracın alacağı güç ve yaklaşık süre (araç sayfasındaki `evSarjSureleri` ile aynı), uygun ünite sayısı, sıralama
  (ad / AC / 11 kW süresi). Mobilde tablo kendi içinde kayar, araç sütunu sabit. `/araclar` ve araç sayfalarından bağlantı; sitemap'te.
- Adım 6 atlandı: firmanın yazılı görsel izni gelmeden yapılamaz.

### 2026-12-11 (akşam) — adım 8, 9, 10 (PR #4)
- `a005349` Ürün (şarj ünitesi) sayfası: "bu üniteyle tam AC gücünde şarj olabilen araçlar" artık tablo — batarya, aracın alacağı güç,
  boştan doluya yaklaşık süre (`uniteIleSure`: batarya ÷ aracın en yüksek AC gücü; araç sayfasıyla aynı hesap), kısadan uzuna.
  Bataryası kaynakta olmayan araçta süre "—". Varsayımlar sayfada; mobilde tablo kendi içinde kayar, araç sütunu sabit.
- `53205d0` `/araclar` kartlarında "Ev şarjı 10,5–11 kW" gibi AC sınıfı rozeti (paket farkında her sınıf ayrı; tıklayınca filtre);
  araç sayfasında bilgi tablosunun altında "Aynı ev şarj gücü sınıfı: … · N araç daha" → `/araclar?ac=…`.
- Adım 10: canonical zaten yalnızca yol (`/araclar?ac=k22` → `https://cargeway.com/araclar`) — değişiklik gerekmedi.
  Araç sayfalarına JSON-LD `Car`: ad, marka, model, adres, çekiş (kaynakta varsa) ve batarya / en yüksek AC / DC gücü
  (`additionalProperty`, KWH / KWT); kaynakta olmayan alan eklenmez. Sayfadan çıkınca etiket kaldırılır.

### 2026-12-12 (zamanlanmış çalışma) — adım 13, 14, 15 (PR #4); adım 11 denendi
- Adım 13: şarj tablosunda "uygun ünite" sütunu her araçta aynıydı (13 ünite, 9'u güneşle uyumlu) → **"Yeterli ünite gücü"**:
  aracın en yüksek AC gücünü karşılayan en küçük ünite (≤ 7,4 → 7,4 kW tek faz; ≤ 11 → 11 kW; üstü 22 kW üç faz; `yeterliUnite`).
  Altında "N uygun ünite →" araç sayfasındaki `#uygun-uniteler` bölümüne kaydırır.
- Adım 14: ürün sayfalarına JSON-LD `Product` (ad, marka, model, kategori, güç seçenekleri KWT, faz, IP, IK, kablo, verim, MPPT,
  güneşle şarj). Fiyat / stok / yorum yok → `offers` eklenmedi.
- Adım 15: `/gunes-enerjisi` "Hangi ünite ne ister?" tablosu: güneşle şarj için gereken ek donanım (sayaç / enerji yöneticisi /
  inverter / ev bataryası; kaynakta adı yoksa "Kaynakta adı yok — kurulumda doğrulanmalı") ve otomatik 1 ↔ 3 faz geçişi
  (yalnızca kaynakta yazıyorsa). Veri: `magaza.ts` → `gunes.gerekli`, `gunes.fazGecisi` (mevcut kaynaklı notlardan).
- Adım 11 (Ford Explorer EV): resmi TR teknik föy bulundu (ford.com.tr/ford-store-araclar/elektrikli-explorer → "Teknik Föy",
  `explorer-teknikfoy-agustos-2026.pdf`, 4 sayfa) ama bu ortamdan PDF sayfa görüntüsü alınamadı (sunucu ağ izni yok, tarayıcı PDF
  görüntüleyicisi tıklanamıyor). Açık kalır. Ayrıca Ford TR listesinde **Ford Capri (elektrikli)** var → adım 16.

### 2026-12-12 (zamanlanmış çalışma, akşam) — adım 17, 18 (PR #4); adım 16 denendi
- Adım 17 (`6f03834`): ortak `useHashKaydir` kancası (`src/lib/useHashKaydir.ts`); `/gunes-enerjisi#gunes-uniteler` ve yeni
  `#hibrit-inverterler` adresle gelindiğinde bölüme kayar. Araç ve ürün sayfalarındaki "güneşle şarj" bağlantıları artık
  doğrudan `#gunes-uniteler` tablosuna gider. Araç ve yasal sayfalardaki aynı kod bu kancaya taşındı.
- Adım 18 (`b4057b9`): araç sayfasında uygun ünitelerin üstünde "Hepsi N / Güneşle şarj uyumlu M" düğmeleri (yalnızca iki
  grup da doluysa; adres değişmez, araç değişince sıfırlanır).
- Adım 16 (Ford Capri): ford.com.tr model sayfası yalnızca motor (140 kW / 250 kW) ve "DC'de 185 kW'a kadar" yazıyor; hangi
  sürüme ait olduğu, batarya ve AC yok. Teknik föy `capri-teknikfoy-agustos-2026_1.pdf` (cdnepws.azureedge.net) bu ortamdan
  açılamadı (ağ izni yok, otomatik çalışmada adres onayı verilemiyor) → eklenmedi; kullanıcıdan PDF istendi (SORULAR 49).

### 2026-12-15 (zamanlanmış çalışma) — sabit iş: Ford Explorer + Capri; adım 28, 29 (PR #4)
- Ford Türkiye teknik föyleri (Explorer ve Capri, Ağustos 2026) yerleşik tarayıcıdan indirilip sayfa görüntüsü olarak okundu.
  Föyde sütunlar motor gücüne göre: 125 kW (52 kWh net, DC 145), 140 kW (58 kWh net, DC 105; Explorer'da Select ve Premium),
  250 kW (79 kWh net, DC 185). Her güç ayrı sayfa (`ford-explorer-125` … `ford-capri-250`; `fordSurumu` yardımcısı).
  AC gücü föyde yok (yalnızca %0–100 süresi) → boş; çekiş, motor sayısı, soket de yok. Fotoğraflar broşür PDF'lerinden (4'er).

### 2026-12-16 (2. zamanlanmış çalışma) — sabit iş: Megane E-Tech doğrulama + fotoğraf, KONA Elektrik fotoğraf; adım 34, 36
- Megane E-Tech: model sayfasındaki yeni broşür (14112025, Kasım 2025) metni okundu (görseller çıkarılıp küçültülmüş PDF bulutta
  `pdftotext` ile): net 60 kWh, "130 kW DC şarj gücü ve 11 kW AC şarj gücü" → AC [7,4, 22] yerine [11]; çekiş teknik özellikler
  sayfasından "önden çekiş". Yöntem `docs/fotograf-alma.md`'ye eklendi. Yeni model eklenmedi (Kia EV4/EV5, Renault 4 yine listede yok).
- Adım 35 SORULAR 56/1 yanıtını bekliyor.

### 2026-12-16 (zamanlanmış çalışma) — sabit iş: Kia EV2 + Niro EV
- Kia Türkiye teknik özellikler sayfalarından: **EV2** (Cool & Elegance 42,2 kWh; Long Range 61,0 kWh notta; AC 11 kW süre
  satırının başlığından; DC yalnızca istasyon gücüyle → boş) ve **Niro EV** (64,8 kWh, AC 11, "Maksimum şarj gücü (kW) 73" → DC 73).
  Fotoğraflar model sayfalarındaki föy PDF'lerinden (CMYK; tarayıcıda ters çevrilip RGB'ye alındı, otomatik kontrast).
- CMYK görselleri doğrudan tarayıcıda çevirme yöntemi `docs/fotograf-alma.md`'ye eklendi (`__disaT`).

### 2026-12-13 (zamanlanmış çalışma) — adım 19, 20, 21 (PR #4)
- Adım 19 (`91ff011`): `/urunler` "Güneşle şarj uyumlu" sekmesinde açıklamanın yanında "Hangi ünite ne ister? →"
  (`/gunes-enerjisi#gunes-uniteler`); "Hibrit inverter" sekmesinde "Hibrit inverterler →" (`#hibrit-inverterler`).
- Adım 20 (`fa81470`): `/araclar/sarj-tablosu` araç adına göre arama (ı/i farkı yok sayılır) + marka seçimi (yalnızca tablodaki
  markalar, sayılarıyla); "N / 32 araç gösteriliyor · Filtreleri temizle"; sonuç yoksa bilgi kutusu. Arama kutularında
  (bu sayfa ve `/araclar`) tarayıcının kendi temizle düğmesi gizlendi (mobilde iki "×" görünüyordu).
- Adım 21 (`6430204`): ana sayfa güneş bölümündeki "N güneşle şarj uyumlu ünite" ve "N hibrit inverter" rozetleri güneş
  sayfasındaki ilgili bölüme giden bağlantı oldu.

### 2026-12-17 (zamanlanmış çalışma) — sabit iş: Kia EV6 + EV9 fotoğrafları; adım 37, 38
- Yeni model eklenmedi (aday listesindeki modellerin TR kaynağı yine yok; bu çalışmada yeniden aranmadı). Fotoğrafsız
  araçlardan Kia EV6 ve EV9'a "Özellikler" sayfalarındaki föy PDF'lerinden 2'şer fotoğraf (Flate + CMYK JPEG; yöntem
  `docs/fotograf-alma.md` 17 Aralık notu, `__disaK`).
### 2026-12-17 (2. zamanlanmış çalışma) — sabit iş: Škoda Elroq / Enyaq, Peugeot E-208, Citroën ë-C3 fotoğrafları; adım 40, 41
- E-208: Peugeot TR "Model Broşürleri" sayfasındaki teknik broşür PDF'i (Haziran 2025). Škoda (PDF yok) ve Citroën
  (dijital katalog PDF'inde tek küçük görsel) için resmi TR model sayfaları — site sahibinin 17 Aralık kararı. Yöntem
  `docs/fotograf-alma.md` (CDN adresine gidip aynı kökenden alma). Fotoğraflı araç sayfası 27.

### 2026-12-18 (zamanlanmış çalışma) — sabit iş: Opel Frontera Elektrik, Volvo EX30 / EX40, BMW iX1 fotoğrafları; adım 42, 43
- `89f601e` Fotoğraflar resmi TR model sayfalarından (TR broşür PDF'i yok): Frontera 2 (Opel sayfasında elektrikli sürüme ait yalnızca 2 dış görsel), EX30 4, EX40 4, iX1 3 (kişi odaklı şarj fotoğrafları seçilmedi). Fotoğraflı araç sayfası 31.
- `d4dcac6` Adım 42, `14098c5` adım 43. Adım 12 yeniden denendi: Kia TR (EV2/3/6/9), Renault TR (R5/Megane/Scenic), Toyota TR (yalnızca hibrit) listelerinde aday modeller hâlâ yok.

### 2026-12-19 (2. zamanlanmış çalışma, aynı saatte paralel başladı) — sabit iş: BYD SEAL U EV fotoğrafı; adım 48, 50
- İki çalışma aynı anda başladı; diğeri BYD ATTO 2 / Dolphin / Seal / Sealion 7 + adım 47, 49'u önce gönderdi. Bu çalışmanın
  aynı işleri atıldı, onun üzerine kuruldu.
- `92faa47` SEAL U EV: resmi model sayfasından 4 fotoğraf (ön, arka, gösterge paneli, ön koltuklar; ilk görsel araca göre kırpıldı).
  Fotoğraflı araç sayfası 40. Kalan fotoğrafsızlar: BYD ATTO 3 (model sayfasında yalnızca 1–2 görsel), Tesla Model Y.
- `488e80d` adım 48, adım 50 (sitemap ↔ JSON-LD `image` 6 sayfada birebir aynı doğrulandı: Kia EV6 / EV9, Ford Explorer 140,
  SEAL U, T10F, EN EV9).

### 2026-12-21 (zamanlanmış çalışma) — sabit iş: yeni model Tesla Model 3; adım 54 (Model Y), adım 45 (ABB, Huawei)
- `f7fc522` **Tesla Model 3** (katalogdaki "Model 3 Highland" → sayfada "Model 3"): Tesla Türkiye Model 3 sayfası, temel sürüm
  (Arkadan Çekiş, "Maksimum Supercharging 175 kW") + 4 fotoğraf (yol, ön, arka, iç). Batarya / AC / soket sayfada yok; Model 3'ün
  `tr_tr` kılavuzu yok (404). Araç sayfası 43.
- `a61eca4` adım 54: Model Y sayfası temel sürüm ("Model Y", Arkadan Çekiş, en fazla 175 kW); Premium (RWD / AWD) ve Performance
  250 kW notta. Katalog adı "Model Y Long Range" iç anahtar olarak kaldı (sayfada "Model Y").
- `509f436` adım 45: ABB Terra AC (ABB Türkiye sayfasındaki TR broşür PDF'i, Kasım 2020; 2 küçük görsel) ve Huawei SCharger
  (solar.huawei.com/tr ürün sayfası; 3 görsel). Fotoğraflı ürün: 3 / 20.
- BMW i4 denendi: TR teknik veri sayfasının adresi "eDrive40" ama tablo 295 kW dört çeker (81,1 kWh) gösteriyor; model genel bakış
  sayfası eDrive40 için 160 kW yazıyor → çelişki, eklenmedi (SORULAR 65/3).

### 2026-12-21 (2. zamanlanmış çalışma) — sabit iş: yeni model BMW iX xDrive60; adım 45 (Schneider kablo 5 m), adım 57
- `426a8f6` **BMW iX xDrive60** (katalogdaki "iX xDrive50" → TR teknik veri sayfasında seçilebilen tek sürüm xDrive60; katalog adı
  güncellendi): `bmw.com.tr/tr/all-models/i-series/ix/bmw-ix-technical-data.html` "Model seçin: BMW iX xDrive60" → dört çeker,
  109,1 kWh, AC 11 / 22 kW, DC 195 kW. Seçim yüklenmeden önce tabloda 108 kWh görünüyordu → notta. Model sayfasından 4 fotoğraf
  (`bmw.scene7.com`). Araç sayfası 44.
- BMW i5 denendi: `bmw-i5-teknik-veriler.html` tablosu i5 değil (455 kW, 4.953 mm uzunluk, 3.000 mm aks — iX'e benzer); genel bakış
  SSS'si eDrive40 için "200 kW DC Şarj teknolojisi", xDrive40 için 205 kW, 22 kW AC "standart" diyor; batarya yok → eklenmedi.
  BMW iX3 (NA5) TR sayfası "Beni bilgilendirin" (satışta değil), teknik tablo yalnızca çekiş.
- `f2ea6d1` adım 45: Schneider EVlink kablo 5 m (EVP1CNS32322) — se.com/tr ürün sayfası görseli (1500 px). 7 m (EVP1CNL32322) TR
  sitesinde yok. Huawei SUN2000-KTL-M1 Huawei Türkiye konut listesinde yok (yerine SUN2000-5–12K-MAP0 var; `/tr/products/
  sun2000-3-4-5-6-8-10ktl-m1/` 404) → TR kaynağı yok. Fotoğraflı ürün: 4 / 20.
- `63d5860` adım 57: `FotoKaynagi.kartKapla` — ortamda çekilmiş geniş fotoğraflı üründe kart görseli `object-cover` (Huawei SCharger);
  beyaz zeminli kare görseller `object-contain` kalır.

### 2026-12-22 (zamanlanmış çalışma) — sabit iş: yeni modeller Volvo EX60 + ES90; adım 58 (BMW i5), 59 (Schneider kablo kaynağı)
- `ed94356` **Volvo EX60** (P10 AWD: dört çeker, 95 kWh nominal, AC 22 kW — "22 kW Yerleşik Şarj Cihazı (OBC)" + destek tablosu 32 A → 22 kW)
  ve **Volvo ES90** (Twin Motor Performance: dört çeker, 106 kWh nominal, AC 11 kW — "11 kW OBC" + destek tablosu 16 A → 11 kW).
  DC: teknik sayfadaki "%10–80 (DC 400 / 350 kW)" istasyon gücü → boş. Kaynak: Volvo TR teknik özellikler + destek "Yaklaşık şarj
  süreleri" (MY2027, güncel 02.11.2026). Model sayfalarından 4'er fotoğraf. Katalogdaki **Volvo EX90 Volvo TR listesinde yok**
  (`/tr/cars/ex90-electric/` 404; liste: EX30, EX40, EC40, EX60, ES90) → SORULAR 67/2. Araç sayfası 46.
- `c8455ba` adım 58: BMW TR i5 teknik veri sayfası düzelmiş (seçici: eDrive40 / xDrive40 Sedan / M60) → **i5 eDrive40**: arkadan itiş,
  81,2 kWh, AC 11, DC 205 (21 Aralık'ta genel bakış SSS'si 200 kW diyordu → notta). "Bir bakışta" sayfasından 4 fotoğraf. Araç sayfası 47.
- `ec18d6f` adım 59: Schneider kablo 5 m kaynağı se.com/tr (ürün adı faz / uzunluk / akım / iki uçta T2'yi doğruluyor; teknik tablo yok).

### 2026-12-22 (canlı oturum) — site sahibi: "Görseli olmayan araçlar var hala"
- Önceki "hepsi fotoğraflı" notu yalnızca **sayfası olan** araçları sayıyordu; listede 13 model temsili görselle duruyordu.
- 6'sına resmi TR sayfasından fotoğraf + araç sayfası: Tesla Model S Plaid, BMW i4 (değer yok: TR sayfaları çelişkili), Audi Q4 SUV e-tron,
  VW ID.4 Pure, Mercedes EQE Sedan / EQB (TR sayfaları açık ama satış listesinde yok; tek 696 px görsel, teknik değer yok).
- "Kaynaklı bilgi" sayacı ve süzgeci artık en az bir kaynaklı değeri olanları sayıyor (`teknikBilgiVar`).
- **Kalan 7 (üreticinin TR sitesinde yok, kurala uygun fotoğraf kaynağı yok):** VW ID.3, Audi Q8 e-tron, Volvo EX90, Peugeot e-308
  (308 teknik broşürü 2026'da elektrikli sürüm yok), Ford Mustang Mach-E, Toyota bZ4X, Honda e:Ny1 → site sahibinin kararı (SORULAR 68).

### 2026-12-22 (canlı oturum, 2) — global araç sayfası, Çinli modeller
**Site sahibinin kararı:** "sayfadaki yazıyı değiştirelim, AZ ve EN dilleri ekledik, sayfa global olsun, her yerden fotoğraf alabilirsin, Çinli araçlardan daha çok model ekleyelim."
- `/araclar` metinleri (TR/EN/AZ) "Türkiye'de satılan" yerine global. Kural güncellendi: fotoğraf ve değer, üreticinin herhangi bir ülkedeki resmi sitesinden olabilir (önce TR); aşağıdaki "yalnızca TR" kuralları bu kararla geçersiz.
- 17 yeni Çinli model, 7 yeni marka: BYD Dolphin Surf / Tang / Han; MG4, MGS6; XPENG G6, G9; Zeekr 7X, X, 001; Leapmotor T03, B10, C10; Geely EX5; NIO ET5; Xiaomi SU7, YU7.
- Fotoğrafsız kalan 7 model tamamlandı (EX90, E-308, e:Ny1, bZ4X, Mach-E, Q8 e-tron, ID.3 Neo). Toplam 77 model, hepsi fotoğraflı.
- Değeri boş: Xiaomi SU7 / YU7 (sürüm bazında okunamadı), Peugeot E-308 (55 / 58 kWh çelişkisi).
- Sıradaki Çinli adaylar: XPENG P7+ / X9, NIO EL6 / ET7, MG ZS EV (~~MGS5 EV, MG IM5~~ 23 Aralık), BYD Seagull / Sealion 5 EV, Omoda E5, Jaecoo J5 EV, GWM ORA 03, Hongqi, Lynk & Co 02, Denza Z9 GT, Zeekr 7GT.

### 2026-12-22 (canlı oturum, 3) — site yapısı: hazır HTML, marka görünümü
- Site sahibinin onayıyla: 324 sayfa derlemede hazır HTML (başlık, açıklama, hreflang, JSON-LD, araç / ürün fotoğraflı paylaşım görseli).
  Bilinmeyen adresler ve istasyonlar `app.html` kabuğuna düşer. Bakım modunda canlı derlemede içerik üretilmez.
- `/araclar` ilk görünümü marka kartları (`MarkaKartlari`); süzgeç / arama / sıralama açılınca model kartları.
- Yavaş mobil ölçümünde (yerel) içeriğin görünmesi: ana sayfa 1,4 → 0,6 sn, `/araclar` 2,0 → 0,8 sn, araç sayfası 2,5 → 1,4 sn.

### 2026-12-22 (canlı oturum, 4) — yeni ana sayfa ve marka sayfaları
- Ana sayfa yeniden tasarlandı: tam ekran araç fotoğrafı, araç seçince evde yaklaşık şarj süresi; noktalı Türkiye haritası (şehir kısayolları),
  araç şeridi, ürünler, gerçek GES fotoğrafı, kurulum teklifi, kısa haber listesi. Telefonda 15.550 → 6.560 px.
- "Nasıl çalışır" ve "Neden CargeWay" (çoğu "yakında" olan) bölümleri kaldırıldı; alt menüdeki bağlantıları da.
- 26 marka sayfası × 3 dil (`/araclar/marka/<slug>`), sitemap 402 adres. Başlık yazı tipi Archivo.
- Yeni AZ metinleri (`ana`, `markaSayfa`) ana dili AZ olan biri tarafından okunmalı.

### 2026-12-23 (zamanlanmış çalışma) — sabit iş: MGS5 EV + MG IM5; adım 12 (Kia EV4 / EV5), adım 61 (Volvo EC40); adım 63 denendi
- **MGS5 EV SE Long Range** ve **MG IM5 Long Range**: MG Birleşik Krallık broşür PDF'lerinden (media.mgmotor.eu, yayın tarihi Haziran 2026) çekiş, net batarya, AC, DC, soket. MGS5 fotoğrafları broşürden; IM5 broşür görselleri JPEG 2000 olduğundan MG UK model sayfasından.
- **Kia EV4 Long Range** ve **Kia EV5**: Kia UK teknik özellik sayfalarından batarya, çekiş, AC 11 kW (şarj süresi satırı başlığından); DC satırları istasyon gücü → DC boş. Fotoğraflar Kia UK model sayfalarından.
- **Volvo EC40 Single Motor Extended Range**: Volvo TR teknik özellikler (RWD, 82 kWh nominal) + destek "EC40 Şarj süreleri" (azami 11 kW, model yılı 2027); fotoğraflar Volvo TR model sayfasından.
- Adım 63: Peugeot E-308 için Peugeot UK fiyat / donanım kılavuzu (new-308-price-spec-guide.pdf) okundu → 2021 tarihli, E-308 yok. XPENG P7+ / X9 BAE sayfalarında batarya / şarj gücü yok (yalnızca çekiş) → eklenmedi.
- Toplam 82 model, hepsi fotoğraflı.

### 2026-12-23 (2. zamanlanmış çalışma, aynı saatte paralel başladı) — sabit iş: XPENG P7+ ve X9; adım 63 (Xiaomi), 67 (XPENG)
- İki çalışma aynı anda başladı; diğeri Volvo EC40'ı önce gönderdi → bu çalışmanın EC40 commit'i atıldı, onun üzerine kuruldu.
- **XPENG P7+ RWD Long Range** (net 74,2 kWh, AC 11 üç faz, DC 446, arkadan itiş, CCS2) ve **XPENG X9 Long Range** (net 106,7 kWh, AC 11, DC 542,
  önden çekiş; soket belgede yok): XPENG Almanya model sayfalarındaki PDF'ler (Kasım 2026, "öngörülen veriler, homologasyona tabi"). X9 sütun
  eşleşmesi sayfa görüntüsüyle doğrulandı. 4'er fotoğraf Almanya model sayfalarından.
- Xiaomi SU7 temel 73 kWh; YU7 Standard arkadan itiş, 73 kWh (sürüm kartları görsel). Toplam 84 model, hepsi fotoğraflı.

### 2026-12-23 (canlı oturum) — mağaza: aksesuarlar ve ürün fotoğrafları
**Site sahibinin isteği:** "şarj üniteleri ve şarj aksesuarlarını da çeşitlendirip resimlerini ekleyebilir miyiz" → kararlar: ürün fotoğrafı ve değerleri üreticinin her ülkedeki resmi sitesinden (önce Türkiye); aksesuar türleri: kablolar, taşınabilir şarj cihazı, stand ve kablo askısı, adaptörler.
- Yeni kategoriler: `tasinabilir`, `adaptor`, `aksesuar` (TR/EN/AZ sekmeleri). 16 yeni ürün (Juice Technology, Wallbox, Easee, Zaptec), hepsi fotoğraflı.
- Fotoğraf eklenen mevcut ürünler: Wallbox Pulsar Max, Tesla Wall Connector, Easee Charge Core, Zaptec Go 2, SMA eCharger, SMA STP Smart Energy, Huawei SUN2000-KTL-M1. Mağazada 36 ürünün 27'si fotoğraflı.

### 2026-12-23 (3. zamanlanmış çalışma) — sabit iş: Leapmotor B05 + Polestar 4; mağaza: Fronius / GoodWe fotoğrafları, go-e Gemini flex 2.0; adım 66, 70
- Yeni modeller (Çinli ağırlık): **Leapmotor B05 ProMax** (global broşür PDF: tek motor, arkadan itiş, 67,1 kWh, OBC 11 kW; DC broşürde 174 kW, model sayfasında 168 kW → çelişki, boş bırakıldı, SORULAR 71) ve **Polestar 4 Rear motor** (Polestar UK teknik özellikler: arkadan itiş, "100 kWh", AC 11 / DC 200 kW; Polestar 4 Çin'de üretiliyor, Geely grubu). Yeni marka: Polestar. 4'er fotoğraf model sayfalarından.
- Mağaza: Fronius Symo GEN24 Plus (Fronius TR teknik veri adresi uluslararası siteye yönleniyor → uluslararası ürün sayfası) ve GoodWe HCA G3 fotoğrafları; yeni ürün **go-e Charger Gemini flex 2.0** (taşınabilir, 11 / 22 kW; go-e ürün sayfası, 2 fotoğraf). Autel MaxiCharger AC Compact 2 denendi: TR sayfası 403 (Access Denied), AB ürün sayfasında teknik tablo yok → atlandı.
- Adım 66 (Renault 4 E-Tech, Renault UK) ve 70 (sabit sayılar) yapıldı.
- Yöntem notu: yalnızca metin gereken büyük broşürde (B05, 6,4 MB) görsel akışları atılıp gzip'lenen ~100 KB'lık PDF tek seferde alındı; `pdftotext` xref hatası verdi, **PyMuPDF** (`pip install pymupdf`) sorunsuz okudu.

### 2026-12-24 (zamanlanmış çalışma) — sabit iş: smart #1 + #5; mağaza: GoodWe ET PLUS+ / Schneider Pro AC fotoğrafları, Growatt THOR; adım 67, 68
- Yeni modeller (Çinli ağırlık): **smart #1 Premium** (net 62 kWh, AC 22 / DC 150 kW, arkadan itiş) ve **smart #5 Premium** (net 94 kWh, AC 22 / DC 400 kW, arkadan itiş) — smart UK teknik özellik sayfaları (`uk.smart.com/en/models/hashtag-one|hashtag-five/specifications/`, metin tablo). Yeni marka: smart. 3'er fotoğraf model sayfalarından (iç mekân fotoğrafı sayfada yok).
- Denenip atlananlar: Zeekr 7GT hiçbir Zeekr ülke sitesinde yok (404); Zeekr 009 Tayland sayfasında şarj gücü yok, broşür PDF'i yalnızca görsel (metin yok).
- **Adım 68:** XPENG G6 / G9 Almanya / Avusturya Kasım 2026 PDF'leri BAE 2025 değerlerinden farklı (yeni model yılı): G6 LR net 80 kWh / DC 451 kW (önce 84 / 280), G9 LR net 92,2 kWh / DC 525 kW (önce brüt 98 / 300). Kaynak tarihli Avrupa belgesine çevrildi, eski değerler notta; SORULAR 72.
- **Adım 67:** MG4 EV Urban Premium Long Range (MG UK broşürü Aralık 2026: önden çekiş, tek motor, net 52,8 kWh, AC 11 / DC 87 kW, "Combined Type 2 and CCS"); 4 fotoğraf MG UK model sayfasından. MG UK'de ZS artık yalnızca hibrit / benzinli broşürde.
- Mağaza: **GoodWe ET PLUS+** (en.goodwe.com ET PLUS+ Series sayfası ürün görseli) ve **Schneider EVlink Pro AC** (Schneider Almanya ürün sayfası ana görseli) fotoğraflandı; yeni ürün **Growatt THOR 07/11/22AS-P-EW1** (Çinli üretici; Ekim 2026 veri sayfası — metin eğrilere çevrilmiş, sayfa görüntüsünden okundu; ürün görseli PDF'teki CMYK + SMask görsel). SolarEdge Home EV Charger: hem veri sayfası hem ürün sayfası Cloudflare korumalı (403) → atlandı.

### 2026-12-24 (2. zamanlanmış çalışma) — sabit iş: smart #3 + MG Cyberster; mağaza: Schneider 7 m kablo fotoğrafı, Sungrow AC22E-01; adım 76, 77, 74 (kısmi)
- Yeni modeller (Çinli ağırlık): **smart #3 Premium** (smart UK teknik özellikler: arkadan itiş, net 62 kWh, AC 22 / DC 150 kW) ve **MG Cyberster Trophy** (MG UK broşürü Ağustos 2026: arkadan itiş, net 74,4 kWh, AC 7 / DC 144 kW, "Combined Type 2 and CCS"). 3'er fotoğraf model sayfalarından.
- **Adım 76:** MG IM6 100 Long Range (MG UK broşürü; dosya adında tarih yok, PDF oluşturulma tarihi 22 Aralık 2026: arkadan itiş, "motor at rear", net 96,5 kWh, AC 11 / DC 396 kW, Tip 2 / CCS); 3 fotoğraf MG UK model sayfasından.
- **Adım 77:** smart #3 (yukarıda). smart #2 homologasyon sürüyor → bekliyor.
- **Adım 74 (kısmi):** Polestar 3 Rear motor (Polestar UK teknik özellikler: tek motor, arkadan itiş, "92 kWh" brüt / net yazmıyor, DC 310 kW / 800 V). AC için sayfada yalnızca "10 hrs (11 kW AC)" şarj süresi var → AC alanı boş, notta. Polestar 2 kaldı.
- Mağaza: **Schneider EVlink kablo 7 m** fotoğrafı (Schneider Almanya ürün sayfası; ana görsel PB113589, 5 m kabloyla aynı ürün fotoğrafı) ve ürün adından 22 kW değeri; yeni ürün **Sungrow AC22E-01** (Çinli üretici; veri sayfası sürüm 7, ürün sayfası görseli kareye beyaz kenarla). Fronius Wattpilot Flex Home: uluslararası sayfadaki görseller yine kişi odaklı / ödül rozetli; ürün fotoğrafı yalnızca Flex **Pro** (MID ekranlı) → atlandı.

### 2026-12-25 (zamanlanmış çalışma) — sabit iş: Leapmotor B03X; mağaza: Fronius Wattpilot Flex Home fotoğrafı, Growatt THOR soketli; adım 74, 78
- Yeni model (Çinli ağırlık): **Leapmotor B03X ProMax** (Leapmotor uluslararası broşürü, dosya adı "nov2026", PDF 30 Kasım 2026: tek motor (PMS, 145 kW), önden çekiş, 53,0 kWh, OBC 11 kW, DC 133 kW; model sayfası da 53,0 kWh / DC 133 kW). 3 fotoğraf global model sayfasından.
- **Adım 74:** Polestar 2 Long range Single motor (Polestar UK teknik özellikler: tek motor 220 kW, arkadan itiş, "82 kWh" (27 modül; brüt / net yazmıyor), DC 205 kW). AC yalnızca "11 kW AC ile 8 saat" süre satırında → boş (Polestar 3 ile aynı ölçüt). 3 fotoğraf model sayfasından (`dato-assets/94392/...-gallery-d.png`).
- **Adım 78:** XPENG G6 (4) ve G9 (3) fotoğrafları XPENG Almanya model sayfalarındaki (`xpeng.com/de/model/g6`, `/g9`) görsellerle değiştirildi; `FOTO_KAYNAKLARI` güncellendi.
- Mağaza: **Fronius Wattpilot Flex Home** fotoğrafı — Fronius yardım merkezindeki ürün sayfasının indirme listesindeki "Productimage Fronius Wattpilot Flex Home 1540x866" görseli (kareye beyaz kenarla). Aynı sayfanın teknik verisi IP54, ürün sayfası IP66 diyor → IP alanı boşaltıldı, notta ikisi de (SORULAR 74). Yeni ürün **Growatt THOR 07/11/22AS-S-EW1** (soketli; veri sayfası Ekim 2026). Wallbox Pulsar Plus / Plus Socket: veri sayfalarında yalnızca çizim var, Avrupa ülke sitelerinde sayfa 404, ABD sayfası farklı (Kuzey Amerika) ürün → atlandı.
- Katalogda 96 model; mağazada 40 ürünün 37'si fotoğraflı.

### 2026-12-26 (zamanlanmış çalışma) — sabit iş: BYD Atto 3 EVO; mağaza: go-e adaptör seti ve ayaklı stand; adım 84, 81, 86
- Yeni model (Çinli ağırlık): **BYD Atto 3 EVO Design** (arkadan itiş, tek arka motor 230 kW) ve **Excellence** (dört çeker, ön asenkron + arka senkron motor, 330 kW) — BYD Europe teknik özellikler belgesi (`ATTO 3 EVO-0126-BPS-EN-V1.pdf`, PDF 8 Şubat 2026): Blade LFP 74,8 kWh (brüt / net yazmıyor), CCS2, AC 11 kW, DC 220 kW. Belgenin rakamları metin olarak çıkmıyor (yazı tipi eşlemesi) → sayfa PyMuPDF ile görüntüye çevrilip okundu. 4 fotoğraf BYD Europe model sayfasından (`/material/byd-site/eu-v3/model/atto3-evo/pc/...`; beyaz zeminli stüdyo görselleri 16:9 kırpıldı).
- **Adım 84:** XPENG L03 Standard Range (net 57,6 kWh, DC 193 kW, arkadan itiş) ve Performance / Performance Ultra (tek sayfa; dört çeker, ön 134 + arka 183 kW, net 70,4 kWh, DC 236 kW) sürüm sayfaları; Almanya belgesi yeniden indirildi, birleşik hücreler sayfa görüntüsüyle doğrulandı.
- **Adım 86:** go-e adaptör seti Gemini flex 22 kW (CH-04-07: CEE kırmızı 16 A 11 kW, CEE mavi 16 A ve ev prizi 3,7 kW; IP55) ve go-e ayaklı stand MB kablo askılı (CH-20-20-02: ≈151 cm, çelik, menşei Almanya) — shop.go-e.com ürün sayfaları, 4 + 3 fotoğraf. go-e mağazasında "Technical Details" sekmesi `#prodTabs-3` içinde (gizli; `textContent` ile okunur), görseller `wp-content/uploads/shop/articles/<makale no>_<n>_en.jpg`.
- **Adım 81:** Fronius veri sayfası `SE_DS_Fronius_Wattpilot_Flex_EN.pdf` (2 Aralık 2026) → IP54, IK10, DC 6 mA, OCPP 1.6 J, RFID; kaynak veri sayfası oldu.
- Fotoğrafsız ürünler: SolarEdge yine Cloudflare 403; Wallbox UK ana sayfasında yalnızca Pulsar Max listeleniyor (Pulsar Plus / Plus Socket satıştan kalkmış görünüyor → SORULAR 76).
- Katalogda 104 model; mağazada 44 ürünün 41'i fotoğraflı.

### 2026-12-26 (2. zamanlanmış çalışma) — sabit iş: Geely EX2 Max / Pro; mağaza: Fronius Wattpilot Flex Pro, go-e Stand PRO & CORE; adım 87, 88
- **Not:** PR #4 site sahibi tarafından 26 Aralık 05:36 UTC'de main'e birleştirildi; `gelistirme` önce `origin/main`'e ileri sarıldı (çakışma yok). Bu çalışmanın commit'leri `gelistirme`'de; yeni PR açılmadı (SORULAR 77).
- Yeni model (Çinli): **Geely EX2 Max** (47 kWh, DC 80 kW) ve **EX2 Pro** (35 kWh, DC 60 kW) — Geely UK model sayfası (sürüm karşılaştırması) + "UK Specification Guide" PDF (fiyatlar 15 Temmuz 2026): arkadan itiş. AC gücü, soket, motor sayısı kaynakta yok → boş. 4 fotoğraf (ön, arka, iç, bagaj) model sayfasından.
- **Adım 87:** Fronius Wattpilot Flex Pro 11 C6E / 22 C6E (MID sayaç sınıf B, Eichrecht) yeni ürün.
- Mağaza: **go-e Stand PRO & CORE** (CH-20-30, alüminyum, 1–2 ünite) yeni aksesuar, 3 fotoğraf. SolarEdge yine Cloudflare engelli.
- **Adım 88:** BYD Han / Tang / Dolphin Surf BYD Europe BPS belgeleriyle dolduruldu / doğrulandı.

### 2026-12-27 (zamanlanmış çalışma) — sabit iş: Polestar 5 Dual motor; mağaza: go-e twin pedestal MB; adım 79 (90 ve 85 denendi)
- Yeni model (Geely grubu): **Polestar 5 Dual motor** — Polestar UK teknik özellikler sayfası: çift motor, dört çeker (550 kW), 800 V NMC 112 kWh (8 modül, 192 hücre), DC 350 kW (800 V) / 200 kW (400 V). AC yalnızca "11 kW AC ile 11 saat" süresi → boş (Polestar 3 ile aynı ölçüt). 3 fotoğraf (2 dış, iç) Polestar UK model sayfasından. Performance sürümü notta.
- Mağaza: **go-e twin pedestal MB** (CH-20-20-03; iki Gemini / Gemini 2.0 ünitesi, ≈151 cm çelik, menşei Almanya), 3 fotoğraf go-e resmi mağazasından, fiyatsız. SolarEdge yine Cloudflare 403; Wallbox Pulsar Plus SORULAR 76 yanıtını bekliyor.
- **Adım 79:** Polestar UK teknik sayfaları yeniden okundu — Polestar 4'te ayrı satır "AC charging: Up to 11 kW" var → 11 kW doğru kaldı; Polestar 3 ve 5'te yalnızca 11 kW AC ile süre var → AC boş kaldı. Polestar UK "Charging" / "Home charging" / SSS sayfalarında araç üstü şarj cihazı gücü yazmıyor.
- **Adım 90 denendi:** global.geely.com EX2 sayfası 404, Geely Avustralya / Yeni Zelanda siteleri yerleşik tarayıcıda açılamadı → EX2 AC gücü yine boş.
- **Adım 85 denendi:** XPENG Almanya G9L sayfasında hâlâ teknik veri belgesi yok ("interne Tests" notu).
- Omoda / Jaecoo E5 (UK adresi bayi sitesine yönleniyor), XPENG G7 (XPENG Almanya'da yok) eklenemedi.

### 2026-12-27 (2. zamanlanmış çalışma) — sabit iş: NIO ES9 + ES8; mağaza: Sungrow SH5T–SH12T, go-e Tower FBS Gemini; adım 80, 73
- Yeni modeller (Çinli): **NIO ES9** (nio.com/es9: 180 kW ön + 340 kW arka motor, çift motorlu dört çeker, 925 V, en yüksek şarj gücü 600 kW; batarya / AC yok) ve **NIO ES8** (nio.com/es8: "Long Range Battery (102 kWh)"; motor, çekiş, şarj gücü yok). Üçer fotoğraf (2 dış, iç) aynı sayfalardan (`cdn-udp-public.eu.nio.com/www-nio/...-desktop.jpg`, sekme CDN'e götürülüp aynı kökenden `fetch`). NIO Avrupa (en_NO) sayfası 404; global site model listesi: ET5T, ES6, EC6, ES8, ES9, ET9, ET7, EC7, ES7. ES6 / EC6 sayfalarında 75 / 100 kWh batarya seçenekleri var (aday), ET7'de yalnızca 150 kWh opsiyon.
- Denenip eklenemeyenler: Omoda / Jaecoo Türkiye sitesinde E5 yok (yalnızca Omoda 5 / 7, Jaecoo 7); Lotus Eletre UK sayfalarında batarya ve DC gücü sayı olarak yok; zeekrlife.com/global açılmadı (Zeekr'in `ru-az` Azerbaycan sitesi var — ileride denenebilir).
- Mağaza: **Sungrow SH5T–SH12T** (üç fazlı hibrit inverter, ürün sayfası; veri sayfası yok, yalnızca kullanıcı kılavuzu) ve **go-e Tower FBS Gemini** (adım 80). Sungrow'un PV1–PV4 bağlantı ayrıntısı görseli 15–25T modeline ait olabileceği için kullanılmadı. SolarEdge yine Cloudflare 403.
- **Adım 73:** Leapmotor UK B05 sayfası "Standard 174kW", global sayfa 168 kW; UK föyü (1 Aralık 2026) DC yazmıyor → föy kaynak olarak eklendi, DC boş.
### 2026-12-29 (zamanlanmış çalışma) — sabit iş: NIO ET7 + firefly; mağaza: Sigenergy EV AC Charger 2; adım 98, 101
- Yeni modeller (Çinli): **NIO ET7** (nio.com/et7, Çin sürümü: çift motor, dört çeker, sedan; standart batarya ve şarj gücü yok; 1.000 km menzil 150 kWh yükseltme bataryasıyla → yazılmadı) ve **NIO firefly** (firefly.world: AC 7 / 11 kW, DC 100 kW, 330 km WLTP, arkadan itiş, hatchback; kılavuzda CCS). Üçer fotoğraf.
- Mağaza: **Sigenergy Sigen EV AC Charger 2** (yeni marka; 7 / 11 / 22 kW, kablolu / soketli, IP65, güneş fazlası şarj). Fotoğrafsız ürünler: SolarEdge yine 403, Wallbox SORULAR 76.
- **Adım 98:** 6 araçta menzil (Kia EV6 / EV9 / Niro EV, Hyundai KONA, Tesla Model 3 / Y), 3 araçta kasa (Model 3, Model Y, BMW iX1). **Adım 101:** dokunma alanı + kontrast.

### 2026-12-29 (2. zamanlanmış çalışma) — sabit iş: OMODA 5 EV + JAECOO 5 EV; mağaza: Deye Smart EV Charger; adım 98, 102
- Yeni markalar ve modeller (Çinli, Chery grubu): **OMODA 5 EV** (61 kWh, AC 10,3 kW, DC 130 kW, CCS Type 2, 430 km WLTP, önden çekiş, SUV) ve **JAECOO 5 EV** (60,9 kWh, AC 6,6 / 11 kW, DC 130 kW, 402 km WLTP, önden çekiş, SUV) — OMODA & JAECOO İspanya "ficha técnica" sayfaları. Üçer fotoğraf (EV görselleri; hibrit sürüm görselleri seçilmedi, DGT etiketi kırpıldı).
- Mağaza: **Deye Smart EV Charger SUN-EVSE11K01 / 22K01-EU-AC** (yeni marka; 7 / 11 / 22 kW, kablolu 4,2 m, IP66, inverter ile LoRa, "Solar Energy Only"). Fotoğrafsız ürünler: SolarEdge yine 403, Wallbox SORULAR 76.
- **Adım 98:** BYD TR 7 araç menzil + 4 kasa, XPENG Almanya 3 menzil + 3 kasa. **Adım 102:** karşılaştırma tablosu (sabit başlık, sağa hizalı sayılar, sönük birim, kaydırma göstergesi).

### 2026-12-30 (zamanlanmış çalışma) — sabit iş: Lynk & Co 02 Core; mağaza: Fox ESS A Series; adım 98, 105
- Yeni marka ve model (Çinli, Geely grubu): **Lynk & Co 02 Core** — Lynk & Co Almanya "Fahrzeugfunktionen und Technische Daten" PDF'i (Modelljahr 2027): arkadan itiş, 200 kW, 66 kWh NCM (belgede birim "66 kW" yazılmış → notta), AC 11 kW (More: 22 kW), DC 150 kW, 435 km WLTP (More: 445). Kasa "Crossover Coupé" → boş. Üç fotoğraf (dış arka, yan, iç) model sayfasından.
- Mağaza: **Fox ESS A Series** (yeni marka; A7300 / A011K / A022K, 7,3 / 11 / 22 kW, kablolu 6 m / soketli / kapaklı soketli, IP65 gövde / IP55 soket, IK08, OCPP 1.6J / 2.0.1, güneş bağlantısı — Fox ESS İngiltere sayfası). Veri sayfası V1.4 (5 Haziran 2026). Fotoğrafsız ürünler: SolarEdge yine 403, Wallbox SORULAR 76.
- **Adım 98:** 8 araçta menzil (IONIQ 6, smart #1 / #3 / #5, Leapmotor B03X ProMax / Pro, B05, C10), 4 araçta kasa (IONIQ 6 sedan, KONA SUV, B05 coupé, C10 SUV). **Adım 105:** /urunler arama kutusu telefonda tam genişlik; tema düğmesi dokunma alanı 44 px.

## Kullanıcının doğrulaması gerekenler (yayından önce)
1. **BYD Sealion 7 (160 kW)**: tarihli teknik tablo (1 Aralık 2026) DC 180 kW, model sayfası 150 kW → sayfada 180 kW + not.
2. **Mercedes CLA 200+**: model sayfası AC 11 kW, basın bülteni "üç fazlı (22 kW)" süresi → sayfada 11 kW + not.
3. **MINI Countryman E / BMW iX1 / Citroën ë-C3**: AC iki değer (11 / 22, 7,4 / 11); hangisi standart, kaynakta yok.
4. **Kia EV3, Škoda Elroq / Enyaq**: AC 11 kW yalnızca şarj süresi satırının başlığından.
5. **Tesla "Charge on Solar"**: Powerwall şartı; Türkiye'de kullanılabilirliği yazmıyor.
7. **Peugeot E-3008**: 2024 lansman bülteni "7.4 kW AC", güncel broşür "Maksimum AC 11 kW" → sayfada 11 kW + not.
6. Değerler araştırmada sayfa özetleyiciyle okundu (kritik olanlar ikinci kez kelime kelime kontrol edildi; Sealion 7 ve
   iX1 ayrıca doğrudan doğrulandı). Yayından önce kaynak bağlantılarına bir kez göz atılmalı.

## Kaynağı bulunamayanlar (resmi Türkiye kaynağı yok ya da açılamadı)
Fiat 600e, Dacia Spring, Cupra Tavascan, VW ID.4 / ID.7, Kia EV4 (11 Aralık'ta yeniden denendi),
MG4 / MG ZS EV (broşürler tarihsiz, modeller MG Türkiye listesinde yok), MG S5, Smart #1 / #3, Zeekr, Leapmotor, Omoda E5 /
Jaecoo EV, Xpeng G6, Fiat 600e (teknik sayfa açılamadı), Dacia Spring (tablo JS ile yükleniyor), Cupra Born (katalog 2024,
model sayfası 404), Cupra Tavascan (şarj gücü yok), Peugeot E-3008 (şarj gücü yok), Mercedes EQA, VW, Audi, Toyota, Honda.

## Her çalışmada sabit iş (site sahibinin kararı, 14 Aralık 2026)

**GÜNCELLEME — site sahibinin kararı, 17 Aralık 2026 (canlı oturum):** "Çoğu araçta temsili görseller duruyor" → iki karar:
1. **Öncelik fotoğrafta:** fotoğrafsız araçlar bitene kadar yeni model eklemeyi beklet; her çalışmada **3–4 mevcut araca** gerçek fotoğraf ekle. Sıra: ~~Škoda Elroq / Enyaq, Peugeot E-208, Citroën ë-C3~~ (17 Aralık, 2. çalışma: yapıldı), ~~Opel Frontera Elektrik, Volvo EX30 / EX40, BMW iX1~~ (18 Aralık: yapıldı), ~~MINI Countryman E, Ford Puma Gen-E, Mercedes CLA, VW ID. Buzz~~ (18 Aralık, 2. çalışma: yapıldı), ~~BYD Atto 2, Dolphin, Seal, Sealion 7~~ (19 Aralık: yapıldı — BYD TR teknik broşürleri yalnızca tablo, model sayfalarından), ~~BYD Seal U~~ (19 Aralık, 2. çalışma), ~~BYD Atto 3, Tesla Model Y~~ (20 Aralık: resmi TR model sayfalarından — **araç sayfası olan 42 aracın hepsi fotoğraflı**). Artık 1–2 yeni model kuralı geçerli; ilk adaylar katalogda adı olup sayfası olmayan 16 model (adım 55). 21 Aralık: + Tesla Model 3, BMW iX (kalan 14; i5 TR teknik sayfası hatalı, i4 çelişkili).
2. **Kaynak genişletildi:** resmi TR broşür / katalog PDF'i bulunamazsa fotoğraf **üreticinin resmi Türkiye model sayfasından** (ör. marka.com.tr model sayfasındaki görseller) alınabilir. Kaynak her zaman `FOTO_KAYNAKLARI`'na sayfa adresi + erişim tarihiyle yazılır. Basın siteleri, bayi siteleri, haber siteleri ve yabancı ülke siteleri kaynak olmaz. Kişi odaklı / logo yakın çekim yok; dış (ön/arka) + iç tercih.
"Her geliştirmede 1–2 model ekle; ilerleyen zamanda tüm modeller sitemizde olsun."
- Her çalışmada **1–2 yeni elektrikli model** ekle (Türkiye'de satılan, sitede olmayan; veri yalnızca resmi TR kaynaktan, veri kuralları aynen) ve fotoğraflarını resmi TR PDF'ten al (`docs/fotograf-alma.md`).
- Yeni model yoksa ya da kaynak bulunamazsa, **fotoğrafı olmayan 1–2 mevcut araca** resmi TR broşür PDF'inden fotoğraf ekle.
- Fotoğrafı olan araçlar (20 Aralık: + BYD Atto 3, Tesla Model Y → 42 araç sayfasının tamamı; 19 Aralık, 2. çalışma: + BYD Seal U → 40 araç sayfası; 19 Aralık: + BYD Atto 2, Dolphin, Seal, Sealion 7 (BYD TR model sayfaları) → 39 araç sayfası; 18 Aralık, 2. çalışma: + MINI Countryman E, Mercedes CLA (model sayfası), Ford Puma Gen-E, VW ID. Buzz (broşür PDF'leri) → 35 araç sayfası; 18 Aralık: + Opel Frontera Elektrik, Volvo EX30, Volvo EX40, BMW iX1; 17 Aralık, 2. çalışma: + Škoda Elroq, Škoda Enyaq, Peugeot E-208, Citroën ë-C3; EV6 / EV9'a iç mekân): Togg T10F, T10X ×2, Hyundai INSTER / IONIQ 5 / IONIQ 6, Peugeot E-3008 / E-2008, Renault Scenic / Renault 5, Kia EV3, Ford Explorer ×3, Ford Capri ×3 (15 Aralık), Kia EV2, Kia Niro EV (16 Aralık), Renault Megane E-Tech, Hyundai KONA Elektrik (16 Aralık, 2. çalışma), Kia EV6, Kia EV9 (17 Aralık; föyde yalnızca 2'şer büyük görsel var, iç mekân görselleri 207 px).
- Sıradaki fotoğraf adayları (TR broşür PDF'i bulunursa): BYD modelleri, Škoda Elroq / Enyaq, Peugeot e-208, Citroën ë-C3, Opel Frontera, Ford Puma Gen-E.
- Eklenecek model adayları (20 Aralık: önce adım 55'teki katalog modelleri — sitede kartı var, sayfası / kaynağı / fotoğrafı yok; 21 Aralık: ~~Tesla Model 3~~ eklendi, BMW i4 TR teknik sayfası çelişkili; 21 Aralık 2. çalışma: ~~BMW iX~~ eklendi, i5 teknik sayfası iX'e benzer tablo gösteriyor → sırada Mercedes EQE / EQB, Volvo EX90, Peugeot E-308, Tesla Model S (TR'de satılıyor mu doğrula); 22 Aralık: ~~Volvo EX60, ES90, BMW i5~~ eklendi, EX90 Volvo TR'de yok → sırada Mercedes EQE / EQB, Peugeot E-308, Volvo EC40): BMW iX / i4 / i5, Mercedes EQE / EQB, VW ID.4 / ID.3, Audi Q8 / Q4 e-tron, Volvo EX90, Peugeot e-308, Ford Mustang Mach-E, Toyota bZ4X, Honda e:Ny1 (Türkiye'de hâlâ satıldığı resmi TR sitesinden doğrulanmalı; satılmıyorsa katalogdan çıkarmayı SORULAR'a yaz). Ardından BYD HAN ve BYD TANG (19 Aralık: BYD TR "Teknik Broşürler" sayfasında teknik tabloları var — elektrikli olduklarını ve değerleri tablodan doğrula), Kia EV4 / EV5 (16 Aralık: Kia TR listesinde yok), Renault 4 E-Tech (16 Aralık: Renault TR elektrikli listesinde yok), Toyota bZ4X, Fiat 600e, Dacia Spring, Cupra Tavascan, VW ID.4 / ID.7 (+ yeni TR lansmanları).

### 2026-12-27 (canlı oturum) — yayın öncesi kontroller: adım 89–93
- Spam koruması (89): tuzak alanı + 3 sn altı gönderim kaydedilmez (başarı gösterilir); veritabanında gönderim sınırı migration'ı (aynı telefon 1 saatte 3, tablo 10 dakikada 30) — canlıya uygulanmadı, SORULAR.
- Güvenlik başlıkları (90): HSTS (includeSubDomains / preload yok), nosniff, Referrer-Policy, X-Frame-Options + `frame-ancestors 'self'`, Permissions-Policy (konum yalnızca site); `/assets` 1 yıl önbellek. Tam CSP eklenmedi (harita karoları ve Supabase gibi dış kaynakların listesi çıkarılıp ayrıca denenmeli).
- Gerçek 404 (91): bilinen adresler (üç dil × tüm sayfalar) dosya; bilinmeyen adres 404 + `404.html`. Bakım modunda boş kabuk yazılır (içerik yok). Vercel önizlemesinde `/olmayan-sayfa` 404 dönmeli — doğrulanacak.
- Kullanım koşulları (92): `/kullanim-kosullari` taslak, yalnızca Türkçe (EN/AZ'de not), alt bilgide.
- Ölçümler (93), yerel derleme + gzip sunucu, Lighthouse mobil: performans 92–99, erişilebilirlik 100 (önce 90–97), en iyi uygulamalar 100 (harita 96: bu ortamda harita karoları engelli), SEO 100. Kurulum sayfasındaki CLS 0,17 → 0 (Archivo yazı tipi önceden yükleniyor). Kontrast: gray-500 / zinc-500 biraz açıldı (4,3 → 5,6:1); metin içi bağlantılar altı çizili; fotoğrafsız ürün kartı bağlantısına ad; alt bilgi başlıkları h2; harita işaretçilerine istasyon adı. axe (WCAG 2 A/AA, 17 sayfa × 2 genişlik): 0 ihlal. Kırık iç bağlantı: 615 adreste 0. Dış bağlantılar bu ortamdan denetlenemedi.

## Sıradaki adımlar (zamanlanmış görev bu listeden sırayla 2–3 adım yapar)

**Yayın öncesi kontroller (site sahibinin kararı, 27 Aralık 2026: "eksikleri giderelim"; 20 maddelik yayın öncesi kontrol listesi). Öncelikli; aşağıdaki listeden önce yapılır.**
- [x] 89. Form spam koruması: teklif, iş ortaklığı ve bülten formlarına gizli tuzak alanı + çok hızlı gönderim kontrolü (`src/lib/spamKorumasi.ts`, `TuzakAlani`); veritabanında gönderim sınırı (migration `20261227120000_form_gonderim_siniri.sql` — canlıya site sahibi uygular, SORULAR).
- [x] 90. Güvenlik başlıkları: HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` / `frame-ancestors`, `Permissions-Policy` (konum yalnızca site); `/assets` için uzun süreli önbellek (Vercel `vercel.json`, Netlify `public/_headers`).
- [x] 91. Gerçek 404: bilinmeyen adresler 200 yerine 404 durum koduyla `404.html` döner (hazır HTML'de bilinen tüm adresler dosya olarak yazılır; `/istasyon/*` uygulama kabuğuna gider).
- [x] 92. Kullanım koşulları sayfası (`/kullanim-kosullari`, taslak; künye ve hukuki kontrol site sahibinde) + alt bilgi bağlantısı + sitemap.
- [x] 93. (27 Aralık: yapıldı, sonuçlar "Yapılanlar" bölümünde.) Ölçümler: Lighthouse (hız, erişilebilirlik, SEO), renk kontrastı (axe), kırık iç bağlantılar — derlenmiş sitede; bulunanları düzelt, sonuçları buraya yaz.
- [ ] 98. **Menzil ve kasa tipi (site sahibinin kararı, 28 Aralık 2026: "doldur"; SORULAR 84/2). Her çalışmada 8–10 araç**, sabit işlerden sonra ilk adım. (30 Aralık: Hyundai TR — IONIQ 6 sayfası (`/tr/tr/modeller/ioniq-6.html`) 84 kWh 2WD 680 km WLTP, "elektrikli sedan"; KONA Elektrik "tamamen elektrikli SUV". IONIQ 5 (`/modeller/ioniq5/performans.html`) 570 km ama standart yazmıyor, "CUV" → boş; INSTER sayfası aynı sürüm için 360 ve 370 km diyor → boş. smart Almanya teknik veriler (`de.smart.com/de/models/hashtag-one|three|five/specifications/`, km WLTP): Premium #1 440, #3 455, #5 RWD 590. Leapmotor global model sayfaları: B03X ProMax 382 / Pro 292, B05 ProMax 482 ("electric sport coupé" → coupe), C10 ProMax 510 (sayfa başlığı "Electric SUV"); B10 (68,7 kWh 450 / 67,1 kWh 434) ve T03 (275 / SSS 265) sayfa içinde çelişiyor → boş; B03X "compact SUV" ve "crossover" ikisi de geçiyor → kasa boş. Sırada: Togg T10X katalog, Zeekr, MG broşürleri, Renault / Peugeot / Škoda TR, Mercedes / BMW (kasa), Polestar 3 / 4 kasa.) (29 Aralık, 2. çalışma: BYD TR model sayfaları (bydauto.com.tr/<model>, sayfanın üst kısmında "WLTP Karma Sürüş Menzili"): ATTO 2 312, ATTO 3 420, DOLPHIN 427, SEAL 160 kW Design 460, SEAL U EV 500, TANG 530, HAN 521 km; kasa yalnızca metinde "SUV" yazanlarda (ATTO 2, SEAL U EV, SEALION 7, TANG); SEALION 7 menzili "varan" → boş. XPENG Almanya PDF: G6 RWD LR 525, G9 RWD LR 585, X9 LR 615 km; model sayfası başlık / açıklamalarından G6 / G9 SUV, P7+ sedan ("Fastback-Limousine"); P7+ ve L03 belgeleri ön değer (homologasyon öncesi) → menzil boş; X9 sayfası yalnızca "Van" diyor → kasa boş. PDF'ler görsel akışları sıfırlanıp gzip'lenerek 115–190 KB'a indi, `pdftotext -layout` okudu. Sırada: Togg T10X katalog, Hyundai IONIQ 5 / 6 TR, MG / Leapmotor broşürleri, smart (km veren ülke sitesi), Zeekr, Škoda / Renault / Peugeot TR.) (29 Aralık: Kia EV6 Elegance RWD 428, EV9 Prestige RWD 563, Niro EV 460 km WLTP (Kia TR; EV6 adresi artık `/tr/modeller/ev6/teknik-ozellikler.html`); Hyundai KONA Elektrik 380 km WLTP; Tesla Model 3 572 km sedan, Model Y 534 km SUV (Tesla TR); BMW iX1 SUV; yeni NIO ET7 sedan, firefly 330 km WLTP hatchback. Boş kalanlar: Kia EV3 (Elegance 435 / Elegance Comfort & Prestige 431) ve EV2 (Cool 312 / Elegance 316) sürüme göre değişiyor; BMW TR menzili aralık veriyor (iX1 460–516, i5 513–627) → boş; Renault 5 TR "410 km'ye varan", standart yazmıyor → boş; Mercedes TR sayfalarında kasa yalnızca menü / adres yolunda → yazılmadı. Sırada: Togg T10X katalog, BYD TR teknik tablolar, Hyundai IONIQ 5 / 6 TR, XPENG Almanya teknik veri PDF'leri (6 araç), MG / Leapmotor broşürleri.) (28 Aralık, 2. çalışma: yalnızca NIO ET5 (740 km CLTC, çift motor) — bilgisayar çalışma sırasında kapandı.) Kural: yalnızca üreticinin resmi sayfası / broşürü (önce TR, yoksa km yazan başka ülke sitesi — UK sayfaları mil verir, çevirme yapılmaz); menzil yalnızca test standardı (WLTP / CLTC / EPA) açıkça yazıyorsa ve sayfadaki değer bizim sürümümüze aitse (sürüme göre değişiyor ve kaydımız birden çok sürümü kapsıyorsa boş — ör. Togg T10F 623 / 610 / 500 km). "Reichweitenziel" / hedef / ön değerler yazılmaz; standart yazmayan "ortalama menzil" yazılmaz. Kasa tipi yalnızca üretici açıkça söylüyorsa (ör. Volvo sayfa yolu "SUV" / "Sedan"). Okuma tarihi farklıysa yeni kaynak girdisi (`alanlar: ["menzilKm"]` / `["kasa"]`, erişim tarihi bugün). (28 Aralık, canlı oturum: Polestar 2 Long Range Single 659 / Dual 596, Polestar 5 Dual 678 km WLTP (Polestar Almanya); Volvo EX30 / EX40 / EX60 SUV, ES90 Sedan (Volvo TR). Polestar 3 / 4 Almanya'da yalnızca "Reichweitenziel" → boş; Volvo TR menzili standart yazmıyor → boş; Togg T10F sürüme göre → boş. Sırada: Togg T10X katalog, BYD TR teknik tablolar, Kia TR, Hyundai TR, BMW TR, Renault TR, smart / XPENG Almanya, MG / Leapmotor broşürleri.)
- [ ] 94. Ziyaretçi analizi: araç seçimi site sahibinde (SORULAR). Çerezsiz araç (ör. Vercel Web Analytics) seçilirse onay penceresi gerekmez; çerezli araç seçilirse çerez onay penceresi + çerez / gizlilik metinleri güncellenir.
- [x] 1. `/araclar` listesinde filtre: AC gücüne göre (7,4 / 11 / 22 kW) ve "yalnızca kaynaklı modeller"; kartta DC'ye göre sıralama.
- [x] 2. Araç sayfasında yaklaşık ev şarj süresi (kaynaklı batarya kWh ÷ AC kW; varsayımlar açık yazılı) — her ünite gücü için.
- [x] 3. Ana sayfa: "Araçlar" ve "Güneş enerjisi + şarj" bölümleri (mevcut ürün odaklı hero korunur).
- [x] 4. Kaynağı bulunamayan modelleri yeniden dene (Fiat 600e teknik sayfa, Dacia Spring, Cupra Tavascan, Peugeot E-3008, VW ID.4/ID.7); yeni Türkiye lansmanlarını tara.
- [x] 5. Fronius Wattpilot (AB veri sayfası) ve SolarEdge Home EV Charger (3 faz AB) — resmi veri sayfası açılırsa mağazaya.
- [x] 6. (14 Aralık 2026: site sahibi katalog fotoğraflarının kullanılmasını istedi → güneş sayfasında 'GES projeleri' galerisi; önceki not: firmanın yazılı izni, SORULAR 44) Güneş sayfasına kurulum ekibinin GES referans fotoğrafları (kurulum sayfasındakiyle aynı izin durumunda; yazılı izin gelince).
- [x] 7. Araç ↔ ünite karşılaştırma tablosu (deneme sayfasız; `/araclar` altında).
- [x] 8. Ürün (şarj ünitesi) sayfasında da yaklaşık şarj süresi: "bu üniteyle uygun araçların süreleri" (adım 2'deki aynı hesap).
- [x] 9. `/araclar` kartlarında AC sınıfı rozeti ve araç sayfasından "aynı AC sınıfındaki araçlar" bağlantısı.
- [x] 10. Sitemap / SEO: `/araclar?ac=…` filtre adresleri canonical'da `/araclar`'a dönüyor mu kontrol; araç sayfalarına yapılandırılmış veri (Product/Vehicle şeması yalnızca kaynaklı alanlarla).

- [x] 13. Şarj tablosunda "uygun ünite" sütunu çoğu araçta aynı sayı (mağazadaki ünitelerin çoğu 22 kW) → sütunu "güneşle şarj uyumlu ünite sayısı" ya da en uygun 2 ünite adıyla değiştirmeyi düşün.
- [x] 11. (15 Aralık: föy PDF'i yerleşik tarayıcıdan alınıp sayfa görüntüsüyle okundu → 125 / 140 / 250 kW sayfaları + broşür fotoğrafları.) Ford Explorer EV: teknik föy PDF'ini sayfa görüntüsü olarak açıp sütun eşleşmesini doğrula, sonra ekle. (12 Aralık: PDF bağlantısı bulundu, görüntü alınamadı — kullanıcı PDF'i `veriler/` klasörüne koyarsa okunur; SORULAR 48.)
- [x] 12. (23 Aralık: global kaynak kararıyla Kia EV4 Long Range ve EV5 Kia UK teknik sayfalarından eklendi; bZ4X 22 Aralık'ta eklenmişti; Renault 4 E-Tech adım 66'ya taşındı.) (18 Aralık: yeniden denendi — Kia, Renault, Toyota TR model listelerinde yoklar.) Kia EV4 / EV5, Renault 4 E-Tech, Toyota bZ4X için Türkiye teknik föyü çıkınca yeniden dene.

- [x] 14. Ürün sayfalarına da yapılandırılmış veri (schema.org Product, yalnızca üretici kaynaklı güç / faz / IP; fiyat ve stok yok → `offers` eklenmez; Google'ın Product zengin sonucu `offers` / `review` istediği için yalnızca temel bilgi olur).
- [x] 15. Güneş sayfasından "güneşle şarj uyumlu üniteler" kartları ile her ünitenin gerektirdiği ek donanım tek tabloda (sayaç / enerji yöneticisi / inverter markası şartı).
- [x] 16. (15 Aralık: föy okundu → 125 / 140 / 250 kW sayfaları + broşür fotoğrafları.) Ford Capri (elektrikli): Ford TR otomobil listesinde var; resmi TR teknik föyünden (batarya, AC, DC) ekle. (12 Aralık akşam: model sayfası yetersiz, föy açılamadı — kullanıcı `capri-teknikfoy-agustos-2026` PDF'ini `veriler/` klasörüne koyarsa okunur; SORULAR 49.)
- [x] 17. `/gunes-enerjisi` sayfasında adrese gelen `#gunes-uniteler` bağlantısı bölüme kaydırmıyor (yalnızca sayfa içi bağlantı çalışıyor) → araç sayfasındaki gibi hash kaydırma ekle.
- [x] 18. Araç sayfasında "uygun üniteler" listesinin başına güneşle şarj uyumlu olanları süzme düğmesi (Hepsi / Güneşle uyumlu).
- [x] 19. Ürünler (`/urunler`) sayfasında da "Güneşle şarj uyumlu" sekmesinden güneş sayfasındaki "Hangi ünite ne ister?" tablosuna bağlantı (`/gunes-enerjisi#gunes-uniteler`).
- [x] 20. Evde şarj tablosunda (`/araclar/sarj-tablosu`) ada göre arama kutusu ve marka süzgeci (34+ araçta mobilde uzun liste).
- [x] 21. Ana sayfadaki "Güneş enerjisi + şarj" bölümünden hibrit inverterlere (`/gunes-enerjisi#hibrit-inverterler`) kısa bağlantı.
- [x] 22. Evde şarj tablosunda marka süzgeci adreste tutulsun (`/araclar/sarj-tablosu?marka=byd`); araç sayfasındaki "Evde şarj tablosu" bağlantısı aracın markasıyla açılsın.
- [x] 23. Güneş sayfasında hibrit inverterler için karşılaştırma tablosu (yalnızca mağaza verisinde zaten kaynaklı olan alanlar: güç, faz, MPPT, verim; batarya bağlantısı kaynakta yazıyorsa).
- [x] 24. Ürün sayfasından güneş tablosuna giderken ilgili ünitenin satırı vurgulansın (`#gunes-uniteler` yerine `#unite-<slug>` satır kimliği).
- [x] 25. Araç sayfasındaki "Güneşle şarj uyumlu" ünite kartlarından güneş tablosunda o ünitenin satırına (`/gunes-enerjisi#unite-<slug>`) kısa bağlantı.
- [x] 26. İnverter verimi EN/AZ'de dile uygun sayı biçimiyle (ör. EN "98.1–98.2%"); veri alanını sayıya çevir (`verimMin` / `verimMaks`), değerler aynı kalsın.
- [x] 27. Evde şarj tablosu: araç sayfasından gelindiğinde o aracın satırı vurgulansın (`?marka=…#arac-<slug>`, adım 24'teki satır vurgusu gibi).
- [x] 28. (15 Aralık: araç adı araç sayfasına gidiyordu, tablonun altında tüm araçlar bağlantısı vardı; her satıra "Tabloda" bağlantısı eklendi → `/araclar/sarj-tablosu?marka=…#arac-…`, satır vurgulu.) Ürün (şarj ünitesi) sayfasındaki "bu üniteyle uygun araçların süreleri" tablosunda araç adından evde şarj tablosundaki satırına değil araç sayfasına gidiliyor mu kontrol; tabloya "Tüm araçları evde şarj tablosunda gör" bağlantısı (`/araclar/sarj-tablosu`).
- [x] 29. (15 Aralık: doğrulandı — marka değişince `#arac-…` düşüyor ve vurgu kalkıyor; Tüm markalar'a dönünce de vurgu yok. Kod değişmedi, açıklama eklendi.) Evde şarj tablosunda vurgulanan satır varken marka değiştirilirse adresteki `#arac-…` kalksın (şimdiki davranışı doğrula; satır süzgeçte yoksa vurgu sessizce kaybolur).
- [ ] 31. (14 Aralık gece: 9 araç sayfasına resmi TR broşür / katalog PDF'lerinden fotoğraf eklendi — Togg T10F, T10X ×2, Hyundai INSTER / IONIQ 5 / IONIQ 6, Peugeot E-3008 / E-2008, Renault Scenic E-Tech. Kalan: PDF kaynağı olmayan araçlar ve ürünler; Renault Megane broşür bağlantısı HTTP 410 — yeni broşür adresi bulunmalı, SORULAR 54.) **Araç ve ürün fotoğrafları (site sahibinin kararı, 14 Aralık 2026):** temsili görsel / çizim yerine üreticinin basın sitesinden gerçek fotoğraflar, her araç / ürün için 2–5 adet, kaynakla (`src/data/fotograflar.ts` → `FOTO_KAYNAKLARI`; altyapı hazır). Bekliyor: basın sitelerinin bu ortamda erişime açılması (SORULAR 53). Açılınca araçlardan başla, sonra şarj üniteleri ve inverterler.
- [x] 30. (16 Aralık: AC kısayollarının altında küçük bağlantı; menü değişmedi.) Ana sayfa "Araçlar" bölümüne "Evde şarj tablosu" kısa bağlantısı (SORULAR 46/1 yanıtı gelmediyse yalnızca bölüm içi küçük bağlantı; menü değişmez).

- [x] 32. (16 Aralık: aranıp bulunamadı. Explorer broşürü Temmuz 2026 ve Capri broşürü Ağustos 2026'nın metin katmanı tarayıcıda açıldı: yalnızca DC ifadeleri var ("DC'de 185 kW'a kadar", "%10'dan %80'e 26 dakika"), AC gücü / duvar tipi şarj gücü yok; ford.com.tr model sayfaları ve `/elektrikli-araclar/sarj` sayfasında da AC değeri yok. Explorer broşürünün son 2 sayfasındaki kısa metin gömülü yazı tipiyle kodlu, çözülemedi. AC boş kalır; SORULAR 55/2 açık. Kullanım kılavuzu çıkarsa yeniden bakılır.) Ford Explorer / Capri: AC şarj gücü föyde yok → evde şarj tablosunda ve ünite önerisinde yoklar. Ford TR broşürü ya da kullanım kılavuzunda "11 kW" gibi açık AC değeri aranacak (broşür metni PDF'ten okunamadı; sayfa görüntüsüyle bakılmalı).
- [x] 34. (16 Aralık, 2. çalışma: Chromium'un ICU verisinde `az` kalıpları eksik — sayı "89.6", ay "2026 M12". Ortak `src/i18n/bicim.ts` → `sayiBicimle` (AZ'de ondalık virgül / binlik nokta, `tr-TR` biçimi) ve `tarihBicimle` (AZ ay adları elle: "dekabr 2026", gün "16.12.2026"); 6 dosyadaki `az-Latn-AZ` çağrıları buna geçti. AZ ana sayfa, araç, ürün, güneş sayfalarında doğrulandı.) Ana sayfa "Örnek araç sayfaları" kartlarında AZ dilinde sayı biçimi noktalı çıkıyor ("89.6 kWh"; TR "89,6"): `az-Latn-AZ` biçimi tarayıcıda virgül vermiyor olabilir — adım 26'daki gibi dile uygun biçim yardımcısına geçir ve diğer AZ sayılarını kontrol et.
- [x] 33. (16 Aralık: `surumGrubu` alanı; Ford Explorer ×3, Capri ×3 ve Togg T10X V2 RWD / 4More sayfalarında "Diğer sürümler" bağlantıları.) Aynı modelin sürüm sayfaları (Ford Explorer 125 / 140 / 250 kW) arasında araç sayfasında "Diğer sürümler" bağlantıları.

- [x] 40. (17 Aralık, 2. çalışma: Kia'nın E-Broşür listesindeki EV6 / EV9 dosyaları zaten kullanılan föyler; eski EV9 föyü 404. İç mekân, site sahibinin 17 Aralık kararıyla resmi TR özellikler sayfalarından 2'şer fotoğraf (900 px) olarak eklendi: `FotoKaynagi.ek` → `i01`, `i02` dosyaları kendi kaynaklarıyla gösteriliyor.) Kia EV6 / EV9 föylerinde iç mekân fotoğrafları küçük (207 px); Kia TR model sayfasındaki daha büyük "E-Broşür" varsa (föy dışı) oradan iç mekân fotoğrafı ekle.
- [x] 41. (17 Aralık, 2. çalışma: arama ya da süzgeç açıkken sonuçsuz marka düğmeleri gizleniyor, sıranın sonunda "N markada sonuç yok" yazıyor; seçili marka 0 olsa da görünür kalıyor. Süzgeçsiz listede tüm markalar aynen. Araçlar sayfasındaki fotoğraf notu "broşür ya da resmi model sayfası" olarak güncellendi.) `/araclar` marka düğmelerinde süzgeç sonrası 0 olan markalar soluk görünüyor; mobilde uzun yatay satır — süzgeç açıkken 0'lı markaları gizlemeyi değerlendir.
- [ ] 35. (16 Aralık, 2. çalışma: SORULAR 56/1 yanıtı bekleniyor; yanıt yoksa notta kalır — atlandı.) Kia EV2 Long Range (61,0 kWh) ayrı sürüm sayfası olarak eklensin mi? (Kaynakta AC süresi var; DC gücü yok.) Ford sürümleri gibi `surumGrubu` ile bağlanabilir.
- [x] 36. (16 Aralık, 2. çalışma.) Araç sayfasının yapılandırılmış verisine (schema.org Car) fotoğraflar: resmi TR broşüründen fotoğrafı olan araçlarda `image` (tam adres, en fazla 4); fotoğrafsız araçta alan yok.
- [x] 37. (17 Aralık: "Yalnızca fotoğraflı modeller" kutusu, adreste `?foto=1`; sayım satırına "N modelin fotoğrafı var".) `/araclar` listesinde "Fotoğraflı" süzgeci ya da fotoğraflı araçların sayısı (16 araç oldu); fotoğrafsız araç kartında temsili görsel etiketi kalır.
- [x] 38. (17 Aralık: `isoTarihBicimle` — ISO tarihi yerel öğlenle kurar; araç kartındaki ham "2026-08" belge tarihi dile uygun ay adına döndü; haberler `uzun` biçimle; ürün erişim tarihi aynı yardımcıyla. İstanbul ve New York saat diliminde aynı gün doğrulandı.) Ürün kaynak tarihleri ve haber tarihleri de `tarihBicimle` ile (haberler yalnızca TR; ürün sayfası üç dilde — adım 34'te geçti, kontrol).
- [x] 39. (16 Aralık: kodda başka "iconic" / Megane 22 kW kaydı yok; tablo ve ürün sayfaları veriden hesaplanıyor.) Megane E-Tech donanımları (techno / esprit Alpine) broşürde aynı AC 11 kW; eski "iconic 22 kW" bilgisini başka sayfa (ör. evde şarj tablosu notları) kullanıyorsa temizle.

- [x] 42. (18 Aralık: markanın fotoğraflı modeli seçiliyor, fotoğraflı markalar önde; kartın üstünde aracın ilk fotoğrafı (küçük boy). Şu an 6 kartın 6'sı fotoğraflı.) Ana sayfa "Örnek araç sayfaları" kartlarında fotoğraf.
- [x] 43. (18 Aralık: araç galerisinde kaynak satırının altında "Fotoğraflarda opsiyonel donanım ya da farklı bir donanım seviyesi görülebilir." TR/EN/AZ. Opel TR sayfasındaki "Resimlerde opsiyonel ekipmanlar görülebilir" notuna benzer; model sayfası fotoğrafları çoğu zaman üst donanımı gösteriyor.) Araç fotoğraflarına opsiyonel donanım notu.
- [x] 44. (18 Aralık, 2. çalışma: araç adının solunda 56×36 küçük fotoğraf, fotoğrafsız araçta boş gri kutu (hizalama); 640 px altında gizli. 390 px'te satırlar değişmedi.) Fotoğraflı araçlarda `/araclar/sarj-tablosu` satırlarında küçük fotoğraf (mobilde gizli) — tabloyu kalabalıklaştırıyorsa vazgeç; önce 390 px'te dene.
- [ ] 45. (20 Aralık: **Vestel EVC04** yapıldı — mağazadaki kaynak PDF (statik.vestel.com.tr) içinde CMYK + saydamlık maskeli (SMask) ürün görselleri; tarayıcıda `DecompressionStream` ile açılıp beyaz zemine çizildi, 2 görsel (fiş takılı / çıkarılmış). PDF'teki görseller ~780 px ve 3D çizim görünümünde. **Schneider EVlink Pro AC (EVB3S22N41)** Schneider Türkiye sitesinde yok (`se.com/tr/tr/product/EVB3S22N41` → “Tüm Ürünler” sayfasına yönleniyor) → TR kaynağı yok, SORULAR 61/1 yanıtı beklenir. 21 Aralık: **ABB Terra AC** (ABB Türkiye TR broşür PDF'i) ve **Huawei SCharger** (solar.huawei.com/tr ürün sayfası) yapıldı. 21 Aralık, 2. çalışma: **Schneider EVlink kablo 5 m** (se.com/tr ürün sayfası) yapıldı; 7 m kablonun ve Huawei SUN2000-KTL-M1'in TR sayfası yok. TR kaynağı olan ürün kalmadı → kalanlar (Wallbox ×3, Tesla, Easee, Zaptec, SMA ×2, GoodWe ×2, Fronius ×2, SolarEdge, Schneider EVlink Pro AC, kablo 7 m, Huawei inverter) için SORULAR 61/1 yanıtı beklenir. 18 Aralık, 2. çalışma: hazırlık yapıldı — hiçbir ürünün fotoğrafı yok (`src/assets/fotograflar/urunler` boş). 20 ürün: şarj ünitesi Vestel EVC04, ABB Terra AC, Wallbox Pulsar Plus / Plus Socket / Max, Schneider EVlink Pro AC 22, Tesla Wall Connector, Easee Charge Core, Zaptec Go 2, SMA eCharger 22, Huawei SCharger, GoodWe HCA G3, Fronius Wattpilot Flex Home, SolarEdge Home EV Charger; kablo Schneider EVlink 5 m / 7 m; inverter Huawei SUN2000-KTL-M1, Fronius Symo GEN24 Plus, SMA STP Smart Energy, GoodWe ET PLUS+. Resmi TR kaynağı büyük olasılıkla Vestel ve Schneider (se.com/tr), belki ABB / Huawei; diğerlerinin TR sitesi yok → hangi kaynaktan alınacağı SORULAR 61'de soruldu. Fotoğrafsız araçlar bitince başlanır.) Ürün (şarj ünitesi) fotoğrafları: fotoğrafsız araçlar bittikten sonra mağazadaki ünitelerin üretici veri sayfası / TR distribütör kataloğu PDF'inden fotoğraf (adım 31'in ürün kısmı); önce hangi ürünlerin fotoğrafsız olduğunu listele.

- [x] 46. (18 Aralık, 2. çalışma: araç ↔ ünite tablosu zaten evde şarj tablosu (adım 7) olduğundan adım, ürün sayfasındaki "bu üniteyle uygun araçların süreleri" tablosuna uygulandı; ortak bileşen `src/components/galeri/AracKucukFoto.tsx`, iki tablo da onu kullanıyor.) Araç listeleyen diğer tablolarda da küçük fotoğraf (adım 44'teki gibi, mobilde gizli).
- [x] 47. (19 Aralık: yapıldı — 117 araç sayfası adresine (TR/EN/AZ) toplam 408 `<image:image>`; dist/assets'te aynı baytlı dosya aranarak özetli ad bulunuyor.) Sitemap'e görsel girdileri: fotoğraflı araç sayfalarına `<image:image>` (ilk 1–4 fotoğrafın tam adresi); `scripts/sitemap-olustur.mjs` fotoğraf klasörlerini okuyabilmeli.

- [x] 48. (19 Aralık, 2. çalışma: gri kutu yerine görünmez boşluk — adlar aynı hizada, "fotoğraf eksik" izlenimi yok; SORULAR 61/2 farklı derse tek satırda geri alınır. Önceki not: 19 Aralık: bekletildi — yalnızca 3 fotoğrafsız araç kaldı (BYD Atto 3, Seal U, Tesla Model Y); bir sonraki fotoğraf çalışmasında biterse gri kutu kendiliğinden kalmaz. Bitmezse ya da SORULAR 61/2 "gizle" derse yapılır.) Fotoğrafsız araçlar bitince evde şarj tablosu ve ürün tablosundaki boş gri kutular kalkar; o zamana kadar kalırsa "fotoğraf yok" yerine kutuyu tamamen gizlemeyi değerlendir (site sahibi görüşü: SORULAR 61).

- [x] 49. (19 Aralık: yapıldı.) Araç sayfasının altında "Markanın diğer modelleri": aynı markanın en fazla 8 modeli küçük fotoğraflı kartla (fotoğraflılar önce; sürüm grubu tek kart), yalnızca kaynaklı batarya / AC; "Tüm araçları gör" bağlantısı. TR/EN/AZ.

- [x] 50. (19 Aralık, 2. çalışma: `ekOnek()` girdideki `ek.onek`'i okur; sıralama `fotograflar()` ile aynı (`localeCompare('en', numeric)`); 432 görsel girdisi; JSON-LD ile 6 sayfada birebir aynı.) Sitemap fotoğraflarına ek kaynaklı görselleri (ör. Kia EV6 / EV9 `i01`) de katmak: JSON-LD `image` bunları içeriyor, sitemap yalnızca ana kaynağınkileri. İkisini aynı listeden (`fotograflar()` sırası) üret.

- [x] 52. (20 Aralık: ATTO 3 model sayfasının HTML'indeki tüm `bydauto.mncdn.com/storage/*.jpg` görselleri tarandı — galeri görselleri genel adlarla (`f01-2.jpg`, `f02-1-1.jpg`, `f10.jpg` …) kökte duruyor; 4 fotoğraf (stüdyo yan, ön, kokpit, ekran). Tesla Türkiye Model Y sayfası (`tesla.com/tr_TR/modely`) yerleşik tarayıcıda açıldı; `digitalassets.tesla.com` görsellerinden 4 fotoğraf (yolda ön, yan, arka, iç); geniş iki görsel 16:9 kırpıldı.) BYD ATTO 3 ve Tesla Model Y fotoğrafı: ATTO 3 model sayfasında yalnızca 1–2 görsel (`atto3/atto3-model-sayfası-2024my/…`, `atto3-sarj.jpg`) → BYD TR'nin diğer resmi sayfalarında (fiyat listesi, "BYD Modelleri") büyük kişisiz görsel ara; Tesla için tesla.com/tr_TR Model Y sayfası (Türkiye sayfası) dene.
- [x] 53. (20 Aralık: `sayfaFotolari()` araç ve ürün sayfalarını birlikte işliyor; ürün JSON-LD'sine de aynı ilk 4 fotoğraf `image` olarak eklendi. 462 görsel girdisi.) Ürün sayfalarında da sitemap görseli: ürün fotoğrafı eklenince (adım 45) `aracFotolari` yerine `araclar` / `urunler` için ortak işlev; şimdilik ürün fotoğrafı yok.
- [x] 51. (20 Aralık: `?marka=byd`; düğmeler adresi değiştiriyor (geçmişe yeni kayıt eklemeden), “Filtreleri temizle” siler; mobilde seçili marka düğmesi yatay satırda ortaya kaydırılıyor. Araç sayfasındaki bağlantı “Tüm BYD modellerini gör →” (TR/EN/AZ) ve `/araclar?marka=byd` açıyor.) `/araclar` sayfasında marka seçimini adreste tut (`?marka=byd`, şarj tablosundaki gibi); "Markanın diğer modelleri" bölümündeki "Tüm araçları gör" bağlantısı o markayla açılsın.

- [x] 54. (21 Aralık: sayfadaki üç sürüm okundu — Model Y (Arkadan Çekiş, 175 kW), Premium (Arkadan Çekiş / Çift Motorlu Dört Çeker, 250 kW), Performance (Çift Motorlu Dört Çeker, 250 kW). Sitedeki sayfa "Model Y" adını taşıdığı için temel sürüm: çekiş arka, DC 175 kW; diğerleri notta; batarya / AC sayfada yok. Premium ayrı sürüm sayfası olsun mu: SORULAR 65/2.) Tesla Model Y teknik değerleri: Tesla Türkiye Model Y sayfası artık yerleşik tarayıcıda okunabiliyor (20 Aralık: “Model Y Özellikleri” — Arkadan Çekiş, “Maksimum Supercharging … Maksimum 175 kW”, WLTP 534 km; batarya kWh ve AC gücü sayfada yok). Sitedeki kayıt “Model Y Long Range” adıyla ama kaynak (kılavuz) genel; sayfa temel (arkadan itişli) Model Y'yi gösteriyor → sürüm ayrımı netleşmeden değer yazılmaz. Önce sayfadaki sürüm sekmeleri (Model Y / Premium / Performance) ayrı ayrı okunup hangi sürümün sitede durduğuna karar verilmeli; gerekirse SORULAR'a yaz. Araç sayfasındaki “teknik tablo okunamadı” notu da güncellenmeli.
- [ ] 56. Tesla Model 3 / Y Premium ve Performance sürümleri: SORULAR 65/2 "evet" derse `surumGrubu: 'tesla-model-3'` / `'tesla-model-y'` ile ayrı sürüm sayfaları (yalnızca sayfadaki çekiş, motor sayısı "Çift Motorlu", DC 250 kW).
- [x] 57. (21 Aralık, 2. çalışma: kart zaten `object-contain` + beyaz zemin; geniş fotoğrafta üst / altta beyaz bant kalıyordu → `FotoKaynagi.kartKapla` ile o üründe `object-cover`; Huawei SCharger'da ürün tam görünüyor.) Ürün kartlarında kare kırpım: Huawei SCharger'ın geniş fotoğrafı ürün kartında ortadan kırpılıyor (ürün görünür, sorun yok); geniş fotoğraflı ürün sayısı artarsa kartta `object-contain` + koyu zemin değerlendir.
- [x] 58. (22 Aralık: sayfa düzelmiş, i5 eDrive40 eklendi; iX3 hâlâ satışta değil — adım 62'ye taşındı.) BMW i5: BMW TR teknik veri sayfası (`/tr/all-models/bmw-i/i5/bmw-i5-teknik-veriler.html`) düzelince ya da sürüm seçicisi
  gelince yeniden bak (21 Aralık: tablo iX benzeri değerler gösteriyor); BMW iX3 (NA5) TR'de satışa çıkınca teknik tabloyu oku.
- [x] 59. (22 Aralık: TR sayfasında teknik tablo yok; ürün adı tüm değerleri doğruluyor → kaynak se.com/tr.) Mağazadaki ürün kaynakları: Schneider EVlink kablo 5 m artık se.com/tr'de var → ürün verisi kaynağını (şu an se.com/nz)
  TR sayfasına çevirmeden önce TR sayfasındaki akım / faz / uzunluk / soket değerlerini satır satır doğrula.
- [x] 55. (22 Aralık: tamamlandı; global kaynak kararıyla kalan 7 model de fotoğraflandı.) Katalogda adı olan ama araç sayfası olmayan 16 model (`src/data/araclar.ts` → `MODELLER`; araç kartı temsili görselle duruyor): yeni model kuralının ilk adayları. Her çalışmada 1–2 tanesi için resmi TR kaynaktan veri + fotoğraf; Türkiye'de satılmıyorsa SORULAR'a “katalogdan çıkarılsın mı?” sorusu.

- [x] 60. (22 Aralık: Volvo Birleşik Krallık kaynağıyla sayfası açıldı, katalogda kalıyor.) Volvo EX90: Volvo Türkiye listesinde yok (22 Aralık). SORULAR 67/2 yanıtına göre katalogdan çıkar ya da kalsın; yanıt yoksa kalır.
- [x] 64. (22 Aralık) Marka sayfaları: `/araclar/marka/<slug>` (üç dil, sitemap, kendi başlığı); marka kartları oraya gitsin.
- [x] 65. (22 Aralık) Ana sayfayı kısalt (telefonda ~18 ekran): harita, araçlar, ürünler ve kurulum teklifi önce görünsün. Bölüm sırası site sahibine sorulmalı.
- [ ] 63.  (28 Aralık: Peugeot Türkiye'nin 308 teknik broşürü (Ağustos 2026) yalnızca 1.5 BlueHDi 130 hp EAT8 içeriyor, E-308 yok; Peugeot UK fiyat / teknik kılavuz listesinde 308 kılavuzu yok → değer yazılmadı.)(23 Aralık, 2. çalışma: Xiaomi kısmı yapıldı — Çin model sayfalarındaki "版本对比" sürüm kartları (görsel) okundu: SU7 temel 73 kWh; YU7 Standard arkadan itiş, 73 kWh; AC / DC şarj gücü sayfalarda yok. Kalan: Peugeot E-308.) (23 Aralık: E-308 için Peugeot UK fiyat / donanım kılavuzu denendi — 2021 tarihli, E-308 yok; Çinli modellerden MGS5 EV ve MG IM5 eklendi; XPENG P7+ / X9 BAE sayfalarında batarya / şarj gücü yok.) Xiaomi SU7 / YU7 ve Peugeot E-308 değerleri: resmi teknik tablo bulununca doldur. Çinli yeni modeller: yukarıdaki aday listesi, her çalışmada 2–3.
- [x] 61. (23 Aralık: yapıldı — teknik özellikler RWD / 82 kWh, destek sayfası azami 11 kW, model yılı 2027; DC boş.) Volvo EC40 (Volvo TR listesinde var, sitede yok): EX40 ile aynı yöntem (teknik özellikler + destek "Yaklaşık şarj süreleri") ile ekle.
- [ ] 62. BMW i5 xDrive40 Sedan / M60 ve i5 Touring: SORULAR 67/3 "evet" derse `surumGrubu: 'bmw-i5'` ile ayrı sürüm sayfaları (teknik veri
  sayfasındaki seçiciden). BMW iX3 (NA5) TR'de satışa çıkınca teknik tabloyu oku.

- [x] 66. (23 Aralık, 3. çalışma: yapıldı — Renault UK teknik özellikler sayfasından evolution+ 150 hp: önden çekiş, 52 kWh, AC 11 kW, DC 100 kW; 4 fotoğraf Renault UK model sayfasından, `cdn.group.renault.com` görselleri 1280 px; Renault TR'de R4 sayfası hâlâ 404.) Renault 4 E-Tech: üreticinin resmi bir ülke sitesinden (renault.co.uk / renault.fr teknik özellikler ya da broşür) batarya, AC, DC, çekiş ve fotoğraf.
- [x] 67. (24 Aralık: MG4 EV Urban eklendi; MG UK broşür sayfasında başka tam elektrikli MG olarak IM6 ve Cyberster var → adım 76.) (23 Aralık, 2. çalışma: XPENG kısmı yapıldı — Almanya model sayfalarındaki Kasım 2026 "Preisliste und technische Daten" PDF'lerinden P7+ RWD Long Range ve X9 Long Range eklendi. Kalan: MG.) MG UK broşür sayfasındaki diğer elektrikli MG'ler (MG4 EV Urban, MG ZS EV varsa) ve XPENG P7+ / X9 için batarya içeren resmi teknik tablo (XPENG Avrupa ülke siteleri) — Çinli model ağırlığı.
- [x] 68. (24 Aralık: yapıldı — değerler farklı çıktı, tarihli Avrupa belgesine çevrildi, SORULAR 72.) XPENG G6 / G9: Almanya model sayfalarında da Kasım 2026 tarihli "TechSpecs" PDF'leri var (şu an BAE sayfası, tarihsiz). Değerleri bu PDF'lerle karşılaştır; fark varsa notta belirt, kaynağı tarihli belgeye çevir.
- [ ] 69. Xiaomi YU7 / SU7 diğer sürümleri (YU7 Pro / Max, SU7 Pro / Max): sürüm kartlarında batarya ve çekiş var → `surumGrubu` ile ayrı sürüm sayfaları (SORULAR 70/2 yanıtına göre).
- [x] 70. (23 Aralık, 3. çalışma: tarandı — arayüz metinlerinde sabit sayı yok; ana sayfa şeridi `MODELLER.length` / `MARKALAR.length` ile hesaplıyor. Tek sabit sayı `Vehicles.tsx` yorumundaki "77 kart"tı, düzeltildi.) Kodda sabit model sayısı (ör. `src/pages/Vehicles.tsx` yorumunda "77 kart") ve metinlerdeki sayılar: veriden hesaplanan sayıya geç ya da güncelle.
- [ ] 71. (30 Aralık: SolarEdge yine Cloudflare 403; Wallbox SORULAR 76 bekliyor.) (29 Aralık, 2. çalışma: SolarEdge yine Cloudflare 403; Wallbox SORULAR 76 bekliyor.) (29 Aralık: SolarEdge yine Cloudflare 403; Wallbox SORULAR 76 bekliyor.) (28 Aralık: SolarEdge yine Cloudflare 403; Wallbox SORULAR 76 bekliyor.) (27 Aralık: SolarEdge yine Cloudflare 403; Wallbox SORULAR 76 bekliyor.) (26 Aralık, 2. çalışma: SolarEdge yine Cloudflare 403; Wallbox Pulsar Plus SORULAR 76 yanıtını bekliyor → fotoğraf eklenemedi.) (26 Aralık: SolarEdge yine Cloudflare 403; Wallbox UK'de Pulsar Plus artık yok → katalogdan çıkarılması SORULAR 76'da soruldu.) (25 Aralık, 2. çalışma: SolarEdge yine Cloudflare 403 → atlandı; Wallbox Pulsar Plus denenmedi.) (25 Aralık: Fronius Wattpilot Flex Home yapıldı (yardım merkezi ürün görseli). Wallbox Pulsar Plus / Plus Socket: veri sayfaları yalnızca çizim, AB ülke sayfaları 404, ABD sayfası Kuzey Amerika ürünü → atlandı; Wallbox destek sitesindeki kurulum kılavuzu ya da başka bir resmi AB sayfası denenebilir. Kalan: Wallbox Pulsar Plus / Plus Socket, SolarEdge Home EV Charger.) (24 Aralık, 2. çalışma: Schneider 7 m kablo yapıldı (Schneider Almanya, PB113589). Fronius Wattpilot Flex Home yine atlandı — uluslararası sayfada yalnızca kişi odaklı / ödül rozetli görseller ve Flex Pro ürün fotoğrafı var; Fronius yardım merkezindeki ürün sayfası denenebilir. Kalan: Wallbox Pulsar Plus / Plus Socket, Fronius Wattpilot Flex Home, SolarEdge Home EV Charger.) (24 Aralık: GoodWe ET PLUS+ ve Schneider EVlink Pro AC yapıldı; SolarEdge Cloudflare korumalı → atlandı. Kalan: Wallbox Pulsar Plus / Plus Socket, Schneider 7 m kablo, Fronius Wattpilot Flex Home, SolarEdge Home EV Charger.) (23 Aralık, 3. çalışma: Fronius Symo GEN24 Plus ve GoodWe HCA G3 yapıldı. Kalan: Wallbox Pulsar Plus / Plus Socket, Schneider EVlink Pro AC ve 7 m kablo, GoodWe ET PLUS+, Fronius Wattpilot Flex Home, SolarEdge Home EV Charger.) Fotoğrafı hâlâ olmayan ürünler (23 Aralık, canlı oturum sonunda): Wallbox Pulsar Plus / Plus Socket (Wallbox UK sitesinde artık yok; yalnızca Pulsar Max ve Quasar 2 listeleniyor — katalogda kalsın mı, site sahibine sorulmalı), Schneider EVlink Pro AC ve 7 m kablo, GoodWe HCA G3 ve ET PLUS+, Fronius Wattpilot Flex Home (sayfadaki görseller kişi odaklı ya da ödül rozetli) ve Symo GEN24 Plus, SolarEdge Home EV Charger. Fronius'un Türkiye sitesi var (önce o denenmeli).
- [ ] 72. (30 Aralık: yeni marka Fox ESS — A Series (fox-ess.com veri sayfası V1.4 + Fox ESS İngiltere `fox-ess.uk/ev-chargers/`; ürün görselleri UK sitesinin `wp-content/uploads/2026/06/<n>.png`, saydam PNG). Global sitenin indirme sayfası filtreyi uygulamıyor; veri sayfası adresi UK sayfasındaki bağlantıdan. UK sayfasında "ChatGPT-Image…" adlı yapay görseller de var → kullanılmadı. Sırada: Fox ESS A Lite (kablolu, 5 m), Sigenergy DC, go-e Tower FBS HOME.) (29 Aralık, 2. çalışma: yeni marka Deye — Smart EV Charger SUN-EVSE11K01 / 22K01-EU-AC (deyeinverter.com ürün sayfası teknik tablosu; iki resmi ürün görseli). Anker SOLIX V1 Almanya'da AFIR nedeniyle değişiklik duyurulu → atlandı; Hoymiles sitesinde şarj ünitesi yok; Lynk & Co UK sitesi 404 / 500. Sırada: Deye veri sayfası (indirme alanı), Sigenergy DC şarj ünitesi, go-e Tower FBS HOME.) (29 Aralık: yeni marka Sigenergy — Sigen EV AC Charger 2 eklendi (ürün sayfası + teknik özellikler sekmesi; veri sayfası indirme merkezinde, açılmadı). EcoFlow Almanya sitesinde şarj ünitesi bağlantısı yok. Sigenergy'de ayrıca `products/ac-charger` (önceki sürüm) ve DC şarj ünitesi var.) (28 Aralık: Autel TR sayfası yine 403; AB ürün sayfasında (autelenergy.com/eu/product/ac-compact-2) teknik tablo yok, belge merkezinde yalnızca kurulum kılavuzu adı görünüyor, bağlantısı açık listelenmiyor → atlandı. go-e mağazasındaki "Type 2 cable holder" SOMA ürünü (go-e üretici değil) → eklenmedi.) (24 Aralık, 2. çalışma: Sungrow AC22E-01 eklendi — Sungrow ürün sayfası + veri sayfası sürüm 7; ürün sayfasında soketli / kapaklı sürümler de anılıyor, yan görünüm görseli 500 px ve gradyan zeminli → kullanılmadı.) (24 Aralık: Growatt THOR 07/11/22AS-P-EW1 eklendi — Growatt ürün sayfası + Ekim 2026 veri sayfası; Growatt'ın ürün listesinde THOR 07/11/22AS-S-EW1 (başka sürüm) da var.) (23 Aralık, 3. çalışma: go-e Charger Gemini flex 2.0 eklendi; Autel TR sayfası 403, AB sayfasında teknik tablo yok → atlandı. go-e'nin aksesuar sayfasında (go-e.com/en/products/accessories) adaptör / kablo / duvar tutucusu adayları var.) Mağaza: aksesuar çeşidi — Tesla Mobile Connector / adaptörler (Tesla mağazası bot korumalı), go-e Gemini flex (taşınabilir), Mennekes / Phoenix Contact kabloları, Çinli üreticilerden (Autel, BYD, Huawei) ünite ve aksesuar.
- [ ] 73. (27 Aralık, 2. çalışma: Leapmotor UK model sayfası "Standard 174kW charging capability" yazıyor (global sayfa hâlâ 168 kW); UK fiyat / teknik föyü (PDF, 1 Aralık 2026) 67,1 kWh ve RWD'yi doğruluyor ama DC gücü yok → föy kaynak olarak eklendi, DC boş kaldı; SORULAR 79/3.) Leapmotor B05 DC şarj gücü: broşür (tarihsiz) 174 kW, model sayfası 168 kW. Tarihli bir teknik belge bulunursa ya da SORULAR 71 yanıtına göre doldur.
- [x] 74. (25 Aralık: Polestar 2 Long range Single motor eklendi → tamam.) (24 Aralık, 2. çalışma: Polestar 3 Rear motor eklendi; AC gücü sayfada yalnızca şarj süresi satırında → boş. Kalan: Polestar 2.) Polestar: Polestar 2 / Polestar 3 (Polestar UK teknik özellik sayfaları aynı düzende) — Çin'de üretilen Polestar modelleri; Polestar 4 SUV (2027) de var.
- [ ] 75. (30 Aralık: Lynk & Co 02 Core eklendi (yeni marka `lynk-co`; Lynk & Co Almanya `lynkco.com/de-de/cars/02/specifications`, PDF `fde-web-prd-001-…azurefd.net` CORS kapalı → sekme bir görsele götürülüp aynı kökenden `fetch`). Lynk & Co 01 / 08 şarj edilebilir hibrit → eklenmez. Sırada: ONVO, NIO EC7 / ET9, Voyah / GAC Aion / Hongqi (Avrupa resmi siteleri varsa).) (29 Aralık, 2. çalışma: OMODA 5 EV ve JAECOO 5 EV eklendi (yeni markalar `omoda`, `jaecoo`; OMODA & JAECOO İspanya ficha técnica sayfaları — omodajaecoo.es/modelos/<model>/ev-ficha-tecnica; görseller sanity.cdn.drivvn.tech, sekme bir görsele götürülüp aynı kökenden `?w=1600&fm=jpg`). Türkiye sitesinde (omodajaecoo.com.tr) yalnızca hibrit / benzinli modeller var. XPENG G9L Almanya'da hâlâ teknik belge yok. Sırada: JAECOO 7 / OMODA 7 tam elektrikli sürümü varsa, ONVO (onvo.cn), Lynk & Co 02 (site düzelince), NIO EC7 / ET9.) (29 Aralık: NIO ET7 (çift motor, dört çeker, sedan; standart batarya ve şarj gücü sayfada yok) ve NIO'nun markası firefly (firefly.world: AC 7 / 11 kW, DC 100 kW, 330 km WLTP, arkadan itiş, hatchback; kılavuzda CCS, batarya kWh yok) eklendi; firefly ayrı marka yerine NIO altında. Sırada: ONVO (onvo.cn, Çince), NIO EC7 / ET9 / ES7 (batarya açık yazarsa), Omoda E5.) (28 Aralık, 2. çalışma: NIO ET5T eklendi (Long Range, 102 kWh, 805 km CLTC). NIO ES7 sayfasında batarya yalnızca menzil dipnotunda (150 kWh) → eklenmedi; EC7 / ET9 sayfalarında batarya seçeneği açık yazmıyor. Sırada: NIO Firefly / ONVO resmi sayfaları, Omoda E5.) (28 Aralık: NIO ES6 ve EC6 eklendi (nio.com global; çift motor, 75 / 100 / 150 kWh, 75 esas). Zeekr Azerbaycan sitesinde (zeekrlife.com/ru-az) yalnızca 001 ve X var, 7GT yok. Sırada: NIO ET9 / ES7 / EC7 / ET5T (sayfada batarya / motor yazıyorsa), Omoda E5 başka resmi ülke sitesi.) (27 Aralık, 2. çalışma: NIO ES9 ve ES8 eklendi (nio.com global). Sırada: NIO ES6 / EC6 (75 / 100 kWh seçenekleri sayfada), Zeekr Azerbaycan sitesi (zeekrlife.com/ru-az) üzerinden 7GT / 009, Omoda E5 başka resmi ülke sitesi.) (27 Aralık: Polestar 5 Dual motor eklendi (Polestar UK). Omoda UK adresi bayi sitesine yönleniyor, XPENG G7 Almanya'da yok. Sırada: Zeekr 7GT, Lotus Eletre / Emeya (Geely), Polestar 4 SUV.) (26 Aralık, 2. çalışma: Geely EX2 Max / Pro eklendi (Geely UK model sayfası + UK Specification Guide; AC gücü kaynakta yok). Sırada: Omoda / Jaecoo E5 (yeni marka kaydı gerekir), Zeekr 7GT, XPENG G7.) (26 Aralık: BYD Atto 3 EVO Design / Excellence eklendi (BYD Europe belgesi). BYD Avrupa listesindeki diğer yeni modeller (Sealion 5, Seal 6, Atto 2 DM-i) şarj edilebilir hibrit → eklenmez.) (25 Aralık, 2. çalışma: XPENG L03 Long Range eklendi (XPENG Almanya teknik veri belgesi, Kasım 2026). XPENG G9L Almanya sayfasında teknik veri belgesi yok, değerler "Typgenehmigung" öncesi → atlandı.) (25 Aralık: Leapmotor B03X eklendi.) (24 Aralık, 2. çalışma: smart #3 ve MG Cyberster eklendi.) (24 Aralık: smart #1 ve #5 eklendi; Zeekr 7GT ülke sitelerinde yok, Zeekr 009 kaynağında şarj gücü yok.) Çinli yeni model adayları (her çalışmada 1–2): Leapmotor B03X, Zeekr 7GT, BYD Sealion 5 / Seal 6 (tam elektrikli olduğu resmi sayfadan doğrulanmalı), Smart #1 / #3 / #5 (smart Avrupa siteleri), Geely E5 / EX2, Omoda E5 / Jaecoo E5, Xpeng G7.

- [x] 76. (24 Aralık, 2. çalışma: Cyberster Trophy ve IM6 100 Long Range eklendi.) MG IM6 ve MG Cyberster (MG UK broşürleri `mg.co.uk/brochure`; IM6 broşürü `102896.002_UK_Brochure_MG_IM6_Redesign_NEW_26 v2.1.pdf`) — Çinli model ağırlığı.
- [ ] 77. (24 Aralık, 2. çalışma: smart #3 Premium eklendi; smart #2 homologasyon bitince.) smart #3 (uk.smart.com/en/models/hashtag-three/specifications/, aynı tablo düzeni) ve smart #2 (homologasyon sürüyor → değerler kesinleşince).
- [x] 78. (25 Aralık: yapıldı — XPENG Almanya model sayfaları.) XPENG G6 / G9 fotoğrafları BAE sayfasından (2025 model yılı); Almanya model sayfalarındaki yeni model yılı görselleriyle değiştirilebilir (SORULAR 72 yanıtına göre).

- [x] 79. (27 Aralık: yapıldı — Polestar 4 sayfasında "AC charging: Up to 11 kW" satırı var, 11 kW kaldı; Polestar 3 / 5 yalnızca süre → boş.) Polestar 3 / 4 AC şarj gücü: Polestar UK "More on charging" sayfasında ya da kullanım kılavuzunda araç üstü şarj cihazı gücü (kW) açıkça yazıyorsa Polestar 3 AC alanını doldur; Polestar 4'teki "AC 11 kW" değerinin kaynağını da aynı ölçütle yeniden kontrol et.
- [ ] 80. (28 Aralık: go-e Tower FBS Wall Gemini (CH-20-03) ve Tower FBS Base (CH-20-05) eklendi. go-e mağazasında sırada: Tower FBS HOME / Wall HOME (go-eCharger HOMEfix için; HOMEfix mağazada yoksa atla), pedestal MB çatısı ve taban plakası.) (27 Aralık, 2. çalışma: go-e Tower FBS Gemini (CH-20-01, çatılı kilitli sütun) eklendi; Sungrow SH5T–SH12T hibrit inverter eklendi (Çinli üretici; ürün sayfasında veri sayfası yok, kullanıcı kılavuzu var). Sungrow AC şarj ünitesi listesinde AC22-01 dışında yalnızca DC üniteler (iDC30E vb.) var → wallbox uyum hesabına uymadığı için eklenmedi. go-e mağazasında sırada: Tower FBS HOME / Wall, Tower FBS Base, Tip 2 kablo askısı (duvar).) (27 Aralık: go-e twin pedestal MB eklendi; EcoFlow PowerPulse sayfası 404. go-e mağazasında sırada: Tower FBS Gemini / HOME, Tower FBS Wall, pedestal MB çatısı ve taban plakası.) (26 Aralık, 2. çalışma: go-e Stand PRO & CORE eklendi. go-e mağazasında sırada: twin pedestal MB, Tower FBS, go-e Case, Tip 2 kablo askısı (duvar).) (26 Aralık: go-e adaptör seti ve stand eklendi. Sırada go-e Tip 2 kablo askısı (`cable-holder-pedestal-mb-anthracite`), go-e Case, Stand PRO; Çinli üreticilerden ünite adayı aranmalı.) (25 Aralık, 2. çalışma: aksesuar çeşidi — go-e Tip 2 kablo Black Edition 5 m ve Tip 2 → Tip 1 kablo 5 m eklendi (shop.go-e.com resmi mağaza; menşei Çin). go-e mağazasında Helix kablolar, Gemini flex adaptör setleri, duvar braketi, go-e Case, Tower FBS ve pedestal adayları var.) (25 Aralık: Growatt THOR 07/11/22AS-S-EW1 eklendi.) Çinli şarj ünitesi / aksesuar adayları (mağaza): Sungrow AC22E-01 soketli sürüm (ayrı veri sayfası varsa), Huawei AC Smart Charger aksesuarları, Growatt THOR 07/11/22AS-S-EW1, BYD / Zeekr ev şarj üniteleri (resmi ülke sitelerinde teknik tablo varsa).
- [x] 81. (26 Aralık: veri sayfası 2 Aralık 2026 → IP54.) Fronius Wattpilot Flex Home koruma sınıfı: ürün sayfası IP66, yardım merkezi teknik verisi (Home 11 C6) IP54 → IP alanı boş. Fronius veri sayfası (datasheet PDF, yardım merkezi indirmelerinde) okunup tarihli değer bulunursa doldur (SORULAR 74).
- [x] 82. (25 Aralık, 2. çalışma: yapıldı — `leapmotor-b03x-pro`; broşür tablosu yeniden okundu: PMS 130 kW, FWD, 39,8 kWh, OBC 11 kW, DC 100 kW.) Leapmotor B03X Pro (39,8 kWh, DC 100 kW) ayrı sürüm sayfası (`surumGrubu: 'leapmotor-b03x'`) — aynı broşür tablosundan; yanıt beklemeden eklenebilir (değerler aynı resmi kaynakta).
- [x] 83. (25 Aralık, 2. çalışma: yapıldı — `polestar-2-standard-range`, `polestar-2-dual-motor`; Standard range tabloda 200 kW, dipnotta 220 kW yazıyor, notta ikisi de.) Polestar 2 Standard range Single motor (70 kWh, DC 180 kW) ve Long range Dual motor (dört çeker, DC 205 kW) ayrı sürüm sayfaları (`surumGrubu: 'polestar-2'`), Polestar UK aynı tablo.

- [x] 84. (26 Aralık: yapıldı — Standard Range ve Performance / Performance Ultra tek sayfa.) XPENG L03 diğer sürümleri (Standard Range: arkadan itiş, net 57,6 kWh, DC 193 kW; Performance / Performance Ultra: dört çeker, net 70,4 kWh, DC 236 kW) — aynı Almanya belgesinden `surumGrubu: 'xpeng-l03'` ile ayrı sürüm sayfaları.
- [ ] 85. (27 Aralık: hâlâ belge yok.) XPENG G9L: XPENG Almanya'da teknik veri belgesi yayımlanınca ekle (şu an yalnızca sayfa, "interner Tests" notlu değerler).
- [x] 86. (26 Aralık: adaptör seti 22 kW ve ayaklı stand MB kablo askılı eklendi.) Mağaza: go-e adaptör seti (Gemini flex 22 kW) ve pedestal / Type 2 kablo askısı — shop.go-e.com ürün sayfalarından (değer + fotoğraf).

- [x] 87. (26 Aralık, 2. çalışma: yapıldı — yeni ürün `fronius-wattpilot-flex-pro`; veri sayfası EN V06 Aralık 2026, fotoğraf yardım merkezi "Productimage Fronius Wattpilot Flex Pro" (1540×866, kareye tamamlandı).) Fronius Wattpilot Flex Pro 11 / 22 C6E (MID / Eichrecht sayaçlı) yeni ürün olarak: aynı veri sayfasının 3. sayfası (`SE_DS_Fronius_Wattpilot_Flex_EN.pdf`), fotoğraf yardım merkezindeki "Productimage" görselinden.
- [x] 88. (26 Aralık, 2. çalışma: yapıldı — Han: 85,4 kWh, CCS2, AC 7 kW tek faz, DC 120 kW (HAN-0224); Tang: AC 11 kW, CCS2 eklendi (TANG-0524); Dolphin Surf doğrulandı, CCS2 eklendi (0625). Belgelerin metni yazı tipi kodlaması yüzünden rakamsız çıkıyor → `pdftoppm` sayfa görüntüsüyle okundu. Han / Tang belgeleri 2024 tarihli; model sayfalarında daha yeni belge yok.) BYD Europe diğer tam elektrikli modeller: model sayfalarındaki "BPS" teknik belgeleri (`/material/byd-site/eu/pdfs/<model>/...BPS...pdf`) ile mevcut BYD sayfalarının (Dolphin Surf, Tang, Han) değerlerini tarihli belgeyle doğrula; Han / Tang'da eksik batarya ve AC değerleri belgede varsa doldur.
- [ ] 89. Wallbox Pulsar Plus / Plus Socket: SORULAR 76 yanıtına göre katalogdan çıkar ya da Pulsar Max (Wallbox UK sayfası, soketli) ile değiştir.
- [x] 90. (27 Aralık: global.geely.com 404, Geely AU / NZ siteleri yerleşik tarayıcıda açılamadı.) Geely EX2 AC şarj gücü: Geely'nin başka bir resmi ülke sitesinde (global.geely.com, Geely Avustralya / BAE) teknik tabloda araç üstü şarj cihazı gücü açıkça yazıyorsa `acKw` doldur (ev şarj süresi ve ünite önerisi o zaman görünür). Geely EX5 için de aynı belge türü ("UK Specification Guide" PDF) varsa tarihli kaynak olarak ekle.
- [x] 91. Ana sayfa / araç listesi: AC gücü kaynakta olmayan araçlarda (ör. Geely EX2, XPENG L03 soket) kartta "AC gücü kaynakta yok" küçük notu gösterilsin mi — SORULAR 77 yanıtına göre.

- [x] 95. (28 Aralık, canlı oturum — site sahibinin isteği) Menü simgeli: 1024 px'ten itibaren üst çubukta (1024–1279 px kısa adlarla), telefonda ekranın altında 5 simgeli sabit çubuk; ☰ yalnızca TR'deki Haberler / Rehber için. Dil seçimi dünya simgeli açılır menü. İspanyolca (/es) ve Almanca (/de) eklendi: arayüz metinleri `src/i18n/mesajlar-es.ts` / `mesajlar-de.ts`; araç / ürün notları ve hukuki taslaklar ES / DE'de İngilizce. Sırada: ES / DE metinlerinin ana dili olan biri tarafından gözden geçirilmesi; istenirse veri notlarının ES / DE çevirisi.

- [x] 96. (28 Aralık, canlı oturum — site sahibinin isteği) Açık tema: güneş / ay düğmesi, koyu varsayılan; açık temada açık gri zemin üzerinde beyaz kartlar, koyu metin, okunur yeşil tonlar, harita açık karolar; fotoğraf üstü bölümler koyu kalır. Teklif formu ES / DE için dil kısıtı migration'ı (20261228120000; canlıya uygulanmalı). 28 Aralık, 2: site sahibinin kararıyla seçim yoksa cihaz teması izleniyor; açık temada çerçeveler hafif yeşil ve kalın.

- [x] 97. (28 Aralık, canlı oturum — site sahibinin isteği, dolubatarya.com karşılaştırması) Site içi arama (her sayfada, Ctrl + K) ve filtreler: Araçlar'da hızlı seçim + batarya / DC / çekiş / AC filtreleri, batarya / AC sıralaması; Ürünler'de arama, marka, güç, faz, bağlantı. Fiyat / menzil / kasa tipi verisi kaynaklı olarak tutulmadığından bu filtreler eklenmedi. Sırada (öneri): araç karşılaştırma (2–3 aracı yan yana), menzil / kasa tipi alanları (üretici kaynağından) eklenirse filtreleri.

- [x] 99. (28 Aralık, canlı oturum — site sahibinin isteği) Karşılaştırma: araç ve ürün kartlarında / ayrıntı sayfalarında "Karşılaştır", alt çubuk, /araclar/karsilastir ve /urunler/karsilastir; menzil / kasa tipi alanları ve filtreleri.

- [x] 100. (28 Aralık, canlı oturum — site sahibinin isteği) Tema düğmesi "güneş tutulması": ay güneşin üstüne sürüklenince koyu, çekilince açık tema; tıklama ve ←/→ her zaman çalışır (`TemaDugmesi.tsx`). Dil seçicide dönen küçük dünya küresi (`public/dunya.svg`, Natural Earth kamu malı, `scripts/dunya-haritasi.mjs`; ~4 KB, yalnızca CSS; fareyle üzerine gelince ve liste açıkken döner). Bayrak kullanılmaz (site sahibinin kararı).

Site sahibinin kararı (28 Aralık 2026): tasarım kaynaklarından (Apple HIG, IBM Carbon, Google Material 3, Scrolltide) alınacaklar aşağıdaki sırayla yapılır. Scrolltide ücretli ve lisansı belirsiz: kod / prompt kopyalanmaz, yalnızca fikir alınır; three.js / shader gibi ağır efekt eklenmez (site akışı etkilenmemeli; 3D çalışması PR #5 bekliyor).
- [x] 101. (29 Aralık: yapıldı — `src/index.css` sonunda `(pointer: coarse)` kuralı: `a[href]`, `button`, `summary`, `[role=button]` için görünmez `::after` ile en az 44 × 44 px (satır içi `p a` / `td a` hariç; absolute / fixed / sticky öğelerin konumuna dokunulmaz), select / metin kutuları en az 44 px yükseklik. Açık temada yeşil metin tonları 20 118 56 / 21 122 58 (önceden 21 128 61 / 22 145 70; 3,79 → 5+). Ölçüm `scripts/kontrol/dokunma-kontrast.mjs` (8 sayfa, 390 px, isMobile): önce koyu temada 50–85 küçük alan / sayfa, sonra toplam 5 (karşılaştırmadaki onay kutusu etiketiyle tıklanıyor, 4 satır içi kaynak bağlantısı); kontrast sorunu koyu 0, açık 7 → 0. Kalan: tema düğmesi `overflow-hidden` olduğu için 60 × 32 px dokunma alanında; /urunler telefonda arama kutusu çok dar (≈50 px) — ayrı adım 105.) Dokunma alanları ve kontrast (Apple HIG): telefonda tıklanabilir öğeler en az 44 × 44 px dokunma alanı (görünüşü değiştirmeden, ör. üst çubuk düğmeleri, tema düğmesindeki ay, dil seçici, alt çubuk, filtre çipleri, karşılaştır düğmeleri); açık ve koyu temada metin kontrastı ölçülür (WCAG AA: normal metin 4,5:1, büyük metin 3:1), düşük kalan gri / yeşil tonlar `tailwind.config.js` eşlemesinde düzeltilir. Playwright ile 390 px'te ölçüm betiği; sonuç ILERLEME'ye.
- [x] 102. (29 Aralık, 2. çalışma: karşılaştırma tablosu — geniş ekranda kutu içinde dikey kaydırma + sabit başlık satırı, ilk sütun sabit, sayısal satırlar sağa hizalı / `tabular-nums`, birim `SayiBirim` ile sönük, yatay kaydırma gölgesi + telefonda ipucu; ürün sayfası "uygun araçlar" tablosunda sağa hizalı sayılar. Araç sayfası şarj süresi tablosu ve /araclar/sarj-tablosu dokunuldukça aynı düzene alınabilir.) Tablolar (IBM Carbon veri tablosu düzeni): araç / ürün karşılaştırma sayfaları ve ürün / araç teknik tabloları — kaydırınca sabit kalan başlık (ve karşılaştırmada ilk sütun), sağa hizalı sayılar, birim ayrı ve sönük, satır aralığı tutarlı, mobilde yatay kaydırma göstergesi. Boşluklar 2-4-8-12-16-24-32-48 ölçüsüne bağlanır (yeni bileşenlerde; eskiler dokunuldukça).
- [ ] 103. Tablet düzeni (Google Material 3 pencere sınıfları: <600 / 600–839 / ≥840 px): 600–1023 px arasında alt çubuk yerine sol kenarda simgeli menü şeridi (navigation rail) değerlendirilir; Araçlar ve Ürünler'de geniş ekranda liste + ayrıntı düzeni (soldaki listede seçilen aracın / ürünün özeti sağda) denenir. 768 ve 1024 px ekran görüntüleriyle SORULAR'a "hangisi" sorusu.
- [x] 105. (30 Aralık: yapıldı — arama kutusu `w-full sm:w-auto sm:flex-1`, 390 px'te 324 px; tema düğmesinde `overflow-hidden` iç katmana alındı, `::after` 58 × 44 px.) Telefonda /urunler filtre panelindeki arama kutusu ≈50 px genişliğe sıkışıyor (marka seçicisiyle aynı satırda): kutu kendi satırına alınmalı. Tema düğmesinin dokunma alanı (60 × 32) `overflow-hidden` yüzünden büyümüyor; görünüşü koruyan bir sarmalayıcıyla 44 px'e çıkarılabilir.
- [ ] 104. Kaydırınca beliren hafif efektler (Scrolltide'dan yalnızca fikir): bölümlerin yumuşak belirmesi, kartlarda fare üzerinde hafif derinlik; yalnızca CSS / IntersectionObserver, ek kütüphane yok, hazır HTML'de içerik görünür kalır (JS yoksa gizli içerik olmaz), hareketi azaltma ayarında kapalı.

## Bilgisayara aktarılacak
