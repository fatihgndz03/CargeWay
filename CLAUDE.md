# CargeWay — geliştirme kuralları

## Diller (TR / EN / AZ / ES / DE)
- Site beş dilde (site sahibinin kararı, 28 Aralık 2026: İspanyolca ve Almanca eklendi): Türkçe (önek yok), İngilizce `/en`, Azerbaycanca `/az`, İspanyolca `/es`, Almanca `/de`. Slug'lar tüm dillerde aynı. Dil seçimi üst çubuktaki dünya simgeli açılır menüden (`src/components/DilSecici.tsx`).
- Arayüzdeki her yeni metin **beş dilde** eklenir: `src/i18n/messages.ts` (`tr` kaynak; `en`, `az` aynı yapı) + `src/i18n/mesajlar-es.ts` ve `src/i18n/mesajlar-de.ts`. Bileşende `const t = useT()` ile kullanılır; sabit Türkçe metin yazılmaz. ES / DE metinleri yayından önce ana dili İspanyolca / Almanca olan biri gözden geçirmeli.
- Veri dosyalarındaki çeviriler (`Ceviri`: araç / ürün / güneş notları) yalnızca TR / EN / AZ yazılır; ES / DE'de İngilizcesi gösterilir (`veriMetni(c, dil)`, `c[dil]` yazılmaz). Hukuki taslaklar (KVKK, iletişim) ES / DE'de İngilizce sürümüyle gösterilir; hukukçu kontrolünden önce yeni dilde hukuki metin yazılmaz.
- Menü (28 Aralık 2026): öğeler simgeli; 1024 px'ten itibaren üst çubukta (1024–1279 px kısa adlarla), telefonda ekranın altındaki sabit çubukta (`Header.tsx`, yükseklik `--alt-cubuk`); ☰ yalnızca TR'deki Haberler / Rehber için.
- İç bağlantılar için `react-router-dom` yerine `src/components/DilLink` (`Link`, `Navigate`) ve `src/lib/useDilNavigate` kullanılır; aksi halde EN/AZ ziyaretçisi Türkçe sayfaya düşer.
- Türkiye'ye özel içerik (haberler, rehberler, iş ortağı, harita/istasyon verisi) yalnızca Türkçe; EN/AZ/ES/DE'de `YalnizTurkceNotu` gösterilir ve menüde listelenmez.
- Mağaza (`/urunler`, `/urunler/:slug`) ve kurulum sayfası tüm dillerde ve menüde önde (site sahibinin kararı, 9 Aralık 2026: site ürün satışına odaklı). Ürünlerin altındaki seçim kriterleri (`src/data/urunler.ts`) yalnızca Türkçe.
- Site sahibinin kararı (10 Aralık 2026): ağırlık **araç modelleri, şarj üniteleri ve güneş enerjisi (GES)**. Menü sırası: Araçlar · Ürünler · Güneş Enerjisi · Kurulum · Şarj Haritası (+ TR'de Haberler · Rehber). Araç sayfaları (`/araclar/:slug`), güneş sayfası (`/gunes-enerjisi`) tüm dillerde. 3D araç çalışması (PR #5) bekletiliyor; dokunulmaz.

## Arama ve filtreler
- Site içi arama (site sahibinin isteği, 28 Aralık 2026): üst çubuktaki büyüteç, Ctrl / ⌘ + K ya da "/" ile açılır (`src/components/arama/AramaPenceresi.tsx`, yalnızca açılınca yüklenir). Dizin `src/lib/aramaDizini.ts`: araçlar (`ARAC_DETAYLARI`), markalar, mağaza ürünleri, ana sayfalar ve (TR'de) rehberler; yeni araç / ürün kendiliğinden aranır.
- Araçlar sayfası filtreleri adreste: `marka`, `ac`, `bat` (k50 / o50 / b80), `dc` (d100 / d150 / d250), `cekis`, `kaynakli`, `foto`, `sira` (marka / dc / batarya / ac). Ürünler: `kat`, `marka`, `guc`, `faz`, `bag`, `q`. Filtreler yalnızca üretici kaynağındaki değerlerle çalışır; fiyat / menzil / kasa tipi kaynakta tutulmadığı için bu filtreler yok (uydurma değer eklenmez).

- Karşılaştırma (site sahibinin isteği, 28 Aralık 2026): araç ve ürün kartlarında / ayrıntı sayfalarında "Karşılaştır" (en fazla 3; `src/lib/karsilastirma.ts`, localStorage), seçim varken alt çubuk, sayfalar `/araclar/karsilastir?s=…` ve `/urunler/karsilastir?s=…` (noindex, sitemap'te yok). Ürün satırları ürün sayfasındaki teknik tabloyla aynı (`teknikSatirlar`); en iyi sayısal değer yeşil; farklı menzil standartları (WLTP / CLTC / EPA) vurgulanmaz.
- Menzil (`menzilKm` + `menzilOlcumu`) ve kasa tipi (`kasa`) alanları (28 Aralık 2026): yalnızca üreticinin resmi kaynağından, kaynağın `alanlar` listesine `menzilKm` / `kasa` eklenerek; standart yazmıyorsa menzil boş; kasa tipi yalnızca kaynak açıkça söylüyorsa. Filtreler veri oldukça kendiliğinden görünür.

## Tema (açık / koyu)
- Site sahibinin isteği (28 Aralık 2026): ziyaretçi seçim yapmadıysa cihazın teması izlenir (cihaz açıksa site açık, değilse koyu — marka kimliği: siyah zemin, yeşil #22c55e); üst çubuktaki güneş / ay düğmesiyle yapılan seçim `localStorage` `cw-tema`'da saklanır ve cihaz temasının önüne geçer (`src/components/TemaDugmesi.tsx`, `src/lib/tema.ts`; `index.html`'deki küçük betik boyamadan önce uygular).
- Açık temada kart / kutu çerçeveleri yeşil ve 2 px, üst / alt çubuk çizgisi 2 px yeşil; fare üzerindeki tıklanabilir kart (iki temada da) tam yeşil çerçeve + hafif hale / dış halka; beyaz fotoğraf zemininin yanında da görünür (`src/index.css`; site sahibinin isteği).
- Renkler `tailwind.config.js` → CSS değişkeni (`src/index.css`): `bg-black`, `bg-gray-700…950`, `text-white`, `text-gray-*`, `text-green-*`, `border-gray-*` vb. temaya göre değişir; `bg-white` (ürün fotoğrafı zemini), `text-black` ve yeşil zeminler sabit. Yeni renk sınıfı (ör. `text-green-200`, `bg-green-900`) ya da sabit `#hex` kullanılacaksa önce bu eşlemeye eklenir; yoksa açık temada okunmaz.
- Fotoğraf üstündeki bölümler (giriş görselleri, marka kapağı, galeri, bakım sayfası) `tema-koyu` sınıfıyla iki temada da koyu kalır.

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
- Marka sayfaları `/araclar/marka/<slug>` (tüm dillerde) `MARKALAR` listesinden kendiliğinden oluşur; marka bağlantıları oraya gider.

## Ana sayfa
- Site sahibinin kararı (22 Aralık 2026): kısa ve ilgi çekici. Sıra: araç seçip evde şarj süresini görme · harita · araçlar · ürünler · güneş · kurulum teklifi (+ TR'de haberler). Parçalar `src/components/anasayfa/`.
- Girişteki süre `src/lib/uyum.ts` hesabıdır; batarya ya da AC gücü kaynakta olmayan araç listeye girmez. Haritadaki noktalar ülke şeklidir, istasyon gibi sunulmaz.
- Başlık yazı tipi `font-baslik` (Archivo, yalnızca TR/EN/AZ harfleri içerir; yeni harf gerekirse dosya yeniden üretilir).

## Teklif formu
- `kurulum_talepleri` kayıtları `ulke` (TR/AZ) ve `dil` (tr/en/az/es/de; es/de için migration 20261228120000 gerekir, uygulanana kadar form `en` yazar) taşır; Azerbaycan talep potansiyeli bu alanlarla ölçülür.
- Yeni sütun = yeni migration dosyası (uygulanmış migration'lar düzenlenmez).

## Genel
- Canlı site bakım modunda (`src/lib/config.ts` → `CANLI_BAKIM_MODU`); kapatma kararı site sahibinindir.
- Hazır HTML (`scripts/on-uretim.mjs`, 22 Aralık 2026): derleme her sitemap sayfasını HTML'e yazar. Bileşen gövdesinde `window` / `document` / rastgele değer kullanılmaz (yalnızca `useEffect` içinde), yoksa derleme durur. Başlık ve yapılandırılmış veri `useSeo` / `useJsonLd` ile verilir. Bakım modunda canlı derlemeye içerik yazılmaz; bu koruma kaldırılmaz.
- Her değişiklikten sonra `npm run typecheck`, `npm run lint`, `npm run build`; uydurma veri/istatistik yok.
