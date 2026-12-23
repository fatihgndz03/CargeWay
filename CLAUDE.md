# CargeWay — geliştirme kuralları

## Diller (TR / EN / AZ)
- Site üç dilde: Türkçe (önek yok), İngilizce `/en`, Azerbaycanca `/az`. Slug'lar tüm dillerde aynı.
- Arayüzdeki her yeni metin `src/i18n/messages.ts` içine **üç dilde** eklenir (`tr` kaynak; `en`, `az` aynı yapı). Bileşende `const t = useT()` ile kullanılır; sabit Türkçe metin yazılmaz.
- İç bağlantılar için `react-router-dom` yerine `src/components/DilLink` (`Link`, `Navigate`) ve `src/lib/useDilNavigate` kullanılır; aksi halde EN/AZ ziyaretçisi Türkçe sayfaya düşer.
- Türkiye'ye özel içerik (haberler, rehberler, iş ortağı, harita/istasyon verisi) yalnızca Türkçe; EN/AZ'de `YalnizTurkceNotu` gösterilir ve menüde listelenmez.
- Mağaza (`/urunler`, `/urunler/:slug`) ve kurulum sayfası üç dilde ve menüde önde (site sahibinin kararı, 9 Aralık 2026: site ürün satışına odaklı). Ürünlerin altındaki seçim kriterleri (`src/data/urunler.ts`) yalnızca Türkçe.
- Site sahibinin kararı (10 Aralık 2026): ağırlık **araç modelleri, şarj üniteleri ve güneş enerjisi (GES)**. Menü sırası: Araçlar · Ürünler · Güneş Enerjisi · Kurulum · Şarj Haritası (+ TR'de Haberler · Rehber). Araç sayfaları (`/araclar/:slug`), güneş sayfası (`/gunes-enerjisi`) üç dilde. 3D araç çalışması (PR #5) bekletiliyor; dokunulmaz.

## Mağaza
- Ürünler `src/data/magaza.ts`: teknik değerler yalnızca üreticinin kendi sayfası / veri sayfasından (kaynak + erişim tarihi); kaynakta olmayan alan boş. Site sahibinin kararı (23 Aralık 2026): ürün fotoğrafları ve değerleri üreticinin resmi sitesinden — önce Türkiye, yoksa başka ülkedeki resmi sitesi (kaynak adında ülke; bayi / haber siteleri olmaz); kaynak `src/data/fotograflar.ts` → `FOTO_KAYNAKLARI`. Fotoğrafı olmayan üründe kodla çizilen markasız çizim kalır.
- Kategoriler: şarj ünitesi, taşınabilir şarj cihazı, kablo, adaptör, stand ve kablo askısı (`aksesuar`), hibrit inverter. Araca uygun ünite önerisi yalnızca `wallbox` kategorisini kullanır.
- Fiyat yalnızca site sahibinin verdiği tarihli listeden. `MAGAZA_SATIS_ACIK` (sepet / ödeme) ödeme altyapısı ve mesafeli satış belgeleri hazır olmadan açılmaz.
- AZ metinleri Azerbaycan Türkçesi (Latin: ə, ğ, ı, ö, ü, ç, ş, x, q) ile yazılır; yayından önce ana dili AZ olan biri gözden geçirmeli.

## Araçlar ve uyum
- Site sahibinin kararı (22 Aralık 2026): araç sayfası **global**; Türkiye'de satılmayan modeller de eklenir, Çinli markalara ağırlık verilir. Fotoğraflar üreticilerin her ülkedeki resmi sitelerinden alınabilir (haber, bayi, fotoğrafçı siteleri kaynak olmaz).
- Araç verisi `src/data/aracDetaylari.ts`: yalnızca üreticinin resmi kaynağı — önce Türkiye, yoksa Avrupa / global / Çin sitesi; hangi ülkenin sayfası olduğu kaynak adında yazılır (kaynak + erişim tarihi); kaynakta olmayan alan boş, çıkarım yazılmaz (ör. motor sayısı ayrıca yazmıyorsa boş).
- Araca uygun ünite önerisi `src/lib/uyum.ts`: aracın kaynaklı en yüksek AC gücü ↔ ünitenin kaynaklı güç seçenekleri; 7,4 kW üstü üç faz gerektirir.
- Güneşle şarj işareti (`gunes`) yalnızca üreticinin kaynağında açıkça yazıyorsa; gereken ek donanım notta.
- Marka sayfaları `/araclar/marka/<slug>` (üç dilde) `MARKALAR` listesinden kendiliğinden oluşur; marka bağlantıları oraya gider.

## Ana sayfa
- Site sahibinin kararı (22 Aralık 2026): kısa ve ilgi çekici. Sıra: araç seçip evde şarj süresini görme · harita · araçlar · ürünler · güneş · kurulum teklifi (+ TR'de haberler). Parçalar `src/components/anasayfa/`.
- Girişteki süre `src/lib/uyum.ts` hesabıdır; batarya ya da AC gücü kaynakta olmayan araç listeye girmez. Haritadaki noktalar ülke şeklidir, istasyon gibi sunulmaz.
- Başlık yazı tipi `font-baslik` (Archivo, yalnızca TR/EN/AZ harfleri içerir; yeni harf gerekirse dosya yeniden üretilir).

## Teklif formu
- `kurulum_talepleri` kayıtları `ulke` (TR/AZ) ve `dil` (tr/en/az) taşır; Azerbaycan talep potansiyeli bu alanlarla ölçülür.
- Yeni sütun = yeni migration dosyası (uygulanmış migration'lar düzenlenmez).

## Genel
- Canlı site bakım modunda (`src/lib/config.ts` → `CANLI_BAKIM_MODU`); kapatma kararı site sahibinindir.
- Hazır HTML (`scripts/on-uretim.mjs`, 22 Aralık 2026): derleme her sitemap sayfasını HTML'e yazar. Bileşen gövdesinde `window` / `document` / rastgele değer kullanılmaz (yalnızca `useEffect` içinde), yoksa derleme durur. Başlık ve yapılandırılmış veri `useSeo` / `useJsonLd` ile verilir. Bakım modunda canlı derlemeye içerik yazılmaz; bu koruma kaldırılmaz.
- Her değişiklikten sonra `npm run typecheck`, `npm run lint`, `npm run build`; uydurma veri/istatistik yok.
