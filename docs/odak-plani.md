# Odak planı — araç modelleri, şarj üniteleri, güneş enerjisi (GES)

**Site sahibinin kararı (10 Aralık 2026):** "Araç geliştirmeyi (3D) durdur, siteyi geliştir, site yapısını düzenle,
yeni araç modelleri ekle, araçlara uygun şarj ünitelerini araştır. Ağırlığımız: araç modelleri, şarj üniteleri, solar yapılar."

Aynı gün verilen yanıtlar:
- Menü: yalnızca sıra değişsin → Araçlar · Ürünler · Güneş Enerjisi · Kurulum · Şarj Haritası (+ TR'de Haberler · Rehber).
- 3D araç (PR #5, `arac-3d` dalı): **tamamen beklesin**, dokunulmaz. Araç sayfaları `gelistirme`'de 3D'siz yeniden kuruldu.
- Araca uygun ünite: araç sayfasında öneri (aracın AC gücüne göre) + ürün sayfasında "uygun araçlar".
- Solar: GES + şarj tanıtım sayfası, mağazada solar ürünler, güneşle şarj uyumlu ünitelerin işaretlenmesi.

## Kurallar (CLAUDE.md'de de)
- Araç değerleri yalnızca üreticinin **resmi Türkiye** kaynağından (kaynak + belge tarihi + erişim tarihi). Kaynakta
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

## Kullanıcının doğrulaması gerekenler (yayından önce)
1. **BYD Sealion 7 (160 kW)**: tarihli teknik tablo (1 Aralık 2026) DC 180 kW, model sayfası 150 kW → sayfada 180 kW + not.
2. **Mercedes CLA 200+**: model sayfası AC 11 kW, basın bülteni "üç fazlı (22 kW)" süresi → sayfada 11 kW + not.
3. **MINI Countryman E / BMW iX1 / Citroën ë-C3**: AC iki değer (11 / 22, 7,4 / 11); hangisi standart, kaynakta yok.
4. **Kia EV3, Škoda Elroq / Enyaq**: AC 11 kW yalnızca şarj süresi satırının başlığından.
5. **Tesla "Charge on Solar"**: Powerwall şartı; Türkiye'de kullanılabilirliği yazmıyor.
6. Değerler araştırmada sayfa özetleyiciyle okundu (kritik olanlar ikinci kez kelime kelime kontrol edildi; Sealion 7 ve
   iX1 ayrıca doğrudan doğrulandı). Yayından önce kaynak bağlantılarına bir kez göz atılmalı.

## Kaynağı bulunamayanlar (resmi Türkiye kaynağı yok ya da açılamadı)
MG4 / MG ZS EV (broşürler tarihsiz, modeller MG Türkiye listesinde yok), MG S5, Smart #1 / #3, Zeekr, Leapmotor, Omoda E5 /
Jaecoo EV, Xpeng G6, Fiat 600e (teknik sayfa açılamadı), Dacia Spring (tablo JS ile yükleniyor), Cupra Born (katalog 2024,
model sayfası 404), Cupra Tavascan (şarj gücü yok), Peugeot E-3008 (şarj gücü yok), Mercedes EQA, VW, Audi, Toyota, Honda.

## Sıradaki adımlar (zamanlanmış görev bu listeden sırayla 2–3 adım yapar)
- [ ] 1. `/araclar` listesinde filtre: AC gücüne göre (7,4 / 11 / 22 kW) ve "yalnızca kaynaklı modeller"; kartta DC'ye göre sıralama.
- [ ] 2. Araç sayfasında yaklaşık ev şarj süresi (kaynaklı batarya kWh ÷ AC kW; varsayımlar açık yazılı) — her ünite gücü için.
- [ ] 3. Ana sayfa: "Araçlar" ve "Güneş enerjisi + şarj" bölümleri (mevcut ürün odaklı hero korunur).
- [ ] 4. Kaynağı bulunamayan modelleri yeniden dene (Fiat 600e teknik sayfa, Dacia Spring, Cupra Tavascan, Peugeot E-3008, VW ID.4/ID.7); yeni Türkiye lansmanlarını tara.
- [ ] 5. Fronius Wattpilot (AB veri sayfası) ve SolarEdge Home EV Charger (3 faz AB) — resmi veri sayfası açılırsa mağazaya.
- [ ] 6. Güneş sayfasına kurulum ekibinin GES referans fotoğrafları (kurulum sayfasındakiyle aynı izin durumunda; yazılı izin gelince).
- [ ] 7. Araç ↔ ünite karşılaştırma tablosu (deneme sayfasız; `/araclar` altında).

## Bilgisayara aktarılacak (10 Aralık canlı oturum — bilgisayar bağlı değildi)
**ILERLEME.md (en üste):** "2026-12-10 (canlı oturum) — Odak değişti: araç modelleri, şarj üniteleri, güneş enerjisi.
3D durduruldu (PR #5 bekliyor). `gelistirme`'ye `aaf9b28`: menü sırası, 15 yeni araç (toplam 31), araç sayfaları + uygun
ünite önerisi, /gunes-enerjisi, mağazada inverter + güneşle şarj. Önizleme: https://carge-way-git-gelistirme-fatihgndz03-6279s-projects.vercel.app/araclar
ve …/gunes-enerjisi. Ayrıntı: docs/odak-plani.md."
**SORULAR.md:** 42. "Doğrulanması gerekenler" listesi (yukarıdaki 1–6). 43. Mağazaya hangi güneş paneli / inverter
markalarını koyalım (anlaşmalı firmanın kullandığı markalar)? 44. Güneş sayfasında kurulum ekibinin GES fotoğrafları
gösterilsin mi (yazılı izin gelince)?
