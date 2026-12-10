# Etkileşimli 3D araç incelemesi — yol haritası

Kullanıcı kararı (24 Kasım 2026): araç incelemeleri **temsili** bir 3D araçla zenginleşecek.
Fareyle/parmakla 360° çevrilir, kapıya tıklayınca içeri girilir, patlatılmış görünümde
batarya, motor ve şarj sistemi incelenir. Ayrıntı isteyen resmi YouTube videosunu izler.
**Tempo (kullanıcı kararı, 27 Kasım):** her çalışmada sıradaki 2–3 adım, her biri ayrı commit; eskiden 1 küçük adım yapılır, denenir, ekran görüntüsüyle kaydedilir.

## Değişmez kurallar
- Model **markasız ve stilize**; gerçek bir aracın tasarımı, logosu, farı/ızgarası taklit edilmez.
- Sahnede sürekli "Temsili görsel — araçtaki gerçek parçaları birebir göstermez" etiketi.
  Açıklama dili: "bu araçtaki sistem benzer prensiple çalışır". "X markası şunu kullanır" gibi kesin iç ayrıntı yalnızca kaynakla.
- Araca özel rakamlar (motor sayısı, çekiş, batarya kWh, AC/DC şarj kW, soket) yalnızca üretici kaynağı + tarih ile; yoksa alan boş kalır.
- Dış / hazır 3D dosyası ve telifli doku yok. Kullanıcı kararı (8 Aralık 2026): gövde, repodaki Blender betiğiyle (`arac-modeli/arac_modeli.py`) üretilen GLB'dir — model yine tamamen kodla tanımlı ve yeniden üretilebilir; diğer parçalar three.js'te kodla. three.js ve GLB yalnızca ilgili sayfada tembel yüklenir (ana paket büyümez).
- Siyah zemin, yeşil #22c55e. Metinler `messages.ts`'de TR/EN/AZ.
- Mobil (390 px) akıcı olmalı; WebGL yoksa statik yedek.

## Adımlar (sırayla, her biri ayrı commit)
- [x] 1. Altyapı: `three` bağımlılığı, `/deneme/arac-3d` (noindex, menüde yok, sitemap'te yok) tembel yüklenen sahne; OrbitControls, ışık, zemin gölgesi; dokunmatik; paket boyutu ölçümü.
- [x] 2. Stilize gövde (prosedürel: gövde, cam, tekerlekler, kapılar ayrı nesne) + 360° sürükle-çevir, yakınlaştırma sınırları, hafif otomatik dönüş.
- [x] 3. Kapı tıklama → kapı açılır, kamera içeri yumuşak geçiş; basit iç mekân (koltuklar, direksiyon, orta ekran, konsol); "Dışarı çık" düğmesi.
- [x] 4. Patlatılmış görünüm: gövde saydamlaşır/ayrılır; batarya paketi (modül/hücre), motor (stator/rotor), inverter, araç içi şarj cihazı (OBC), şarj soketi, redüktör, soğutma hattı.
- [x] 5. Parça bilgi kartları (tıkla/dokun), "Temsili görsel" etiketi, klavye ile gezinme.
- [x] 6. Animasyonlar: motor dönüşü; AC şarj akışı (wallbox → OBC → batarya) ve DC hızlı şarj (OBC devre dışı) karşılaştırması.
- [x] 7. Varyantlar: tek/çift motor, önden/arkadan/4x4 çekiş, soket konumu — parametreyle değişen sahne.
- [x] 8. Kaynaklı araç verisi: `src/data/aracDetaylari.ts` (ilk plan `araclar.ts` idi; ana paket büyümesin diye ayrı dosya) — isteğe bağlı alanlar (motorSayisi, cekis, bataryaKwh, acKw, dcKw, soket, kaynaklar[{ad,url,tarih}]); önce Türkiye'de yaygın 3–5 model.
- [x] 9. Araç detay sayfası `/araclar/:slug`: temel bilgiler + 3D + "bu araca uygun wallbox → Teklif al" + resmi YouTube videosu (tıklayınca yüklenir, youtube-nocookie; çerez metni güncellenir).
- [x] 10. Dayanıklılık: WebGL yok → statik SVG; `prefers-reduced-motion`; düşük güçlü cihazda kalite düşürme; Lighthouse ölçümü.
- [x] 12. Akışta otomatik kadraj: akış parçaları, şarj cihazı ve akış yollarının tamamı etiket / düğme / kart dışındaki alana sığar; dikey ekranda en büyük gösteren açı seçilir.
- [x] 13. Daha fazla model (soru 28'e yanıt gelene kadar): Türkiye'de satılan, üretici Türkiye kaynağı bulunabilen modeller; yalnızca kaynakta yazan alanlar.
- [x] 14. Seçimlerin bağlantıda saklanması (`?gorunum=parcalar&akis=ac&cekis=on&soket=onSag`): sayfa yenilenince / paylaşılınca aynı görünüm açılır.
- [x] 15. Araç sayfasından teklif formuna araç bilgisi: "Kurulum teklifi al" (sayfadaki ve 3D kartlarındaki) `?arac=<slug>` ile gider; form araç adını önceden doldurur, kaynaktaki AC sınırını ipucu olarak gösterir.
- [x] 16. Araç sayfasındaki 3D akış kartlarında o aracın kaynaklı değerleri (AC/DC kW, batarya; kaynak adıyla).
- [x] 17. İki yeni kaynaklı model: Kia EV6 ve Renault Scenic E-Tech (üretici Türkiye sayfası / broşürü); belge tarihi yalnızca ay olarak yazılıysa ay-yıl gösterimi.
- [x] 18. Kaynaklı araçların karşılaştırma tablosu (deneme sayfasında; batarya / AC / DC'ye göre sıralanır, kaynakta olmayan değer boş ve en sonda). Yayına bağlanınca `/araclar`'da da kullanılabilir.
- [x] 19. Şarj soketi Tip 2 + CCS2 düzeninde (3D) ve kartlarda pim grupları şeması: soket kartında genel, AC/DC akış kartlarında o şarjda kullanılan pimler renkli.
- [x] 20. Hyundai IONIQ 6 kaynaklı araç sayfası (Hyundai Türkiye broşürü + menzil/şarj sayfası; toplam 11 araç).
- [x] 21. Hyundai IONIQ 5 kaynaklı araç sayfası (Hyundai Türkiye broşürü, Haziran 2025; toplam 12 araç).
- [x] 22. Araç sayfasında yaklaşık ev (AC) şarj süresi hesabı: kaynaklı batarya kWh ve AC kW ile, başlangıç/hedef yüzdesi seçilebilir; varsayımlar açıkça yazılı.
- [x] 23. Şarj akışlarında batarya doluluk şeridi: tüm modüller aynı anda dolar (%10 → %80 döngü); DC daha hızlı ve sona doğru yavaşlar, AC düz.
- [x] 24. Geri kazanım (rejeneratif frenleme) akışı: motor → inverter → batarya, aynı kablolarda ters yön; tekerlekler döngü boyunca yavaşlar, batarya şeridi biraz yükselir; TR/EN/AZ kart.
- [x] 25. Soğutma sıvısı akışı: sürüşte, geri kazanımda ve DC hızlı şarjda camgöbeği, daha küçük/yavaş işaretler soğutma hattında dolaşır (AC şarjda karşılaştırma için yok); kartta lejant.
- [x] 26. Akış kartında adım adım anlatım: kartın maddeleri düğme; seçilen maddenin parçaları ve akış yolları sahnede öne çıkar, diğerleri soluklaşır; "Adım adım izle" ile maddeler sırayla ilerler; mobilde seçili madde sahnenin içinde de yazılı; `?adim=2` adreste.
- [x] 27. Patlatılmış görünümde parça etiketleri (Batarya, Motor, İnverter, OBC, Soket, Redüktör; akışta şarj cihazı): parçaya inen kısa çizgiyle, çakışmada kayarak ya da gizlenerek; dokununca parça seçilir; akışta / seçili adımda yalnızca ilgili parçalar.
- [x] 28. Sürüş / geri kazanımda tahrik ünitesine odaklı kadraj: tek motorda motorun bulunduğu uçtan 45° açı; kadraja bataryanın tamamı ve tahriksiz aks alınmaz; kenar payları etiketlere yer bırakır (telefonda üstte 3 satırlık uyarı).
- [x] 29. Etiket yerleşimi: üstte yer kalmazsa daha yukarıda sola/sağa kaymış, sonra parçanın altında (çizgi yukarı) adaylar; soket etiketi önceliği OBC'nin önüne alındı.
- [x] 30. Telefonda patlatılmış genel görünüm kadrajı: parçaların açık hâli + tekerlekler uyarı ile düğmeler arasındaki alana sığar; birkaç açı adayından boş alanı en çok dolduran seçilir (yatay ekranda değişiklik yok).
- [x] 31. Etiketlerin hepsi görünsün: sığmayan etiket çevredeki boş yere eğik çizgiyle bağlanır; yine sığmayan olursa düzen o etiket başa alınarak bir kez daha denenir (telefonda gizli kalan inverter etiketi).
- [x] 32. Peugeot E-2008 kaynaklı araç sayfası (Peugeot Türkiye teknik broşürü Ocak 2025 + model sayfası; toplam 13 araç).
- [x] 33. Önden çekişli sürüş / geri kazanımda radyatörün tahrik ünitesini örtmemesi: kamera açısı adayları örtmeyi cezalandıran puanla seçilir (masaüstünde yalnızca yatay açı, telefonda daha yukarıdan da).
- [x] 34. AC şarj akışında ev elektrik panosu ve wallbox besleme hattı: panodan wallbox'a giden hatta da AC akışı; "Elektrik panosu" etiketi; kartın 1. maddesi ve notu ayrı hat / sigorta / kaçak akım koruması ve yetkili elektrikçi (TR/EN/AZ).
- [x] 35. Kia EV9 kaynaklı araç sayfası (Kia Türkiye teknik özellikler sayfası; değerler yalnızca "Prestige RWD" sütununda; toplam 14 araç).
- [x] 36. Togg T10F kaynaklı araç sayfası (Togg T10F katalog, 21 Ekim 2026: brüt 89,6 kWh, OBC 11 kW, DC 180 kW; toplam 15 araç).
- [x] 37. Togg T10X katalogu (15 Haziran 2026): T10X V2 RWD sayfası çekiş, brüt batarya, AC ile tamamlandı; yeni T10X V2 4More sayfası (dört tekerden çekiş; toplam 16 araç).
- [x] 38. Blender modeli (kullanıcı kararı 8 Aralık: "oyuncak gibi duruyor"): `arac-modeli/arac_modeli.py` alt bölümlemeli kafesle markasız gövde, ayrı kapılar (camıyla, kalınlıklı), yeni lastik / jant / fren diski; meshopt ile sıkıştırılmış GLB (~0,5 MB, gzip ~0,26 MB); sitede stüdyo ortam haritası (softbox yansımaları); yüklenemezse eski kodla üretilen araç.
- [x] 39. Blender modeli: yan aynalar (ön kapılara bağlı, gövde renginde kabuk + ayna camı + koyu ayak) ve dört kapıda gömme kapı kolu; kapıyla birlikte açılırlar.
- [x] 40. Blender modeli: kapı derz boşluğu (çizgi değil gerçek aralık) ve ön yüz ayrıntısı (ince, köşelere sarılan ışık şeridi; alt hava girişi paneli; burunda bel / omuz kırışıkları yumuşatıldı).
- [x] 41. Renk seçenekleri: beş nötr gövde rengi (titanyum gri, beyaz, siyah, lacivert, koyu yeşil — marka imza rengi değil); sahnenin altında düğmeler (dış / iç görünümde), seçim `?renk=` ile adreste; TR/EN/AZ; yalnızca Blender modelinde.
- [x] 42. İç mekânın Blender gövdesine uyumu: ön cama ve yan duvara ışınla oturan gösterge paneli (trim bandı, yeşil ortam ışığı, orta tünel), kapı döşemeleri (kol dayama, cam kenarı pedi, yeşil ışık çizgisi; önde hoparlör ve çekme kolu), zemin kabine kırpıldı.
- [x] 43. Kaputtaki dalga: silüet eğrileri her kontrol noktasında eğimi sıfırlayan smoothstep yerine monoton kübik (PCHIP) ara değerle; burun ucundaki kutupta kademeli Laplace yumuşatma.
- [x] 44. Arka yüz: kalın stop bandı yerine köşelere sarılan ince stop şeridi, gövde renginde arka tampon ve parlak siyah difüzör paneli (adım 40'ın arka karşılığı).
- [x] 45. Jant: göbekten yüz halkasına uzanan 5 geniş, ortası oluklu kol (bombeli kesit, pahlı), parlak dudak, koyu mat namlu, 5 bijon + düz göbek kapağı (logo yok), havalandırmalı disk + şapka, dönmeyen grafit fren kaliperi (`kaliper-*` düğümü); dört tekerlek tek ağı paylaşır (sağ taraf ayna ölçekli düğüm).
- [x] 46. Koltuklar Blender'da: yanaklı (bolster) oturak ve sırt, bir ton açık orta panel ve panel sınırında kırışık dikiş hattı, bel desteği, omuzda daralan sırt, krom çubuklu baş destekleri, koyu kaide; üç kişilik arka sıra (iki dış oturuş yeri, orta yer); tek düğüm `ic-koltuk`.
- [x] 47. Direksiyon Blender'da: altı düzleşen simit (elips tutuş kesiti, yanlarda kalınlaşır), pahlı üç kol (çanak), logosuz göbek yastığı + ince trim halkası, kolon kapağı; tek düğüm `ic-direksiyon`.
- [x] 48. Orta konsol Blender'da: panelin altından kol dayamaya uzanan yumuşak gövde (yan trim bandı), boolean ile oyulmuş iki bardaklık (trim halka, kauçuk taban), sığ telefon yuvası + ön kenarında yeşil ışık çizgisi, dikişli iki tonlu kol dayama yastığı; panelin eski orta tüneli kaldırıldı; tek düğüm `ic-konsol`.
- [x] 49. Orta ekran ve sürücü göstergesi Blender'da: ince, köşeleri yuvarlak, kenarı pahlı ekran gövdesi, parlak siyah çerçeve, UV'li ekran yüzü (`ekran-yuz`, `gosterge-yuz`; sitede tuval dokusu, yazı / rakam yok), panele oturan koyu ayaklar; gösterge direksiyon simidinin üstünden görünecek yükseklikte; tek düğüm `ic-ekran`.
- [x] 50. Tavan döşemesi ve B direği: tavanın altına ışınla oturan, kenarları aşağı kıvrılan mat kumaş döşeme (`tavan`), sitedeki tavan ışığı hizasında küçük tavan lambası (`tavan-lamba`), B direklerinde aşağıda genişleyen iç kaplama + emniyet kemeri bağlantısı ve kayışı; tek düğüm `ic-tavan`.
- [ ] 51. Blender modelinde ince ayar (kullanıcı geri bildirimine göre; ör. C direği / arka raf, açık renk iç mekân seçeneği — soru 40).
- [ ] 11. (Kullanıcı çekim yaparsa) `veriler/arac-turlari/<slug>/` altındaki kendi 360 fotoğrafları + iç panorama ile gerçek 360° tur görüntüleyici.

## Deneme günlüğü
Her çalışma buraya tarih, ne denendiği, ne işe yaradığı/yaramadığı ve ekran görüntüsü adını yazar.

### 2026-11-24 — Adım 1: altyapı
**Yapılan:** `three@0.187.0` (tam sürüm sabit) + `@types/three`. Sahne `src/arac3d/sahne.ts`; sayfa `src/pages/Arac3dDeneme.tsx` → `/deneme/arac-3d` (ve `/en/…`, `/az/…`). Sayfa `React.lazy` ile, three.js ise sayfa açıldıktan sonra `import()` ile ayrı parçada yüklenir. `noindex` meta + Vercel `vercel.json` ve Netlify `public/_headers` ile `X-Robots-Tag: noindex`; menüde ve sitemap'te yok. Metinler `messages.ts` → `arac3d` (TR/EN/AZ).
- OrbitControls: sönümlü sürükle-çevir, kaydırma kapalı, yakınlaştırma 4–12, zeminin altına inilemez; dokunmatikte tek parmak çevirir, iki parmak yakınlaştırır (`touch-action: none`). Hafif otomatik dönüş; kullanıcı dokununca durur; `prefers-reduced-motion` açıksa hiç dönmez.
- Işık: yarım küre dolgu + beyaz anahtar ışık + arkadan yeşil kontur. ACES ton eşleme, piksel oranı en fazla 2.
- Ekran dışındayken / sekme gizliyken çizim durur (IntersectionObserver). ResizeObserver ile boyut; dikey ekranda görüş açısı 52°.
- WebGL yoksa three.js hiç indirilmez, kutu ikonlu açıklama gösterilir. Sayfadan çıkınca geometri/doku/renderer temizlenir.
- "Temsili görsel" etiketi sahnenin üstünde sürekli; "Görünümü sıfırla" düğmesi (mobilde yalnızca ikon).
- Sahnedeki nesne bilerek araca benzemeyen **yer tutucu** bloktur; adım 2'de stilize gövdeyle değişecek.

**Paket boyutu (vite build):** ana paket 271,44 → 274,53 kB (gzip 89,06 → 90,35 kB; fark yalnızca 3 dildeki yeni metinler). three.js ana pakete girmedi. Ayrı parçalar: `Arac3dDeneme` 3,9 kB (gzip 1,7), `sahne` 550 kB (gzip 137 kB) — yalnızca bu sayfada. Vite'ın "500 kB üzeri parça" uyarısı bu parça için çıkıyor; bilerek bırakıldı (ileride gerekirse adım 10'da ölçülür).
Playwright: ana sayfa açılınca `sahne`/`Arac3dDeneme` parçası istenmiyor (doğrulandı).

**Denenen yaklaşımlar:**
1. *Kütüphane:* düz three.js ↔ @react-three/fiber + drei. Fiber/drei ek ~100 kB+ ve React sürümüne bağımlılık getirir; sahne tek sayfada ve etkileşim sade → **düz three.js seçildi** (tek dosya, kolay temizlik).
2. *Zemin gölgesi:* (a) gölge haritası (PCFSoft, 1024²) ↔ (b) tuvalde çizilen yumuşak radyal doku. Koyu zeminde (a) neredeyse görünmüyor ve kenarı sert; swiftshader'da 60 kare (a) 2914 ms, (b) 2290 ms (~%20 hızlı). **(b) seçildi.** Ekran: `arac-3d-ekran/2026-11-24-adim1-deneme-golge-haritasi.webp`.
3. *Kadraj:* ilk denemede platform (r=3,4) kadrajı taşıyordu ve mobilde etiket ile sıfırla düğmesi üst üste biniyordu → platform r=3,0, kamera geri/yukarı, mobilde düğme yalnızca ikon.

**Kontroller:** typecheck, lint, build sorunsuz; sitemap 25 adres (deneme yok). Playwright (swiftshader) 1366 ve 390 px, TR/EN/AZ: tuval çiziliyor, sürükleyince dönüyor, `robots=noindex`, yatay taşma 0, konsol hatası yok (yalnızca swiftshader'ın ekran görüntüsü alırken verdiği "GPU stall due to ReadPixels" performans uyarısı — test ortamına özgü).
Ekran: `arac-3d-ekran/2026-11-24-adim1-masaustu.webp`, `arac-3d-ekran/2026-11-24-adim1-mobil.webp`.

**Sıradaki:** Adım 2 — stilize gövde (gövde, cam, tekerlekler, kapılar ayrı nesne), yer tutucunun yerine. → 2026-11-25'te yapıldı.

### 2026-11-25 — Adım 2: stilize gövde
**Yapılan:** Yer tutucu blok kaldırıldı; yeni `src/arac3d/govde.ts` markasız, genel bir kompakt crossover üretir (boy ≈4,5 m, dingil arası 2,75 m — hiçbir modelin ölçüsü değil). Parçalar ayrı nesne: `govde` (alt gövde), `kabin` (cam ev + tavan, aynı geometride iki malzeme grubu), `kapilar` (4 kapı; her biri ön kenardaki menteşe noktasında konumlanmış `Group` → adım 3'te `rotation.y` ile açılacak; içinde gövde yüzeyini izleyen sac, kapı camı, derz çizgileri ve gömme kol), `tekerlekler` (4 adet; `donder(aci)` ile dönen iç grup → adım 6). Izgara, far imzası, logo yok; ön/arka ışık genel ince şerit, marşpiyelde site yeşili (#22c55e) vurgu. 360° çevirme, yakınlaştırma sınırları ve hafif otomatik dönüş adım 1'den aynen geçerli.
- Yansımalar için three.js'in kodla ürettiği `RoomEnvironment` ortam haritası (PMREM) eklendi — dış dosya yok. Yeşil kontur ışığı 1,1 → 0,7 (tavanı fazla yeşile boyuyordu).
- Kapatınca tüm geometri/malzeme/ortam dokusu temizleniyor (çizgiler dahil).

**Denenen yaklaşımlar:**
1. *(a) Yan profil + `ExtrudeGeometry`, küçük pah (0,11):* hızlı ve temiz silüet, ama yan yüzler dümdüz levha, arkası kutu gibi; araç "cenaze arabası / station wagon" gibi okunuyordu. Kapı sacları düz levha olarak gövdeden ayrı parlıyordu. Ekran: `arac-3d-ekran/2026-11-25-adim2-deneme-a-ekstruzyon.webp`.
2. *(b) Aynı ekstrüzyon, büyük pah (0,2) + kapıyı pah eğrisine oturtma:* omuzlar biraz yuvarlandı ama yan yüz yine düz, üstten görünüşte burun/kuyruk köşeli; fark küçük. Bırakıldı.
3. *(c) Kesitlerden loft (seçilen):* boy boyunca 111 istasyonda yuvarlatılmış dikdörtgen kesit; kesit parametreleri x'e göre değişiyor (kaput eğimi, bel çizgisi, uçlarda yan ve üst görünüşte yumuşak kapanma). Yan yüzde üstte içe eğim (tumblehome), ortada hafif bombe. Cam ev de aynı yöntemle (ön cam–tavan–arka cam eğrisi + yukarı doğru daralma). Kapı sacı ve camları aynı yüzey fonksiyonuyla hesaplanan ızgaralar olduğu için gövdeye milimetrik oturuyor. **Çamurluk kavisleri** loft'u bozmamak için gövde malzemesinin gölgelendiricisinde (`onBeforeCompile`, yerel koordinatla `discard`) kesiliyor; içerisi koyu yarım silindir astar + iç disklerle kapatıldı. Ön/arka ışık şeritleri ve marşpiyel vurgusu da gölgelendiricide yüzeye çiziliyor (eğri yüzeye tam oturuyor, ek geometri yok). İlk denemede far şeridi beyaz boyada okunmuyordu → koyu bant içinde parlak çekirdek yapıldı.

**Paket boyutu:** ana paket değişmedi (274,7 kB, gzip 90,35 kB; ana sayfa `sahne` parçasını istemiyor — doğrulandı). `sahne` parçası 550 → 578 kB (gzip 137 → 145,6 kB; ortam haritası + spline). Üçgen sayısı ≈ 30 bin.

**Kontroller:** typecheck, lint, build sorunsuz; sitemap 25 adres (deneme yok); sayfa `robots=noindex`. Playwright (swiftshader) 1366 ve 390 px, TR/EN/AZ, farklı açılara sürükleyerek: konsol hatası yok, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-11-25-adim2-masaustu.webp`, `…-adim2-on.webp`, `…-adim2-arka-capraz.webp`, `…-adim2-mobil.webp`.

**Bilinen küçük kusurlar (sonraki adımlarda ele alınacak):** öne bakan alçak açıdan tekerlek tünellerinin içi koyu boşluk olarak görünüyor; cam ev ile kaput birleşiminde A direği dibinde ince açık renkli üçgen kalıyor.


### 2026-11-25 (2) — Adım 2b: görünüm iyileştirme (kullanıcı geri bildirimi)
Kullanıcı modeli "baya kötü" buldu; gerçek araç / hazır 3D model seçenekleri yerine **kodla devam** kararı verdi (marka tasarımı kopyalanmaz, dış 3D dosyası yok kuralı aynen geçerli).
**Yapılan:** burun ve kuyruk daha küt ve dik (kapanma üssü 2,6/3,4 → 4,2/5; üstten görünüşte köşeler daha kare), omuz yarıçapı 0,24 → 0,17 (sabun kalıbı görünümü azaldı); alt kenarda mat siyah kaplama ve çamurluk kavislerinde siyah çerçeve (yan yüzü inceltir, crossover duruşu verir; gölgelendiricide); tekerlek yarıçapı 0,36 → 0,385, tekerlekler gövdeyle aynı hizada; tavan parlak siyah ("yüzen tavan"); kapı alt kenarları kaplamanın üstüne çekildi. Yeşil kontur ışığı nötr renge çevrildi — parlak siyah tavanda ve çamurluklarda yeşil leke yapıyordu (yeşil kimlik platform halkası ve marşpiyel şeridinde duruyor).
**Kontroller:** typecheck, lint, build sorunsuz; Playwright 1366 / 390 px, TR/EN/AZ: konsol hatası ve taşma yok.
Ekran: `arac-3d-ekran/2026-11-25-adim2b-masaustu.webp`, `…-adim2b-on.webp`, `…-adim2b-arka-capraz.webp`, `…-adim2b-mobil.webp`.

**Sıradaki:** Adım 3 — kapıya tıklayınca kapının menteşe etrafında açılması, kameranın içeri yumuşak geçişi, basit iç mekân ve "Dışarı çık" düğmesi. Kullanıcı görünümü hâlâ zayıf bulursa önce görünüm (oran, ayrıntı, ışık) üzerinde bir tur daha.


### 2026-11-26 — Adım 3: kapıyı açıp içeri girme, basit iç mekân
**Durum:** SORULAR.md'de 22 ve 23'e yanıt yok → adım 2b görünümüyle devam edildi.

**Yapılan:**
- **Kapı tıklama:** fareyle tıklama / parmakla dokunma (8 px'ten az hareket, 600 ms'den kısa basış → sürükleme ile karışmaz). `Raycaster` ile ilk vurulan nesne bir kapıysa o kapı ön kenardaki menteşe etrafında ≈66° açılır. Fareyle kapının üstüne gelince imleç el olur (her karede en fazla bir ışın).
- **Kamera geçişi:** `CatmullRomCurve3` ile 4 noktalı eğri (mevcut konum → kapının dışı → kapı aralığı → koltuktaki göz noktası), bakış noktası da ayrı bir eğriyle; görüş açısı 40° → 62° (dikeyde 52° → 74°). Süre 2,4 sn, `prefers-reduced-motion` açıksa ¼. Oturunca kapı kapanır (yanda dış sac yerine kapı döşemesi görünür). Dışarı çıkarken kapı açılır, kamera aynı taraftan dışarı ve başlangıç açısına döner, sonra kapı kapanır.
- **İçeride bakınma:** OrbitControls hedefi göz noktasının 12 cm önüne alınır, mesafe sabit → sürüklemek "başını çevirmek" gibi. Yakınlaştırma kapalı; içeride "Görünümü sıfırla" gizli.
- **Hangi koltuk:** tıklanan kapıya göre (ön sol = sürücü, ön sağ = yolcu, arkalar = arka sıra). "İçeri gir" düğmesi (klavye/ekran okuyucu ve keşfedilebilirlik için) sürücü koltuğuna götürür; içeride "Dışarı çık" düğmesi + Esc.
- **Gövdede kapı açıklığı:** gövde ve cam ev gölgelendiricide kapı dörtgenleriyle (kapının 1 cm içi) kesiliyor (`cgIcinde` — dışbükey dörtgen testi); cam evin tabanı ve cam evin altındaki gövde "kapağı" da kesildi → iç mekân tek hacim. Gövdenin iç yüzü (arka yüz) koyu kaplama rengi; tavanın iç yüzü açık gri tavan döşemesi.
- **Kapı kalınlığı:** her kapıya gövdenin 5 cm içinde döşeme + iki yüzü birleştiren kenar şeridi; döşemede ince yeşil (#22c55e) ortam ışığı çizgisi.
- **İç mekân (`src/arac3d/ic.ts`):** taban, iki ön koltuk (minder, yatık sırt, baş desteği), arka sıra, bagaj rafı, orta konsol + kol dayama, gösterge paneli (alt geniş, üst cam eve sığacak kadar dar) + panel boyunca yeşil ışık şeridi, orta ekran (tuvalde çizilmiş genel arayüz: üstten araç silüeti + şarj çubuğu + şimşek; **rakam/yazı yok**), sürücü göstergesi, 3 kollu direksiyon, tavan lambası (nokta ışık). Hepsi `RoundedBoxGeometry` / temel geometri; markasız.
- **Cam** yarı saydam füme (opaklık 0,62) → dışarıdan iç mekân seçiliyor, içeriden dışarısı görünüyor.
- **Bel hattı:** cam evin dibindeki omuz üstü mat siyah.

**Denenen yaklaşımlar / düzeltmeler:**
1. *Opak cam (adım 2'deki gibi):* içeri girince her yön simsiyah; dışarıdan iç mekân hiç görünmüyor → yarı saydam cama geçildi.
2. *Kapı içeride açık kalsın:* yanda kocaman beyaz kapı sacı görünüyordu (ekran: ilk deneme) → oturunca kapı kapanıyor.
3. *Bel omzu gövde renginde:* cam ev gövdeden ~12 cm içeride olduğu için içeriden bakınca camın ardında beyaz bir raf görünüyordu → omuz üstü mat siyah (dışarıdan da cam ev "yüzer" görünüyor, siyah tavanla uyumlu).
4. *Koordinat hatası düzeltildi:* adım 2'de "+z sol" yazılmıştı; +x'e bakan biri için +z sağdır. İlk denemede direksiyon sağda çıktı (sağdan direksiyonlu araç). Kapı/teker adları düzeltildi; sürücü artık solda (−z).
5. *Tavan lambası olmadan* iç mekân neredeyse siyahtı (dış ışıklar yukarıdan vuruyor, tavan gölgelemiyor ama koltuk önleri karanlık) → tek nokta ışık.
6. *Test:* swiftshader yavaş olduğu için geçişin ara kareleri, `performance.now` 8 kat yavaşlatılarak yakalandı (yalnızca test betiğinde).

**Paket boyutu:** ana paket 274,72 → 274,96 kB (yalnızca yeni metinler; three.js ana pakete girmedi). `sahne` parçası 578 → 594 kB (gzip 145,6 → 151,4 kB), yalnızca bu sayfada.

**Kontroller:** typecheck, lint, build sorunsuz; sitemap 25 adres. Playwright (swiftshader) 1366 ve 390 px, TR ve EN: kapıya tıklayınca / dokununca yolcu koltuğuna giriş, "Dışarı çık" ile çıkış, "İçeri gir" ile sürücü koltuğu, içeride sürükleyerek bakınma, Esc ile çıkış; konsol hatası yok, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-11-26-adim3-kapi-acik.webp`, `…-ic-surucu.webp`, `…-ic-bakis.webp`, `…-mobil-dis.webp`, `…-mobil-ic.webp`.

**Bilinen kusurlar:** iç mekân sade ve biraz karanlık; ön camın üst kısmı içeriden koyu gri bir perde gibi; arka sıradan bakınca bagaj boşluğu boş. Kapı menteşe tarafında gövde ile kapı arasında birkaç mm aralık seçilebiliyor.

**Sıradaki:** Adım 4 — patlatılmış görünüm (gövde saydamlaşır; batarya paketi, motor, inverter, OBC, soket, redüktör, soğutma hattı). → Önce 3b (aşağıda).

### 2026-11-26 (2) — Adım 3b: yeni coupe-SUV gövde (kullanıcı geri bildirimi)
Kullanıcı aracı yine "çok kötü" buldu ve tasarım dili için bir referans görsel paylaştı (yapay zekâyla üretilmiş, piyasada olmayan bir konsept SUV). Görsel repoya **eklenmedi**; üzerindeki yazı/logo kullanılmadı. Yalnızca genel tasarım dili kodla yorumlandı; ölçüler ve ayrıntılar özgün.
**Yapılan:**
- Oranlar: boy 4,49 → 4,76 m, genişlik 1,84 → 1,94 m, dingil arası 2,75 → 2,90 m, teker yarıçapı 0,385 → 0,41 m (ince profilli lastik). Uzun ve alçalan kaput, çok yatık ön cam, tavan hattı arkaya doğru akan "fastback" (coupe-SUV), arkaya doğru yükselen cam alt hattı, arka teker üstünde belirgin omuz.
- Ön: üst kenarı keskin, altı geriye çekilen burun; kaputun ön kenarında tam genişlik ince ışık şeridi, köşelerde koyu girinti içinde ">" biçimli dikey ışıklar, altta koyu hava girişi (hepsi gölgelendiricide, `cgParca` doğru parçası uzaklığı). Arkada tam genişlik ince stop şeridi.
- Cam hattı: A direği parlak siyah (opak), tavan gövde renginde ("yüzen tavan"), C direği gövde renginde → yan cam hattı arkada sivri bitiyor. Cam daha koyu (opaklık 0,74).
- Jant: 10 kanatlı "türbin" jant (iki tonlu, `ExtrudeGeometry` ile kıvrık yapraklar), logosuz göbek. Ön kapılarda parlak siyah yan ayna (kapıyla birlikte açılıyor).
- Boya: saten titanyum gri. Çamurluk kavislerinde daha geniş mat siyah çerçeve (yalnızca yan yüzlerde; ilk denemede kaputa da taşıp üstte siyah bant yapıyordu).
- Kapı açıklıkları, iç mekân (koltuklar, panel, direksiyon) yeni ölçülere taşındı; kapıdan giriş/çıkış aynen çalışıyor.
**Denenenler:** burun kapanması 2,2'den başlayınca ön yüz dik bir duvar gibiydi → 2,08'den ve üstten görünüşte daha erken süpürme; bel omzu tamamen siyahken arka çeyrekte büyük siyah leke oluşuyordu → cam dibinde 14 cm'lik ince şerit; kaput dibindeki iç mekân "kapağı" kesiği ön cam dibinde delik açıyordu → kesik x < 0,95 ile sınırlandı.
**Paket:** `sahne` parçası gzip 151,4 → 159,8 kB (yalnızca deneme sayfasında); ana paket değişmedi.
**Kontroller:** typecheck, lint, build sorunsuz; Playwright 1366 / 390 px: dört açıdan görünüm, kapıya tıklayıp giriş, düğmeyle sürücü koltuğu, içeride bakınma; konsol hatası ve taşma yok.
Ekran: `arac-3d-ekran/2026-11-26-adim3b-on-capraz.webp`, `…-on.webp`, `…-yan.webp`, `…-arka-capraz.webp`, `…-ic-surucu.webp`, `…-mobil.webp`.

### 2026-11-26 (3) — Adım 4: patlatılmış görünüm
**Durum:** SORULAR.md'de 22–24'e yanıt yok; `veriler/` içinde yeni veri yok. 3b gövdesinin üzerine kuruldu.

**Yapılan:**
- Yeni `src/arac3d/bilesenler.ts`: kodla üretilen, markasız, temsili bileşenler. Yerleşim genel bir **arkadan itişli, tek motorlu** düzen (adım 7'de varyantlar):
  - *Batarya paketi* (dingiller arası, taban altı): tepsi + orta kiriş, 2×6 modül (üstte yeşil plaka), bir "örnek" modülde üst kapak yok → 6×11 silindirik hücre (`InstancedMesh`, tek çizim çağrısı) ve uç kapakları görünür; paket kapağı.
  - *Elektrik motoru* (arka aks): kanatçıklı döküm gövde + lamine stator + iki uçta bakır sargı başları; ayrı *rotor* (lamine gövde, mil, çubuk izleri).
  - *Redüktör*: döküm kasa + üç dişli (kodla dişli profili, `ExtrudeGeometry`). Aks milleri tekerleklere.
  - *İnverter* (motorun üstünde, mavi vurgu, soğutma rakorları), *OBC* (arka bagaj tabanı altında, mor vurgu, soğutucu kanatçıklar), *şarj soketi* (arka sol çeyrek; genel pim düzeni — belirli bir standardın birebir dizilimi değil).
  - *Soğutma*: önde ısı eşanjörü (radyatör) + pompa; *soğutma hattı* (camgöbeği borular) ve *yüksek gerilim kabloları* (turuncu: soket→OBC (AC), soket→batarya (DC), OBC→batarya, batarya→inverter→motor). Borular patlak konumlar için çizilir ve yalnızca görünüm tamamen açılınca belirir (araç kapalıyken zaten gövde içinde, görünmez).
- `sahne.ts`: yeni `parca` modu ve `parcalar(ac)`; 1,8 sn'lik geçişte gövde (tekerlekler hariç) 0,7 m yükselirken tamamen saydamlaşıp gizlenir, iç mekân gizlenir, parçalar kendi gecikmeleriyle ayrılır (modüller aralanıp yükselir, örnek modül dışarı çıkar, rotor statordan eksen boyunca kayar, redüktör kasası ve dişlileri yana açılır, inverter/OBC/radyatör yükselir, soket dışarı çıkar; batarya kapağı önce kalkıp sonra aracın yanına yere iner). Kamera aynı yanda kalarak biraz yukarı/uzağa geçer; yakınlaştırma sınırı 14. "Aracı birleştir" (ya da Esc) her şeyi geri alır; malzemelerin saydamlık/derinlik ayarları özgün hâline döner (birleştirdikten sonra kapıdan giriş aynen çalışıyor — test edildi).
- Sayfa: "Parçaları göster / Aracı birleştir" düğmesi (`aria-pressed`, Esc), patlatılmış görünümde renk noktalı **parça lejantı** ve "yerleşim genel bir düzeni temsil eder; parça konumu, sayısı ve boyutu araçtan araca değişir" notu. Metinler TR/EN/AZ. Mobilde düğmeler ipucu balonunun üstüne binmesin diye biraz yukarı alındı (önceden de birkaç px biniyordu).

**Denenen yaklaşımlar (gövde ne olsun):**
1. *(b) Gövde 1,55 m yükselir, %16 opaklıkta kalır:* bağlam iyi ama hayalet gövde kadrajın üst yarısını kaplıyor, tepeden bakınca parçaları örtüyor; saydam malzemede yansımalar beyaz lekeler bırakıyor. Ekran: `arac-3d-ekran/2026-11-26-adim4-deneme-b-yukari-saydam.webp`.
2. *(a) Gövde yerinde, %10 opaklık ("röntgen"):* yükselen parçalar gövdenin içinden çıkıyor gibi karışık; A direği/ayna yansımaları yine parlak. Ekran: `…-adim4-deneme-a-yerinde-saydam.webp`.
3. *(c, seçilen) Gövde yükselirken tamamen kaybolur, tekerlekler kalır:* "kaykay" şasi görünümü, en okunaklısı; tekerlekler ölçek/yön bağlamı veriyor.
- *Batarya kapağı:* önce modüllerin üstünde yarı saydam yükseliyordu → modülleri soluklaştırıyordu; sonra açık gri olarak yanda yere indi → çok baskındı; son hâli koyu gri, aracın yanında yerde.

**Paket:** `sahne` parçası gzip 159,8 → 164,4 kB (yalnızca deneme sayfasında); ana paket yalnızca yeni metinler kadar büyüdü (gzip ≈ 91,2 kB); ana sayfa `sahne`/`Arac3dDeneme` parçalarını istemiyor (doğrulandı).

**Kontroller:** typecheck, lint, build sorunsuz; sitemap 25 adres; `robots=noindex`. Playwright (swiftshader) 1366 ve 390 px, TR ve EN: parçaları göster → sürükleyerek çevirme → birleştir (düğme ve Esc) → kapıdan içeri giriş; konsol hatası yok, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-11-26-adim4-masaustu.webp`, `…-adim4-ust-aci.webp`, `…-adim4-mobil.webp`, `…-adim4-birlestir.webp`.

**Bilinen kusurlar:** motor ve redüktör ölçeği küçük, mobilde zor seçiliyor (adım 5'te parçaya tıklayınca kamera yaklaşabilir); kablolar bazı açılardan birbirini kesiyor; parçalara henüz tıklanamıyor (adım 5).

**Sıradaki:** Adım 5 — parçaya tıklayınca/dokununca vurgulama + bilgi kartı (genel çalışma prensibi; araca özel rakam yok), klavye ile parçalar arasında gezinme.

### 2026-11-27 — Adım 5: parça bilgi kartları, vurgulama, klavyeyle gezinme
**Durum:** SORULAR.md'de 22–25'e yanıt yok; `veriler/` içinde yeni veri yok. Adım 4 görünümü üzerine kuruldu.

**Yapılan:**
- **Seçim:** patlatılmış görünümde parçaya tıklama / dokunma (sürükleme ile karışmaz; adım 3'teki kısa basış kuralı). Işının ilk vurduğu görünür ağın atası `parca-*` grubundan parça adı bulunur. Boş alana dokunmak seçimi kaldırır; fareyle parçanın üstüne gelince imleç el olur.
- **Vurgulama:** seçilmeyen parçalar, aks milleri ve tekerlekler tek bir koyu, %13 opak malzemeye geçici olarak takas edilir (asıl malzemeler `Map`'te saklanır, seçim kalkınca/birleştirince/sayfadan çıkınca geri konur).
- **Kamera odağı:** aynı bakış yönünden parçanın sınır kutusunun merkezine 0,9 sn'lik küresel geçiş (kamera aracın içinden geçmez; karşı yana dönerken hafif yukarıdan). Mesafe parçanın boyutuna göre; parçaya özel ayar: soket küçük ve yüzü sola bakıyor → soldan ve yakından; redüktör dişlileri +z'de → o yandan; kablo ve soğutma hattı tüm araca yayıldığı için genel görünüm ve yukarıdan (≈35°). Seçim varken yakınlaştırma sınırı 1,2.
- **Bilgi kartı:** masaüstünde sahnenin sağında (w-80), mobilde sahnenin altında. Parça adı + renk noktası, 1–2 cümlelik özet, 2–3 madde (genel çalışma prensibi; **araca özel rakam yok**), "genel prensiptir, araçtan araca değişir" notu, önceki/sonraki düğmeleri, kapatma. OBC ve soket kartlarında "Ev tipi şarj ünitesi (wallbox) kurulum teklifi al" bağlantısı (`/sarj-unitesi-kurulumu`, dile göre). Masaüstünde kart sahneyi örtmesin diye izdüşüm `setViewOffset` ile kart payının yarısı kadar sola kayar (kamera konumu değişmez, ışın seçimi doğru kalır).
- **Klavye / erişilebilirlik:** lejant satırları artık `aria-pressed` düğmeler (Tab + Enter ile seçim). Patlatılmış görünümde ← → parçalar arasında gezinir; Esc önce kartı kapatır, ikinci Esc aracı birleştirir. Kart `aria-live="polite"`.
- **Metinler:** düğme/ipucu metinleri `messages.ts`'de TR/EN/AZ. Kart içerikleri (uzun metin) `src/data/parcaBilgileri.ts`'de TR/EN/AZ — rehberler gibi veri dosyası; yalnızca deneme sayfasının tembel parçasına girer (ilk denemede `messages.ts`'e konunca ana paket gzip +4,5 kB büyüyordu).
- İçerik notları: Tip 2 / CCS2 yaygınlığı (Türkiye ve Avrupa), turuncu yüksek gerilim kablosu uygulaması, OBC'nin AC şarj gücünü sınırlaması, DC şarjda OBC'nin devre dışı kalması, tek oranlı redüktör ("çoğu araçta") gibi genel ve yerleşik bilgiler; kesin sayı yok. AZ metinleri yayından önce ana dili AZ olan biri gözden geçirmeli.

**Denenen yaklaşımlar (vurgulama):**
1. *'tel' — diğer parçalar tel kafes:* büyük parçalarda (tekerlek, batarya) yoğun çizgi örgüsü, yakın odakta ekranı dolduruyor. Ekran: `arac-3d-ekran/2026-11-27-adim5-deneme-tel.webp`.
2. *'isik' — yalnızca seçilen parça yeşil parlar, diğerleri olduğu gibi:* batarya zaten yeşil → fark az; diğer parçalar soluklaşmadığı için yakın odakta kablolar ve borular önü kapatıyor. Ekran: `…-adim5-deneme-isik.webp`.
3. *'soluk' (seçilen) — diğerleri koyu, yarı saydam:* bağlam kalıyor, seçilen parça net. `VURGU` sabitiyle diğerleri yeniden denenebilir.
- *Kart yerleşimi:* önce kart sahnenin üstüne biniyor, parça kartın altında kalıyordu → `setViewOffset` ile kaydırma. Mobilde kart sahne üstünde yer bırakmadığı için alta alındı.
- *Kamera:* ilk denemede kablo odağında kablolar kadrajın üstünden taşıyordu, soket arkadan (yüzü görünmeden) gösteriliyordu, redüktör kasası dişlileri ve tekerlek önünü kapatıyordu → parçaya özel yön/mesafe + tekerlekler de soluklaşıyor. Mobilde batarya çok uzakta kalıyordu → mesafe çarpanı 1,35 → 1,15.

**Paket:** ana paket değişmedi (gzip ≈ 91,6 kB; yalnızca birkaç kısa düğme metni). `Arac3dDeneme` parçası gzip ≈ 8,5 kB (kart içerikleri dahil), `sahne` gzip 164,4 → 165,4 kB. Ana sayfa `sahne`/`Arac3dDeneme` parçalarını istemiyor (doğrulandı).

**Kontroller:** typecheck, lint, build sorunsuz; sitemap 25 adres. Playwright (swiftshader) 1366 px (TR) ve 390 px (TR/EN/AZ, dokunma): parçaya tıklama/dokunma, ← → ile 8 parçanın tamamı, boş alana dokununca kapanma, Esc ×2, lejant düğmesi, kart açıkken "Aracı birleştir" → "İçeri gir" (iç mekân çalışıyor); konsol hatası yok, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-11-27-adim5-batarya.webp`, `…-motor.webp`, `…-reduktor.webp`, `…-kablo.webp`, `…-mobil.webp`.

**Bilinen kusurlar:** mobilde kart sahnenin altında; okumak için kaydırmak gerekiyor (otomatik kaydırma sahneyi kadrajdan çıkaracağı için yapılmadı). Soluk parçaların ışın seçimi açık: yakın odakta önde kalan soluk parçaya dokunmak onu seçer (bilinçli; "başka parçaya dokun" davranışı).

**Sıradaki:** Adım 6 — animasyonlar: motor/rotor dönüşü; AC şarj akışı (wallbox → soket → OBC → batarya) ve DC hızlı şarj (OBC devre dışı) karşılaştırması.

**Not (bilgisayara ulaşılamadı):** Bu çalışmanın sonunda kullanıcının bilgisayarı bağlı değildi; ILERLEME.md ve SORULAR.md güncellenemedi. Bir sonraki çalışma şu kaydı oraya taşımalı:
- *ILERLEME.md — 2026-11-27, F adım 5:* commit `bb3dc82` (`arac-3d`), PR #5 açıklaması güncellendi, önizleme https://carge-way-git-arac-3d-fatihgndz03-6279s-projects.vercel.app/deneme/arac-3d — ayrıntılar yukarıda.
- *SORULAR.md — Soru 26 (3D araç — parça bilgi kartları):* "Parçaları göster"den sonra bir parçaya dokunun. (1) Kart metinleri anlaşılır mı, çok mu teknik/uzun? (2) Mobilde kartın sahnenin altında açılması uygun mu, yoksa sahnenin üstünde küçük bir kart mı olsun? (3) OBC ve soket kartlarındaki "wallbox kurulum teklifi al" bağlantısı uygun mu, başka kartlara da eklensin mi? Yanıt yoksa adım 6'ya (motor dönüşü, AC/DC şarj akışı animasyonu) geçilir.


**Not:** 27 Kasım'daki notta yazılan ILERLEME/SORULAR kaydı 29 Kasım çalışmasında bilgisayardaki dosyalara taşındı.

### 2026-11-29 — Adım 6: enerji akışı animasyonları (sürüş, AC şarj, DC hızlı şarj)
**Durum:** SORULAR.md'de 22–25'e yanıt yok; `veriler/` içinde yeni veri yok. Adım 5'in üzerine kuruldu.

**Yapılan:**
- Patlatılmış görünümde yeni "Nasıl çalışır?" düğmeleri: **Sürüş**, **AC şarj**, **DC hızlı şarj** (`aria-pressed`; aynı düğme ya da Esc durdurur).
- Yeni `src/arac3d/akis.ts`: kablolar boyunca ilerleyen ışıklı enerji işaretleri. Renk: **sarı = AC, yeşil = DC**. Yoğunluk/hız yalnızca görsel karşılaştırma (DC hızlı şarj daha yoğun ve hızlı, AC daha seyrek); kartta "gerçek güç araca ve istasyona göre değişir" notu var, hiçbir yerde kW/süre yok.
  - *Sürüş:* batarya → inverter (DC, yeşil) → motor (AC, sarı); rotor (bir çubuğu bakır renkli, dönüş okunsun diye), redüktör dişlileri diş oranlarıyla (12 → 18 → 26), aks milleri ve tekerlekler döner.
  - *AC şarj:* aracın yanında beliren markasız ev tipi şarj ünitesi (direkli wallbox) → kablo → soket → OBC (sarı) → batarya (yeşil).
  - *DC hızlı şarj:* markasız istasyon dolabı → soket → doğrudan batarya (yeşil); OBC soluk kalır (devre dışı).
- Akışta yer almayan parçalar adım 5'teki "soluk" malzemeye geçer; kamera akışa özel odağa ~0,9 sn'de döner; masaüstünde kartın payı kadar görüntü kayar.
- **Akış kartı** (parça kartıyla aynı yerde): başlık, 4 numaralı adım, AC/DC renk açıklaması, not; AC kartında "wallbox kurulum teklifi al" bağlantısı. Uzun metinler `src/data/parcaBilgileri.ts` → `AKIS_BILGILERI` (TR/EN/AZ, yalnızca deneme sayfasının tembel parçasında); kısa düğme metinleri `messages.ts`.
- Akış sırasında bir parçaya dokunmak akışı durdurur ve parça kartını açar; parça seçiliyken akış başlatmak kartı kapatır. Esc sırası: akış → kart → birleştir.
- `prefers-reduced-motion`: işaretler yerinde durur, hiçbir şey dönmez (akış yolu yine görünür).
- İçerik: wallbox'ın AC'yi dönüştürmediği, OBC'nin AC→DC çevirdiği, AC şarj gücünü wallbox / ev altyapısı / OBC'den en düşüğünün belirlediği, DC'de OBC'nin devre dışı kaldığı, doldukça gücün genellikle düştüğü, rejeneratif frenleme — genel ve yerleşik bilgiler; sayı yok.

**Denenen yaklaşımlar:**
1. *'serit' — kablonun üstünde akan kesikli ışık şeridi (tüp + kayan saydamlık dokusu):* koyu zeminde zayıf, turuncu kablonun üstünde "çizgili hortum" gibi okunuyor; akış yönü sezilmiyor. Ekran: `arac-3d-ekran/2026-11-29-adim6-deneme-serit.webp`.
2. *'parcacik' (seçilen) — kayan küçük parlak küreler + hafif hale (`InstancedMesh`, her renk 2 çizim çağrısı):* yön ve yoğunluk farkı (AC/DC) net. `AKIS_YONTEMI` sabitiyle diğeri yeniden denenebilir.
- *Kamera:* ilk denemede soketin tam karşısından bakılıyordu → şarj cihazı (özellikle DC dolabı) önde kalıp soketi ve kabloları örtüyordu; cihaz aracın çaprazına alındı, kamera soket tarafından ama aracın öbür ucuna kaymış bir açıdan bakıyor. İlk denemede beyaz cihaz da çok parlaktı → açık gri.

**Kontroller:** typecheck, lint, build sorunsuz; sitemap 25 adres; ana sayfa `sahne`/`Arac3dDeneme` parçalarını istemiyor (doğrulandı). Playwright (swiftshader) 1366 px: üç akış, sürüşte ardışık iki karenin farklı olduğu (dönüş/akış çalışıyor), akış sırasında lejanttan parça seçimi, Esc, birleştirip içeri girme; 390 px TR/EN/AZ: AC akışı + kart; konsol hatası yok, yatay taşma 0.
**Paket:** ana paket gzip ≈ 92,1 kB (yalnızca kısa düğme metinleri, +0,5 kB); `Arac3dDeneme` gzip 8,5 → 11,4 kB (kart metinleri); `sahne` gzip 165,4 → 168,9 kB (yalnızca deneme sayfasında).
Ekran: `arac-3d-ekran/2026-11-29-adim6-surus.webp`, `…-ac-sarj.webp`, `…-dc-sarj.webp`, `…-mobil.webp`.

### 2026-11-29 (2) — Adım 7: yerleşim varyantları (çekiş türü, soket yeri)
**Yapılan:**
- `bilesenlerOlustur(varyant)`: tahrik ünitesi (motor + rotor, redüktör, inverter, aks milleri) tek fonksiyonla arka ya da ön aksa kuruluyor; **Arkadan itiş** (tek motor arka), **Önden çekiş** (tek motor ön), **Çift motor (4x4)** (her aksta bir ünite). Patlak konumlar aracın dışına doğru (ön ünite öne) açılıyor; kablolar, soğutma hattı ve akış yolları varyanta göre yeniden çiziliyor (çift motorda iki inverter → iki motor; önden çekişte batarya devresi yine radyatöre dönüyor).
- **Şarj soketi:** arka sol / arka sağ (C sütunu altı) / ön sol / ön sağ (ön tekerleğin arkasındaki çamurluk). Sağ taraftaki soketin yüzü +z'ye dönüyor; soket odağı ve şarj akışında kamera, şarj cihazının yeri soket tarafına göre ayarlanıyor.
- Sahne `varyant(v)`: eski bileşenler temizlenip yenisi kuruluyor; patlatılmış görünümdeyken parçalar 0,9 sn'lik kısa bir açılmayla yeni yerlerine geçiyor ve süren akış (ör. sürüş) yeni yerleşimde devam ediyor.
- Sayfa: "Yerleşim" ve "Şarj soketi" seçim düğmeleri + seçilen çekiş türünün kısa, genel açıklaması (`CEKIS_BILGILERI`, TR/EN/AZ; belirli bir modeli anlatmaz). Lejant notu "Seçili yerleşim genel bir düzeni temsil eder…" olarak güncellendi.
**Denenenler / düzeltmeler:** ön soket + arkadaki OBC kablosu ilk denemede bataryanın üstünden çapraz geçip tüm sahneyi kesiyordu → bataryanın yanından, daha alçaktan geçirildi. 4x4 sürüşte iki ünite birden kadraja girsin diye kamera mesafesi ×1,3.
**Bilinen kusurlar:** ön soketli AC akışında OBC (arkada) kadrajın sol kenarında kalıyor; kullanıcı çevirerek görebiliyor. Varyant seçimi yalnızca patlatılmış görünümde (birleşik araçta parçalar zaten görünmüyor); sayfa yenilenince varsayılana (arkadan itiş, arka sol) döner.
**Kontroller:** typecheck, lint, build sorunsuz. Playwright 1366 px: 3 çekiş × soket değişimi, varyant değişince akışın sürmesi, ön sağ sokette soket odağı ve AC akışı, birleştir → içeri gir; 390 px TR/EN/AZ; konsol hatası yok, taşma 0.
Ekran: `arac-3d-ekran/2026-11-29-adim7-cift-motor-surus.webp`, `…-onden-cekis-surus.webp`, `…-on-sag-soket-ac.webp`, `…-soket-odak.webp`, `…-mobil-az.webp`.

**Sıradaki:** Adım 8 — kaynaklı araç verisi (`src/data/araclar.ts`'e isteğe bağlı alanlar + kaynak/tarih; önce Türkiye'de yaygın 3–5 model, yalnızca üretici kaynağıyla). Araç verisi girilince varyant (çekiş, soket yeri) araca göre otomatik seçilebilir — ama soket yeri ve çekiş de yalnızca kaynakla.


### 2026-11-30 — Adım 8: kaynaklı araç verisi
**Durum:** SORULAR.md'de yeni yanıt yok (26–27 dahil); `veriler/` içinde yeni veri yok. Soru 27'ye yanıt gelmediği için Türkiye'de yaygın, üretici kaynağı bulunabilen 5 modelle başlandı.

**Yapılan:** yeni `src/data/aracDetaylari.ts` — `AracDetayi` (marka, model, slug, motorSayisi?, cekis?, bataryaKwh?, bataryaTuru?, acKw?[], dcKw?, soket?, soketYeri?, kaynaklar[{ad, url, tarih?, erisim, alanlar[]}], notlar?[TR/EN/AZ]). Her kaynak hangi alanları desteklediğini `alanlar` ile söyler; belgede düzenleme tarihi varsa `tarih`, her durumda okuma tarihi `erisim`. `cekis` ve `soketYeri` 3D sahnedeki varyant adlarıyla aynı → adım 9'da sahne araca göre kurulabilir.
- İlk denemede alanlar `src/data/araclar.ts` içindeki `Model`'e eklendi → ana paket gzip 92,1 → 94,4 kB (araç listesi sayfası ana pakette, notlar 3 dilde). **Ayrı dosyaya taşındı**, yalnızca detay sayfası yükleyecek; ana paket yeniden 92,07 kB.
- Tek seferlik tutarlılık denetimi (esbuild ile paketleyip node'da): her araç katalogda var, değeri olan her alan bir kaynağın `alanlar` listesinde, kaynağı olup değeri olmayan alan yok, notlar 3 dilde — 5 araç, 0 hata.

**Kaynaklar ve okunuş (30 Kasım 2026'da okundu; yalnızca belgede yazanlar):**
| Model | Kaynak | Alınan | Boş bırakılan (neden) |
|---|---|---|---|
| BYD Atto 3 | BYD Türkiye teknik tablo PDF, düzenleme 21 Mayıs 2025 | önden çekiş; 60,48 kWh; AC 11 kW; DC 110 kW; "Mod 3 tip 2" kablo + "CCS2 DC çıkışlı şarj ünitesi" → "Tip 2 / CCS2" | motor sayısı (yalnızca motor tipi yazıyor), soket yeri |
| Renault Megane E-Tech (EV60 220 hp) | Renault Türkiye teknik broşür PDF (içinde tarih yok; dosya adı 06012025) | 60 kWh **net**; AC 7,4 (techno) / 22 (iconic) kW; DC 130 kW | çekiş, motor sayısı, soket türü/yeri (broşürde yok) |
| Hyundai Kona Electric (Standart Menzilli) | Hyundai Türkiye KONA Elektrik performans sayfası | önden çekiş; 48,6 kWh; AC 10,5 kW (OBC) | **DC** (sayfa bir yerde 100 kW, başka yerde 101 kW istasyon değeri veriyor, en yüksek DC gücünü yazmıyor → çelişkili, boş); motor sayısı, soket |
| Togg T10X V2 | Togg Medya Merkezi T10X + togg.com.tr T10X | DC 180 kW (sayfalarda "180 kW DC ile %20–80" koşulu olarak) | batarya, AC (togg.com.tr'deki "22 kW AC" Trugo ağı tanıtımında, araç teknik bilgisi değil → alınmadı), çekiş (V2 için yazmıyor; katalogdaki "RWD" eski kaynaktan, notta belirtildi), motor sayısı, soket |
| Tesla Model Y | Tesla Türkçe kullanım kılavuzu, Şarj Talimatları (model_y_2025) | soket yeri: sol arka (far grubunda) | diğer hepsi — Tesla Türkiye Model Y sayfasındaki teknik tablo JS ile yükleniyor, okunamadı |

**Bilerek yapılmayanlar:** ev-database, Wikipedia, auto-data gibi üçüncü taraf sitelerdeki değerler kullanılmadı (kural: yalnızca üretici kaynağı). Menzil, hız, fiyat alınmadı (kapsam dışı ve sık değişiyor). Kona'nın sayfadaki başlangıç fiyatı da yazılmadı.
**Kontroller:** typecheck, lint, build sorunsuz; sitemap 25 adres. Görünür değişiklik yok (veri henüz hiçbir sayfada kullanılmıyor) → ekran görüntüsü adım 9'da.

### 2026-11-30 (2) — Adım 9: araç detay sayfası `/araclar/:slug`
**Yapılan:**
- 3D görünüm sayfadan ayrılıp yeniden kullanılabilir bileşen oldu: `src/components/Arac3dGorunum.tsx` (özellikler: `varyant` başlangıç yerleşimi, `varyantSecimi`). `sahneKur` artık `varyant` seçeneği alıyor (bileşenler ilk kurulumda doğru yerleşimle; iki kez kurulmuyor). `/deneme/arac-3d` aynen çalışıyor + altta "Araç sayfaları (deneme)" bağlantı listesi.
- Yeni `src/pages/AracDetay.tsx` → `/araclar/:slug` (ve `/en/…`, `/az/…`): geri bağlantısı; **Şarj bilgileri** tablosu (7 alan; kaynakta olmayan alan soluk "Kaynakta yok"); **wallbox kartı** (AC değeri varsa "bu araç AC ile en fazla X kW şarj olur; daha güçlü wallbox bu sınırı aşmaz; ev altyapısı da belirler", yoksa genel açıklama) + "Kurulum teklifi al"; **Kaynaklar** (üretici bağlantısı, belge tarihi, okunma tarihi, hangi alanlar) ve **kaynak notları**; **Temsili 3D** — kaynakta çekiş / soket yeri varsa sahne o yerleşimle açılıyor (ör. BYD ve Kona önden çekiş, Tesla sol arka soket), olmayan yarı genel yerleşim; altında bunu söyleyen not. Varyant düğmeleri detay sayfasında gizli (araç sayfasında kullanıcıyı yanıltmasın).
- **Video:** `src/components/YoutubeVideo.tsx` — oynat'a basılana kadar YouTube'a hiçbir istek yok (önizleme görseli de çekilmiyor), basınca `youtube-nocookie.com/embed/<id>`; kimlik 11 karakter deseniyle denetleniyor. Veride `video` alanı var ama **hiçbir araca video eklenmedi**: üreticinin resmi kanalı doğrulanmadan kimlik yazılmıyor (SORULAR'a soruldu). Bölüm, video yoksa hiç görünmüyor.
- **Çerez bilgilendirmesi** (`/cerezler`, Türkçe): "Üçüncü taraf içerikler"e YouTube paragrafı eklendi (tıklayınca yüklenir, IP/tarayıcı bilgisi Google'a gider, oynatma sırasında veri saklanabilir) + `[Hukuki kontrol]` notu.
- **Görünürlük:** sayfalar `noindex` (meta + `vercel.json` ve `public/_headers` → `/araclar/(.+)` X-Robots-Tag; `/araclar` listesi etkilenmez), sitemap'te yok, `/araclar` listesinden bağlantı yok. Bilinmeyen slug → "Sayfa bulunamadı".
- **Metinler:** kısa etiketler `messages.ts` → `aracDetay` (TR/EN/AZ); uzun paragraflar `aracDetaylari.ts` → `DETAY_METINLERI` (tembel parça).

**Denenen / düzeltilen:**
1. Tüm metinler `messages.ts`'de → ana paket gzip 92,07 → 94,12 kB. Uzun paragraflar tembel veri dosyasına taşındı → **92,96 kB** (+0,9 kB, yalnızca kısa etiketler).
2. Yerleşim açıklaması önce hem patlatılmış görünümdeki varyant yerinde hem sahnenin altında gösteriliyordu (iki kez) → yalnızca altta, her modda görünür.
3. Renault'da wallbox metni "en fazla 7,4 / 22 kW" diye okunuyordu → "7,4 / 22 kW (donanıma göre)".
- Paylaşılan tembel parça (`aracDetaylari-*.js`, gzip 14,8 kB) 3D bileşeni + parça metinleri + araç verisini içeriyor; three.js yine ayrı `sahne` parçasında, yalnızca 3D ekrana gelince.

**Kontroller:** typecheck, lint, build sorunsuz (sitemap 25 adres). Playwright (swiftshader): BYD 1366 (+ patlatılmış görünüm: motor önde — önden çekiş doğru), Renault 390, Tesla EN 390, Togg AZ 1366, Kona 1366, olmayan slug, deneme sayfası 1366 (varyant düğmeleri hâlâ çalışıyor) ve 390 — konsol hatası 0, yatay taşma 0, `robots=noindex`, YouTube'a istek 0.
Ekran: `arac-3d-ekran/2026-11-30-adim9-byd-masaustu.webp`, `…-byd-onden-cekis-parca.webp`, `…-renault-mobil.webp`, `…-tesla-mobil-en.webp`, `…-deneme-liste.webp`.

### 2026-11-30 (3) — Adım 10: dayanıklılık ve performans
**Yapılan:**
- **WebGL yok / 3D yüklenemedi → statik SVG** (`src/components/Arac3dYedek.tsx`): kodla çizilmiş markasız yan görünüm; alt gövdede batarya modülleri, seçili yerleşime göre motor(lar) + inverter, OBC, soket (ön/arka), yüksek gerilim kabloları + renk lejantı (3D'deki renklerle aynı). Araç sayfasında kaynaktaki yerleşimle çiziliyor. Bu durumda three.js hiç indirilmiyor (doğrulandı).
- **Tembel yükleme:** `Arac3dGorunum` three.js'i (`sahne` parçası, gzip ≈169 kB) artık sahne **ekrana girince** indiriyor (IntersectionObserver). Araç sayfasında 3D sayfanın altında olduğu için ilk açılışta indirilmiyor.
- **Gerektiğinde çizim:** geçiş, akış animasyonu, kamera hareketi (sönümleme / otomatik dönüş, `OrbitControls.update()` dönüşü), dokunma ya da dışarıdan bir çağrı (düğme, klavye, boyut değişimi, görünürlük) yoksa kare çizilmiyor → hareketsiz sahnede GPU boşta. Tüm `Sahne` yöntemleri sarmalanıp "kirli" işaretliyor; geçiş bitince de birkaç kare çiziliyor.
- **Uyarlanır kalite:** art arda çizilen karelerin süresi ölçülüyor (45 kare ya da yavaş cihazda ≥5 kare ve ≥2 sn); ortalama 36 ms'yi (~28 fps) aşarsa piksel oranı 2 → 1,5 → 1. En az 1 (kenarlar bulanıklaşmasın). Tuvalde `data-piksel-orani` / `data-kare` (test için).
- **`prefers-reduced-motion`:** (adım 1/6'dan) otomatik dönüş yok, geçişler ¼ süre, akış işaretleri duruyor; artık akış açıkken de sahne sürekli çizilmiyor.

**Denenen yaklaşımlar:**
1. *Tembel yükleme eşiği:* `rootMargin: 300px` → Lighthouse masaüstünde (1350×940) 3D bölümü eşiğin içinde kaldı, three.js + gölgelendirici derleme ilk yüklemede çalıştı: performans **70**, TBT 1 110 ms. `0px` → **100**, TBT 0 ms. Kaydırınca kısa bir yükleniyor göstergesi çıkıyor; kabul edildi.
2. *Kalite ölçümü:* önce "60 kare" şartı vardı; swiftshader'da (~5 fps) 12 sn'de bile karar verilemedi → "45 kare ya da ≥5 kare + ≥2 sn". DPR 2'de 2 → 1,5 → 1 indi; sürüş akışında 1,5 sn'de çizilen kare 7 → 11–12.
3. *Kontrast:* "Kaynakta yok" (gray-600) ve kaynak tarih satırları (gray-500) Lighthouse kontrast uyarısı verdi → gray-400 (+ italik "Kaynakta yok").

**Lighthouse (12.8.2, yerel `vite preview`, Playwright Chromium):**
| Sayfa | Profil | Perf. | Erişil. | En iyi uyg. | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| /araclar/byd-atto-3 | mobil | 98 | 96 | 100 | 2,3 sn | 30 ms | 0 |
| /araclar/byd-atto-3 | masaüstü | 100 | 96 | 100 | 0,5 sn | 0 ms | 0 |
| /araclar | masaüstü | 100 | 95 | 100 | 0,4 sn | 0 ms | 0 |
| /deneme/arac-3d | mobil | 56 | 96 | 100 | 3,1 sn | (ölçülemez) | 0 |
Not: deneme sayfasında 3D ilk ekranda; bu ortamda WebGL yazılımla (swiftshader) ve 4× CPU kısıtlamasıyla çalıştığı için TBT gerçek dışı yüksek çıkıyor (her kare ana iş parçacığını bloke ediyor) — gerçek cihazda GPU ile ölçülmeli. Kalan erişilebilirlik uyarısı sitenin **altbilgisindeki** gri metinlerin kontrastı (`text-gray-500/600`, tüm sayfalarda; bu adımın dışında, ayrı düzeltilebilir).

**Kontroller:** typecheck, lint, build sorunsuz (sitemap 25). Playwright: WebGL kapalı (1366/390) SVG + `sahne` istenmiyor; mobil araç sayfasında `sahne` ilk açılışta yok, kaydırınca geliyor; azaltılmış harekette boşta kare sayısı sabit (5→5), "Parçaları göster" sonrası çizim başlıyor ve geçiş bitince duruyor (9→9), sürükleyince çiziliyor; normal harekette sürüş akışı sürekli çiziliyor; adım 9 testleri (5 araç, 3 dil, 404, deneme) yeniden geçti — konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-11-30-adim10-webgl-yok-masaustu.webp`, `…-webgl-yok-mobil.webp`, `…-arac-sayfasi-mobil-az.webp`, `…-surus-uyarlanir-kalite.webp`.

**Sıradaki:** Adım 11 yalnızca kullanıcı `veriler/arac-turlari/<slug>/` altına kendi 360 çekimlerini koyarsa. Onay bekleyenler: araç sayfalarının yayına bağlanması (noindex kaldırma, `/araclar` listesinden bağlantı, sitemap), resmi video bağlantıları, daha fazla model.

### 2026-11-30 — ILERLEME / SORULAR notu (bilgisayara ulaşılamadı)
Çalışma sonunda bilgisayardaki klasöre bağlantı kesildi; aşağıdakiler bir sonraki çalışmada `ILERLEME.md` ve `SORULAR.md`'ye taşınacak.

**ILERLEME (2026-11-30 — F bölümü, adım 8, 9 ve 10):** SORULAR.md'de yeni yanıt yoktu (26–27 dahil), `veriler/` içinde yeni veri yoktu. Adım 8: 5 model için üretici kaynaklı şarj verisi (`f1bd21e`). Adım 9: `/araclar/:slug` detay sayfası (`0b82aab`). Adım 10: WebGL yedeği, tembel yükleme, gerektiğinde çizim, uyarlanır kalite, Lighthouse (`db88d56`). PR #5 açıklaması güncellendi. Önizleme: https://carge-way-git-arac-3d-fatihgndz03-6279s-projects.vercel.app/deneme/arac-3d (altta araç sayfaları listesi), ör. …/araclar/byd-atto-3. Sıradaki: kullanıcı onayları (aşağıdaki soru 28); adım 11 yalnızca 360 çekim gelirse.

**SORULAR — 28. Araç sayfaları (YENİ — 30 Kasım):**
- Önizlemede 5 araç sayfası var (BYD Atto 3, Renault Megane E-Tech, Hyundai Kona Electric, Togg T10X V2, Tesla Model Y). Değerler yalnızca üreticinin Türkiye sayfası / broşürü / kılavuzundan; kaynakta olmayan alan "Kaynakta yok". Togg ve Tesla'da çoğu alan boş (Togg sayfalarında batarya/AC yok; Tesla'nın teknik tablosu okunamadı). Bu modeller için elinizde üreticinin teknik broşürü (PDF) varsa `veriler/araclar/` klasörüne koyun.
- (a) Sayfalar bu hâliyle `/araclar` listesine bağlansın, noindex kalksın ve sitemap'e girsin mi? (b) Önce 3D'yi ve sayfayı biraz daha geliştireyim mi? Yanıt yoksa noindex kalır.
- Resmi video: üreticinin resmi YouTube kanalındaki video bağlantılarını yazarsanız eklerim (yalnızca tıklayınca yüklenir).
- Hangi modeller eklensin? (Yanıt yoksa kaynağı bulunabilen başka yaygın modellerle devam ederim.)

### 2026-12-01 — Adım 12: akışta otomatik kadraj
**Durum:** SORULAR.md'de yeni yanıt yok (26–28 dahil); `veriler/` içinde yeni veri yok (`arac-turlari/` yok → adım 11 bekliyor). 30 Kasım'ın ILERLEME/SORULAR notu bu çalışmada bilgisayardaki dosyalara taşındı. Plan adımları 1–10 bittiği için soru 28'deki "yanıt yoksa geliştirmeye devam" seçeneğiyle 12–14 eklendi.

**Sorun:** akış kamerası sabit uzaklık + sabit odak noktası kullanıyordu → ön soketli AC akışında OBC ve kablonun yarısı kadrajın solunda kalıyordu (adım 7 "bilinen kusur"), önden çekişte sürüş akışı da kenara taşıyordu; mobilde (390 px) her akışta parçalar kesiliyordu.

**Yapılan:** yeni `src/arac3d/kadraj.ts` → `kadrajHesapla(noktalar, yon, fov, alan)`: bakış yönü sabitken noktaların izdüşümü, ekranın boş bölgesine (üstte "Temsili görsel" etiketi, altta düğmeler, masaüstünde sağda bilgi kartı payı) sığacak en küçük uzaklık ikili aramayla bulunur; izdüşüm kutusu bölgenin ortasına gelecek şekilde hedef ekran düzleminde kaydırılır (4 yineleme). Noktalar: akıştaki parçaların kutu köşeleri (kablolar hariç — tüm araca yayıldıkları için), şarj cihazı (AC/DC) ya da tekerlekler (sürüş) ve akış eğrilerinden 17'şer örnek. `AKIS_KAMERA`'da yalnızca eğim kaldı; 4x4 için elle verilen ×1,3 ve mobil ×1,12 çarpanları kalktı. Patlatılmış görünümde en uzak mesafe 14 → 16.

**Denenen yaklaşımlar:**
1. *Sınırlayıcı küre* (r / sin(fov/2)): basit ama dikdörtgen ekranda fazla uzak — masaüstünde araç ~%30 küçülüyordu. Kullanılmadı.
2. *İzdüşüm + ikili arama, sabit yön* (seçilen, masaüstü): ön sağ AC'de OBC, kablo ve wallbox birlikte kadrajda; kart altında kalan bir şey yok.
3. *Dikey ekranda yön araması:* (2) mobilde her şeyi sığdırıyor ama araç enlemesine sığmaya çalıştığı için çok küçülüyordu (sahnenin üst %40'ı). Yatayda ±0,2/0,45/0,7 rad sapma × eğim +0/+0,25 adayları arasından en yakın uzaklığı veren seçiliyor; şarjda soket kameraya dönük olmayan adaylar eleniyor. Mobilde parçalar belirgin büyüdü, kesilme yok. Masaüstünde yön değiştirilmedi (kullanıcının alıştığı açı korunuyor).
**Bilinen sınır:** kablolar kadraj hesabında yok; önden çekişte öne giden kablonun ucu kenardan çıkabiliyor (bilerek: dahil edilince tüm sahne küçülüyordu).

**Kontroller:** typecheck, lint, build sorunsuz. Playwright (swiftshader, azaltılmış hareket) 1366 ve 390 px: ön sağ AC, ön sol DC, arka sol AC, 4x4 sürüş, önden çekiş sürüş — konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-01-adim12-once-on-sag-ac.webp` ↔ `…-sonra-on-sag-ac.webp`, `…-sonra-onden-cekis-surus.webp`, `…-once-mobil-dc.webp` ↔ `…-sonra-mobil-dc.webp`, `…-sonra-mobil-4x4.webp`.

### 2026-12-01 (2) — Adım 13: üç yeni model (kaynaklı)
**Yapılan:** `aracDetaylari.ts`'e BYD Seal, BYD Dolphin, Volvo EX30 eklendi (toplam 8). Hepsi `araclar.ts` kataloğunda zaten vardı. Sayfalar `/araclar/byd-seal`, `/araclar/byd-dolphin`, `/araclar/volvo-ex30` (noindex, listeden bağlantı yok; deneme sayfasının altındaki listede).
**Kaynaklar ve okunuş (1 Aralık 2026'da okundu):**
| Model | Kaynak | Alınan | Boş bırakılan (neden) |
|---|---|---|---|
| BYD Seal (Design) | BYD Türkiye teknik tablo PDF, düzenleme 21 Ocak 2026 | arkadan itiş; 61,4 kWsa; AC 11; DC 110; CCS2 | motor sayısı (yalnızca motor tipi — Atto 3 ile aynı kural), soket yeri. AWD Excellence (4x4, 82,5 kWsa, DC 150) notta |
| BYD Dolphin (Comfort) | BYD Türkiye teknik tablo PDF, düzenleme 27 Ocak 2026 | önden çekiş; 60,4 kWsa; AC 11; DC 110; CCS2 | motor sayısı, soket yeri |
| Volvo EX30 (P8 AWD) | Volvo Car Türkiye EX30 teknik özellikler sayfası (tarihsiz) | 4x4; 69 kWh (nominal — brüt/net alanı boş); AC 22 kW OBC; DC 175 kW (şarj süresi koşulu) | motor sayısı, soket türü/yeri. AC'nin standart/opsiyonel olduğu yazmıyor → notta |

**Denenen / bilerek yapılmayan:**
- Peugeot e-2008 (Türkiye broşürü Ocak 2025: 50/54 kWh, OBC "7,4/11 kW", DC 100 kW) eklenmedi: broşür donanım ↔ motor eşleşmesini vermiyor, AC süre satırları kendi içinde çelişkili, çekiş yazmıyor; ayrıca 2026 broşürü bulunamadı → güncelliği belirsiz.
- Hyundai IONIQ 5 eklenmedi: Türkiye sayfalarında AC/DC kW ve soket yok; bir sayfa "arkadan itişli ya da dört tekerlekten çekişli" derken performans sayfası yalnızca arkadan itiş anlatıyor (çelişki). Resmî Türkçe broşür PDF'i bu ortamdan açılamadı.
- PDF'ler bu ortamdan doğrudan indirilemedi (vekil sunucu engeli); BYD tabloları iki ayrı okumayla (biri yalnızca sütun eşleşmesini doğrulamak için) okundu, iki okuma aynı değerleri verdi. Seal tablosunda sütunlar düz metinde iç içe geçtiği için eşleşme dipnot ve alt bilgiyle ("160kW 61,4kWsa / 390kW 82,5kWsa AWD") doğrulandı — **yayına almadan önce PDF'e bir göz atılması önerilir** (SORULAR 29).
- Hiçbir modelde soket yeri üretici Türkiye kaynağında bulunamadı.
**Paket:** ana paket gzip 92,97 kB (değişmedi); tembel `aracDetaylari` parçası 14,8 → 16,7 kB.
**Kontroller:** typecheck, lint, build sorunsuz; tutarlılık denetimi (değeri olan her alan bir kaynağın `alanlar`'ında, notlar 3 dilde): 8 araç, 0 hata. Playwright: Seal 1366, Dolphin AZ 390, EX30 EN 390 ve TR 1366 — konsol hatası 0, taşma 0, `robots=noindex`, YouTube isteği 0. (Not: headless Chromium'da AZ tarih biçimi "2026 M01 27" görünüyor — test tarayıcısının sınırlı yerel veri paketinden; masaüstü Chrome'da "27 yanvar 2026" olmalı, gerçek cihazda bakılmalı.)
Ekran: `arac-3d-ekran/2026-12-01-adim13-volvo-ex30-masaustu.webp`, `…-byd-dolphin-mobil-az.webp`, `…-byd-seal-masaustu.webp`.

### 2026-12-01 (3) — Adım 14: seçimler adres çubuğunda
**Yapılan:** `Arac3dGorunum`'a `adresteSakla` özelliği (deneme ve araç sayfalarında açık). Görünüm adreste saklanıyor: `?gorunum=parcalar|ic`, `akis=surus|ac|dc`, `parca=<parça>`, deneme sayfasında ayrıca `cekis` + `soket` (yalnızca varsayılandan farklıysa). Yazarken `history.replaceState` (geri düğmesi geçmişi şişmez), başka parametreler (ör. `utm_*`) korunur, geçersiz değerler yok sayılıp adresten silinir. Açılışta sahne hazır olunca sırayla: parçaları aç → akışı başlat ya da parçayı seç; ya da kapıdan içeri gir. Araç sayfasında yerleşim kaynaktan geldiği için `cekis`/`soket` okunmuyor (adresle kaynaktaki yerleşim değiştirilemesin).
**Denenen:** önce sahne kurulurken tüm adımların tek seferde (geçişleri atlayarak) uygulanması düşünüldü; sahne yöntemleri geçiş sürerken (`odakta`) çağrıyı yok saydığı için kırılgandı → React tarafında `mod` değişimini izleyen sıralı geri yükleme seçildi (kullanıcı da geçişi görüyor).
**Kontroller:** typecheck, lint, build sorunsuz (ana paket gzip 92,96 kB). Playwright: etkileşim → adres (`?utm=x&gorunum=parcalar&akis=ac&cekis=on&soket=onSag`), yenile → aynı akış kartı + aynı yerleşim düğmeleri seçili, Esc → `akis` siliniyor; mobil 390 `?gorunum=parcalar&parca=obc` → OBC kartı açık, taşma 0; geçersiz değerler temizlendi; `/araclar/byd-seal?gorunum=ic&cekis=on` → iç mekân, `cekis` silindi. Konsol hatası 0.
Ekran: `arac-3d-ekran/2026-12-01-adim14-adresten-geri-yukleme.webp` (yenileme sonrası ön sağ soket + önden çekiş + AC akışı; adım 12 kadrajıyla OBC görünür).

**Sıradaki:** soru 28–29 yanıtları (yayına bağlama, video, modeller). Yanıt yoksa: kaynağı bulunabilen başka modeller (IONIQ 5 için resmî Türkçe broşür, Tesla teknik tablo), altbilgi kontrast düzeltmesi (`gelistirme`), adım 11 yalnızca 360 çekim gelirse.

### 2026-12-01 — ILERLEME / SORULAR notu (bilgisayara ulaşılamadı)
Çalışmanın başında bilgisayara ulaşıldı (30 Kasım kaydı ve yeni soru hazırlandı), ama sonunda bağlantı kesildi; aşağıdakiler bir sonraki çalışmada `ILERLEME.md` ve `SORULAR.md`'ye taşınacak (30 Kasım notu dahil — o da hâlâ yazılamadı).

**ILERLEME (2026-12-01 — F bölümü, adım 12, 13 ve 14):** SORULAR.md'de yeni yanıt yok (26–28 dahil), `veriler/` içinde yeni veri yok. Adım 12: akışta otomatik kadraj (`94b5d46`). Adım 13: BYD Seal, BYD Dolphin, Volvo EX30 kaynaklı sayfaları (`b26609e`). Adım 14: görünüm adreste saklanıyor (`6e99671`). PR #5 açıklaması güncellendi, Vercel önizlemesi başarılı. Önizleme: https://carge-way-git-arac-3d-fatihgndz03-6279s-projects.vercel.app/deneme/arac-3d?gorunum=parcalar&akis=ac&cekis=on&soket=onSag

**SORULAR — 28** (30 Kasım notundaki metin; model sayısı artık 8: + BYD Seal, BYD Dolphin, Volvo EX30).
**SORULAR — 29. 3D araç — yeni kadraj ve paylaşılabilir görünüm (YENİ — 1 Aralık):** (1) Ön sağ soket + AC şarjda kamera artık her şeyi sığdırıyor; telefonda yeterince büyük mü? (2) Yukarıdaki bağlantı doğrudan önden çekişli araçta AC animasyonunu açıyor — işe yarıyor mu? (3) BYD Seal değerleri PDF'ten okundu; sütunlar (Design ↔ AWD Excellence) düz metinde iç içe geçtiği için yayından önce sayfadaki kaynak bağlantısından PDF'e bir göz atılması önerilir.

### 2026-12-02 — Adım 15: araç sayfasından teklif formuna araç bilgisi
**Durum:** SORULAR.md'de yeni yanıt yok (26–29 dahil); `veriler/` içinde yeni veri yok (`arac-turlari/` yok). 30 Kasım ve 1 Aralık'ın ILERLEME/SORULAR notları bu çalışmanın başında bilgisayardaki dosyalara taşındı (soru 28 ve 29 eklendi).
**Neden:** iş modelinin geliri kurulum talepleri; araç sayfasından gelen ziyaretçinin aracını yeniden yazması gerekiyordu ve kurulumcu, aracın AC sınırını bilmeden wallbox önerisi yapıyordu.
**Yapılan:** araç sayfasındaki "Kurulum teklifi al" ve 3D kartlarındaki (OBC, soket, AC akışı) teklif bağlantıları `/sarj-unitesi-kurulumu?arac=<slug>` (dil öneki korunuyor). Form `arac` değeri `[a-z0-9-]` desenine uyuyorsa `aracDetaylari`'nı **yalnızca o durumda** tembel yükleyip araç adını (kullanıcı bir şey yazmadıysa) "Aracınız" alanına koyuyor; alanın altında "{ad} sayfasından geldiniz. Üretici kaynağına göre bu araç AC ile en fazla {kw} şarj olur…" ipucu (AC kaynakta yoksa yalnızca "… sayfasından geldiniz; isterseniz değiştirebilirsiniz"). Alan düzenlenebilir; kayda yine yalnızca mevcut `arac_modeli` sütunu gidiyor → **migration gerekmiyor**. Bilinmeyen/geçersiz slug yok sayılıyor. TR/EN/AZ.
**Denenen:** (1) yardımcı işlevi `InstallCta.tsx`'ten dışa aktarmak → lint uyarısı (react-refresh: bileşen dosyasından işlev dışa aktarımı) → bağlantı araç sayfasında kuruluyor. (2) Araç adını `araclar.ts` kataloğundan çözmek düşünüldü; slug'lar yalnızca `aracDetaylari`'nda olduğu için tembel içe aktarma seçildi (ana sayfa/form paketi büyümüyor; araç sayfasından gelindiğinde parça zaten önbellekte).
**Kontroller:** typecheck, lint, build sorunsuz (sitemap 25). Playwright (test derlemesi sahte Supabase adresiyle — form açık görünsün diye; gönderim yapılmadı): TR 1366 ve AZ 390 → araç sayfası düğmesi `?arac=byd-atto-3`, formda "BYD Atto 3" + 11 kW ipucu; bilinmeyen slug → alan boş; konsol hatası 0, taşma 0.
Ekran: `arac-3d-ekran/2026-12-02-adim15-form-onceden-dolu-mobil-az.webp`, `…-masaustu.webp`.

### 2026-12-02 (2) — Adım 16: akış kartlarında aracın kaynaklı değerleri
**Yapılan:** `Arac3dGorunum`'a `akisEki` özelliği. Araç sayfasında akış kartının adımlarının altında yeşil çerçeveli kutu: AC → "{ad}, üretici kaynağına göre AC ile en fazla {kw} şarj olur. Daha güçlü bir wallbox bu sınırı aşmaz."; DC → "… DC ile en fazla {kw} … Bu en yüksek değerdir; batarya doldukça ve istasyona göre güç düşer."; sürüş → kaynakta çekiş/motor sayısı varsa o. Altında o alanı veren kaynağın adı. Kaynakta değer yoksa o akışta kutu yok (ör. Tesla'da hiç yok, Togg'da yalnızca DC). Deneme sayfası değişmedi. Uzun metinler tembel `DETAY_METINLERI`'nde (ana paket +0 kB).
**Bu adımda yakalanan iki doğruluk sorunu (düzeltildi):**
1. Araç sayfası çekiş alanı 3D varyant adlarını kullanıyordu → Volvo EX30 için "Çift motor (4x4)" yazıyordu; oysa kaynakta motor sayısı yok (bilerek boş). Araç verisi için ayrı etiketler: `aracDetay.cekisAdlari` ("Dört tekerlekten çekiş (4x4)" / "All-wheel drive (AWD)" / "Tam ötürücü (4x4)"); 3D düğmeleri eski adları korudu.
2. Sayfa başlığı ve yeni kutular katalog adını kullanıyordu: "Togg T10X V2 **RWD**" (çekiş kaynakta yok) ve "Volvo EX30 **Twin**". `gorunenModel` alanı + `aracAdi()` → "Togg T10X V2", "Volvo EX30" (başlık, kutular, teklif formu, deneme listesi). Togg notu buna göre güncellendi.
**Denenen:** (a) değeri kartın başlığına eklemek ("AC şarj — en fazla 11 kW") → başlık iki satıra taşıyordu ve kaynak gösterilemiyordu; (b) kartın altına ayrı bir bölüm → mobilde karttan kopuk duruyordu; (c) adımların altında çerçeveli kutu + kaynak satırı → seçildi.
**Kontroller:** typecheck, lint, build sorunsuz (ana paket gzip 93,29 kB; adım 15–16 metinleri dahil +0,3 kB). Playwright (swiftshader): Volvo AC + sürüş 1366 ve 390, Togg EN DC 1366, Tesla AC (kutu yok), BYD DC 390, Renault AZ AC 390 ("7.4 / 22 kW (komplektasiyaya görə)"), deneme sayfası 1366/390 (kutu yok, teklif bağlantısı parametresiz) — konsol hatası 0, taşma 0; kart içindeki AC teklif bağlantısı `?arac=<slug>`.
Ekran: `arac-3d-ekran/2026-12-02-adim16-volvo-ex30-ac-masaustu.webp`, `…-byd-atto-3-dc-mobil.webp`.


### 2026-12-02 (3) — Adım 17: Kia EV6 ve Renault Scenic E-Tech (kaynaklı)
**Durum:** SORULAR.md'de yeni yanıt yok (26–30 dahil); `veriler/` içinde yeni veri yok (`arac-turlari/`, `araclar/` yok). Bu çalışmanın başında `gelistirme`'ye altbilgi kontrast düzeltmesi (`8370cdf`; telif ve sorumluluk satırları gray-500/600 → gray-400, adım 10'daki Lighthouse uyarısı) gönderildi ve `arac-3d`'ye alındı.
**Yapılan:** `aracDetaylari.ts`'e iki model (toplam 10), ikisi de `araclar.ts` kataloğunda vardı. `/araclar/kia-ev6`, `/araclar/renault-scenic-e-tech` (noindex, sitemap'te yok).
| Model | Kaynak | Alınan | Boş bırakılan (neden) |
|---|---|---|---|
| Kia EV6 | Kia Türkiye "Yeni EV6" teknik özellikler sayfası (tarihsiz) | arkadan itiş (tek sürüm adı "Elegance RWD"); 63 kWh; AC 11 (şarj süresi koşulu "AC 11 kW (3 faz)"); DC 195 ("Maksimum şarj gücü (kW)") | motor sayısı (yalnızca motor tipi PMSM), brüt/net, soket türü ve yeri. Katalogdaki "GT-Line" sayfada yok → `gorunenModel: "EV6"` |
| Renault Scenic E-Tech | Renault Türkiye teknik broşür (EV87 220 hp, esprit Alpine), "Nisan 2026" | net 87 kWh; AC 11; DC 150 ("maksimum şarj gücü", 20°C koşulu) | çekiş, motor sayısı, soket türü ve yeri (broşürde geçmiyor) |
**Okuma:** her kaynak iki ayrı okumayla (biri yalnızca satırları kelimesi kelimesine listeleme) okundu; iki okuma aynı değerleri verdi.
**Denenen / bilerek yapılmayan:**
- Kia EV9 eklenmedi: Türkiye sayfasında iki sütun (Prestige RWD / GT-Line AWD) var, batarya/şarj tablosunda değerler yalnızca bir sütunda görünüyor; hangi sürüme ait olduğu metinden kesinleşmedi.
- VW ID.4 için aramada Türkiye kaynağı çıkmadı (yalnızca küresel basın sitesi ve üçüncü taraf veritabanları) → kural gereği eklenmedi.
- Scenic broşüründe tarih yalnızca ay ("Nisan 2026"): `tarih` alanı artık `YYYY-AA` de kabul ediyor; sayfada "Belge tarihi: Nisan 2026" / "April 2026" (gün uydurulmuyor).
**Kontroller:** typecheck, lint, build sorunsuz (ana paket gzip 93,28 kB, değişmedi; tembel `aracDetaylari` 6,25 kB gzip). Playwright: Kia TR 1366/390, Scenic EN/AZ 1366/390, Kia DC akışı mobil, Scenic AC akışı masaüstü (swiftshader) — konsol hatası 0, taşma 0; akış kutusunda kaynaklı değer ve kaynak adı görünüyor. (AZ tarih biçimi headless Chromium'da yine "2026 M04" — bilinen test tarayıcısı sınırı.)
Ekran: `arac-3d-ekran/2026-12-02-adim17-renault-scenic-ac-masaustu.webp`, `…-kia-ev6-dc-mobil.webp`.

### 2026-12-02 (4) — Adım 18: kaynaklı araçların karşılaştırma tablosu
**Neden:** 10 araç sayfası oldu; deneme sayfasındaki ad düğmeleri araçlar arasındaki farkı (ör. AC sınırı → hangi wallbox) göstermiyordu. Soru 28'deki "yayına bağlansın mı" kararı için de tüm kaynaklı değerleri tek bakışta görmek işe yarar.
**Yapılan:** `src/components/AracKarsilastirma.tsx` (deneme sayfasında ad listesinin yerine). Sütunlar: araç (sayfaya bağlantı), çekiş, batarya, AC en fazla, DC en fazla. Başlığa basınca sıralanır (sayılar önce azalan, ad önce artan; ikinci basış ters); kaynakta olmayan değer "—" + ekran okuyucuya "Kaynakta yok", sıralamada her iki yönde en sonda. AC'si donanıma göre değişen araç (Megane 7,4 / 22) en yüksek değere göre sıralanır. `aria-sort`, satır başlığı `th scope="row"`. Telefonda tablo kendi kutusunda yatay kayar, araç adı solda sabit. Yalnızca `aracDetaylari.ts`'deki kaynaklı değerler — yeni veri yok. TR/EN/AZ.
**Denenen / yakalanan:**
1. Başlık hücresi önce iç bileşen (`<Baslik/>`) olarak yazıldı → her çizimde yeni bileşen türü oluştuğu için sıralayınca düğme yeniden takılıyor ve klavye odağı kayboluyordu → JSX döndüren işleve çevrildi; Playwright'ta tıklama sonrası odak aynı düğmede.
2. Mobilde sayfa 111 px yatay taşıyordu, oysa tablo `overflow-x-auto` kutusundaydı: `sr-only` metinler `position:absolute` olduğu ve kutu konumlandırılmış olmadığı için kaydırma kutusunun dışına çıkıp sayfayı genişletiyordu → kutuya `relative`. (Sitenin başka yerlerinde kaydırma kutusu + `sr-only` birlikte kullanılırsa aynı tuzak.)
3. Telefonda "60,48 kWh" ve "7,4 / 22 kW" iki satıra kırılıyordu → sayı hücrelerine `whitespace-nowrap`; kaydırırken hangi satırın hangi araç olduğu kayboluyordu → ilk sütun `sticky`.
**Kontroller:** typecheck, lint, build sorunsuz. Playwright: TR 1366, TR 390, AZ 390 — DC'ye göre azalan sıralama doğru (Kia 195 → … → kaynakta yok olanlar sonda), `aria-sort="descending"`, odak korunuyor, konsol hatası 0, taşma 0.
Ekran: `arac-3d-ekran/2026-12-02-adim18-karsilastirma-masaustu.webp`, `…-mobil-az.webp` (sağa kaydırılmış, ad sütunu sabit).
**Fark edilen → düzeltildi (ayrı commit):** Tesla satırı katalog adını ("Model Y Long Range") gösteriyordu; tek kaynak tüm Model Y'leri kapsayan Türkçe kullanıcı kılavuzu ve "Long Range" geçmiyor → adım 16 kuralıyla `gorunenModel: "Model Y"` (başlık, tablo, akış kutuları, teklif formu). Diğer 9 araçta görünen ad kaynakla uyumlu.

### 2026-12-02 — ILERLEME / SORULAR notu (bilgisayara ulaşılamadı)
Çalışmanın başında bilgisayardaki dosyalar okundu, sonunda bağlantı kesildi; aşağıdakiler bir sonraki çalışmada `ILERLEME.md` ve `SORULAR.md`'ye taşınacak. (Bilgisayardaki `ILERLEME.md`'de 15–16. adımların kaydı da yok — o da bu notla birlikte eklenecek.)

**ILERLEME (2026-12-02 — F bölümü, adım 15–18 + altbilgi kontrastı):** SORULAR'da yeni yanıt yok (26–30), `veriler/`'de yeni veri yok. Adım 15 (`db5bf87`) teklif formu araç adıyla; adım 16 (`e4e3e5d`) akış kartlarında kaynaklı değer; altbilgi kontrastı `gelistirme`'de (`8370cdf`, PR #4 güncellendi); adım 17 (`dc46afd`) Kia EV6 + Renault Scenic E-Tech (toplam 10 araç); adım 18 (`7234e14`) deneme sayfasında sıralanabilir karşılaştırma tablosu; Tesla adı "Model Y" (`c03701f`). PR #5 açıklaması güncellendi. Önizleme: https://carge-way-git-arac-3d-fatihgndz03-6279s-projects.vercel.app/deneme/arac-3d . Sıradaki: soru 28–31 yanıtları; yoksa yeni kaynaklı modeller (Kia EV9 netleşirse, Toyota bZ4X, Mercedes EQB).

**SORULAR — 31. Araç karşılaştırma tablosu ve iki yeni araç (YENİ — 2 Aralık, akşam):** (1) Deneme sayfasının altındaki 10 araçlık karşılaştırma tablosu, araçlar yayına bağlanırsa `/araclar`'a da konsun mu? (2) Kia EV6'nın Türkiye sayfası yalnızca "Elegance RWD"yi gösterdiği için katalogdaki "GT-Line" sayfada "Kia EV6" olarak geçiyor — uygun mu? (3) Tesla sayfasının adı "Model Y" oldu (kaynakta "Long Range" yok); `/araclar` listesindeki eski katalog adları da düzeltilsin mi?

### 2026-12-03 — Adım 19: şarj soketinin pimleri (Tip 2 + CCS2)
**Durum:** SORULAR.md'de yeni yanıt yok (26–30); `veriler/` içinde yeni veri yok (`arac-turlari/`, `araclar/` yok). 2 Aralık'ın ILERLEME/SORULAR notu bu çalışmanın başında bilgisayardaki dosyalara taşındı (soru 31 eklendi).
**Neden:** soket kartı "genel çizim, pim dizilimini göstermez" diyordu; AC ve DC şarj arasındaki farkın en somut yeri soketin hangi pimlerinin kullanıldığı. Ziyaretçinin wallbox/istasyon kablosunu tanıması da kurulum talebine yardımcı.
**Kaynak (satır düzeni):** Wikipedia "Type 2 connector" (IEC 62196-2): yedi temas — üst sırada iki küçük sinyal pimi (PP, CP), ortada üç pim (ortadaki koruyucu toprak, yanlardakiler güç), altta iki güç pimi; CCS Combo 2 tabanda iki ek DC pimi ekler. Kaynakta L1/L2/L3/N ve DC+/DC−'nin sol/sağ yeri yok → çizimde pimler **grup olarak** renklendirildi, tek tek etiketlenmedi; kartta bu açıkça yazıyor.
**Yapılan:**
- 3D soket (`bilesenler.ts → soket`): üstü düz kesilmiş Tip 2 ağzı + altında yuvarlak köşeli DC bölümü (ExtrudeGeometry, pembe parça renginde çerçeve), 7 + 2 pim satır düzeninde; ölçüler temsili.
- `SoketPimleri.tsx` (SVG + lejant): soket kartında tüm gruplar renkli; AC akış kartında AC güç (sarı) + PE + sinyal, DC kartında DC güç (yeşil) + PE + sinyal; kullanılmayan grup soluk ve ekran okuyucuya "bu şarjda kullanılmaz". Notlar: tek fazlıda yalnızca bir faz + nötr; DC'de AC pimleri boşta. Kart içi `relative` (adım 18'deki sr-only taşma tuzağı). Metinler `parcaBilgileri.ts`'de TR/EN/AZ; soket kartının "pim dizilimini göstermez" maddesi güncellendi.
**Denenen:**
1. Pimleri 3D'de akış sırasında akım renginde parlatmak → yazıldı, ama AC/DC akışında şarj cihazının fişi soketin içinde, pimler hiç görünmüyor (yakın kırpımda doğrulandı) → kaldırıldı.
2. Akış başında kamerayı sokete yaklaştırmak → adım 12'deki "tüm akış kadraja sığsın" kuralını bozuyor; denenmedi.
3. Karttaki 2D şema + doğru biçimli 3D soket → seçildi. Şema önce soket kartının sonundaydı; masaüstünde kartın kaydırma alanının dışında kalıyordu → özetin hemen altına alındı.
**Kontroller:** typecheck, lint, build sorunsuz. Ana paket gzip 93,58 kB (değişmedi; şema tembel `Arac3dGorunum` parçasında), 3D parçası 170,5 kB. Playwright (swiftshader): soket kartı TR 1366 / TR 390 / EN 390, AC akışı TR 1366, DC akışı TR 390 ve 1366, araç sayfası AZ 390 AC (BYD Atto 3) — konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-03-adim19-soket-karti-masaustu.webp`, `…-dc-pimleri-mobil.webp`, `…-ac-pimleri-mobil-az.webp`.

### 2026-12-03 (2) — Adım 20: Hyundai IONIQ 6 (kaynaklı)
**Aranan:** Toyota bZ4X, Mercedes EQB, BMW i4 için Türkiye kaynağı → aramada yalnızca yabancı pazar sayfaları (İngiltere, Tayland, Endonezya vb.) ve üçüncü taraf veritabanları çıktı → kural gereği eklenmedi. IONIQ 5'in Hyundai Türkiye dosya sayfası bu çalışmada okunamadı (erişim izni zaman aşımı) → sonraki çalışmaya.
**Yapılan:** `/araclar/hyundai-ioniq-6` (noindex, sitemap'te yok; katalogdaki "Ioniq 6"; görünen ad üreticinin yazımıyla "IONIQ 6").
| Alan | Değer | Kaynak |
|---|---|---|
| Batarya | 84 kWh (brüt/net yazmıyor) | Broşür, "84 kWh Batarya" sütunu, "Temmuz 2026" |
| AC | 11 kW | Broşür, "Dâhili AC Şarj (OBC) Gücü (kW)" (iki sütunda tek değer) |
| Çekiş | arkadan itiş | Menzil ve şarj sayfası ("arkadan itişli ve 84 kWh uzun menzilli bataryaya sahip versiyonuyla"); broşürde yalnızca "4x2" |
| DC | boş | Broşürde yalnızca "DC 50 kW / DC 350 kW Hızlı Şarj (%10-%80)" süre satırları: bunlar istasyon gücü, aracın en yüksek DC gücü değil |
| Motor sayısı, soket | boş | İki kaynakta da yok |
**Okuma:** broşür iki ayrı okumayla (biri yalnızca satırları kelimesi kelimesine kopyalama) okundu; değerler aynı. Kabuktan PDF indirme proxy'de engelli (403), okuma WebFetch ile.
**Denenen / bilerek yapılmayan:** 63 kWh sütununu ayrı bir sayfa yapmak → aynı kaynak, iki ayrı sayfa listeyi kalabalıklaştırır; not alanında belirtildi. "DC 350 kW"ı aracın DC değeri saymak → reddedildi (Volvo/Togg'da değer aracın kendi şarj koşuluydu; burada istasyon sınıfı).
**Kontroller:** typecheck, lint, build sorunsuz (sitemap 25, ana paket gzip 93,57 kB; tembel `aracDetaylari` 6,88 kB). Playwright: TR 1366, EN 390 araç sayfası (noindex, taşma 0, konsol hatası 0), deneme sayfası karşılaştırma tablosunda IONIQ 6 satırı (DC "—", sıralamada sonda).
Ekran: `arac-3d-ekran/2026-12-03-adim20-ioniq6-masaustu.webp`, `…-mobil-en.webp`.


### 2026-12-04 — Adım 21: Hyundai IONIQ 5 (kaynaklı)
**Durum:** SORULAR.md'de yeni yanıt yok (26–31); `veriler/` içinde yeni veri yok (`arac-turlari/` yok). 3 Aralık'ın ILERLEME kaydı bilgisayardaki dosyaya bu çalışmada eklendi.
**Kaynak:** Hyundai Türkiye'nin Türkçe IONIQ 5 broşürü (`dmassets.hyundai.com/.../ioniq5-digital-brosur`, künyede "Haziran 2025"). İki ayrı okuma (biri yalnızca satırları kelimesi kelimesine kopyalama) aynı değerleri verdi.
| Alan | Değer | Broşürdeki satır |
|---|---|---|
| Batarya | 84 kWh (brüt/net yazmıyor) | "Lityum İyon Batarya Kapasitesi (kWh) 63 84" — katalogdaki "Long Range" = 84 kWh sütunu |
| AC | 11 kW | "Dahili AC Şarj (OBC) Gücü (kW) 11 11" |
| Çekiş | arkadan itiş | "Çekiş Sistemi 4x2 (Arkadan İtişli)"; broşürde "4x4 / HTRAC / dört tekerlekten / çift motor" geçmiyor |
| DC | boş | Yalnızca "DC 50 kW / DC 350 kW Hızlı Şarj (%10-%80)" süre satırları — istasyon gücü (IONIQ 6 ile aynı kural) |
| Motor sayısı, soket, yeri | boş | Broşürde yok ("Motor Tipi … PMSM" sayı değil) |
**Önceki engel çözüldü:** 1 Aralık'ta IONIQ 5 web sayfalarında çekiş çelişkiliydi; broşür (teknik tablo) tek ve açık değer veriyor, bu yüzden kaynak olarak yalnızca broşür kullanıldı. Görünen ad "IONIQ 5" ("Long Range" broşürde yok).
**Not (sonraki adım için):** broşürde üreticinin "Şarj Süresi - AC" satırı da var (84 kWh: 7 sa 35 dk; başlangıç/bitiş yüzdesi yazmıyor) → başka alanlara taşınmadı.
**Kontroller:** typecheck, lint, build sorunsuz (sitemap 25 — araç sayfaları sitemap'te yok). Playwright: TR 1366 ve AZ 390 araç sayfası (noindex, konsol hatası 0, taşma 0), 3D sahne çiziliyor (arkadan itiş yerleşimi), deneme sayfası tablosunda IONIQ 5 satırı.
Ekran: `arac-3d-ekran/2026-12-04-adim21-ioniq5-masaustu.webp`, `…-mobil-az.webp`.

### 2026-12-04 (2) — Adım 22: yaklaşık ev şarjı süresi
**Neden:** ziyaretçinin wallbox kararındaki en somut soru "evde kaç saatte dolar?". İki kaynaklı değer (batarya kWh, en yüksek AC kW) olan 11 araçta (Tesla hariç) bu, yeni veri üretmeden basit bir hesapla gösterilebilir; teklif çağrısına da bağlanır.
**Yapılan:** `src/components/SarjSuresi.tsx` (yalnızca tembel araç sayfasında; ana paket gzip 93,57 kB değişmedi). Süre ≈ batarya × (hedef − başlangıç) ÷ AC gücü, 5 dakikaya yuvarlanır; formül kutuda açıkça yazılı. Başlangıç / hedef kaydırıcıları (%5 adım, aralarında en az %5), donanıma göre birden fazla AC değeri varsa (Megane 7,4 / 22) seçim düğmeleri. Notlar: kayıplar/sıcaklık/şarj yönetimi dahil değil (gerçek süre daha uzun); kapasitenin brüt/net durumu kaynağa göre (net / brüt / yazmıyor); bağlantı bu gücü vermezse süre uzar. "Bu güç için kurulum teklifi al" → `?arac=` ile teklif formu. TR/EN/AZ; yüzde TR/AZ'de "%80", EN'de "80%".
**Denenen / bilerek yapılmayan:**
1. 3,7 / 7,4 / 11 / 22 kW wallbox seçenekleri ve "araç ile wallbox'tan küçüğü" hesabı → reddedildi: üç fazlı OBC'li bir araç tek fazlı 7,4 kW wallbox'ta çoğu zaman 7,4 kW alamaz, tek fazlı OBC'li araç da 11 kW (üç faz 16 A) wallbox'ta 11 kW'ın çok altında kalır; aracın tek faz / faz başı akım sınırı kaynaklarda yok → yanlış süre göstermemek için yalnızca aracın kendi AC sınırı. Bu durum sayfadaki notta yazıyor.
2. Kayıp için sabit bir yüzde (ör. %10) eklemek → kaynaksız sayı olurdu; yerine "gerçek süre genellikle biraz daha uzun" notu.
3. Sağlama: IONIQ 5 broşüründe üreticinin "Şarj Süresi - AC" satırı 84 kWh için 7 sa 35 dk; bizim hesap %0→%100 için ≈ 7 sa 40 dk — tutarlı.
**Yakalanan:** EN'de yüzde "%90" görünüyordu → dile göre biçim. AZ'de "donanıma görə" yerine "komplektasiyaya görə".
**Kontroller:** typecheck, lint, build sorunsuz. Playwright: Megane TR 1366 (7,4 kW seçilince %10→%80 ≈ 5 sa 40 dk; 42 kWh ÷ 7,4 kW = 5,68 sa), IONIQ 5 EN 390 (başlangıç %90'a çekilince hedef otomatik %95, ≈ 25 dk), Megane AZ 390 — konsol hatası 0, taşma 0. (Headless Chromium'da AZ sayı biçimi "7.4" görünüyor; tarayıcının az yerel verisi eksikliği, sitenin geri kalanında da aynı.)
Ekran: `arac-3d-ekran/2026-12-04-adim22-sarj-suresi-masaustu.webp`, `…-mobil-en.webp`.

### 2026-12-04 (3) — Adım 23: şarjda batarya doluluk şeridi
**Neden:** AC/DC akışlarında enerji bataryaya "giriyordu" ama bataryada hiçbir şey değişmiyordu; ziyaretçi şarjın sonucunu (doluluğun artması) ve AC/DC farkını görmüyordu.
**Yapılan:** `bilesenler.ts → dolumGoster(oran)`: 11 modülün (hücreleri açık örnek modül hariç) üstünde parlak yeşil şerit, modülün uzun kenarı boyunca büyür; şarj sırasında modül üstleri koyulaşır ki şerit seçilsin, akış bitince eski renk geri gelir. `sahne.ts`: AC 8 sn, DC 3,2 sn'lik döngüde %10 → %80; DC "ease-out" (sona doğru yavaşlar — kartta zaten yazan "batarya doldukça güç düşer"), AC düz. `prefers-reduced-motion` → şerit %80'de sabit. Sürüş akışında gizli. AC/DC kartlarının notuna (TR/EN/AZ) şeridin anlamı eklendi: "modüller aynı anda dolar; hız temsilidir". Yeni sayı / iddia yok; süreler görsel.
**Denenen:**
1. Modülleri sırayla (biri dolunca öbürü) yakmak → düşünüldü, yazılmadı: paketteki modüller birbirine bağlı ve birlikte şarj olur; sırayla dolma yanlış bir fikir verirdi → hepsi aynı oranda.
2. Şerit kısa kenar boyunca büyüyordu → genişleyen bir bant gibi okunuyordu; uzun kenar boyunca (pil simgesi gibi) çevrildi (ekran görüntüleriyle karşılaştırıldı).
3. Mevcut yeşil modül üstüne yeşil şerit → seçilmiyordu; şarj sırasında üstler koyulaştırıldı (paylaşılan `modulUst` malzemesi yalnızca modül üstlerinde, "soluk" vurgu yöntemi bataryayı korunan parça saydığı için çakışma yok).
**Kontroller:** typecheck, lint, build sorunsuz; ana paket gzip 93,57 kB (değişmedi), 3D parçası tembel. Playwright (swiftshader): `?gorunum=parcalar&akis=ac` 1366 ve `akis=dc` 390, iki ayrı anda ekran görüntüsü (şerit uzunluğu değişiyor) — konsol hatası 0, taşma 0.
Ekran: `arac-3d-ekran/2026-12-04-adim23-ac-dolum-masaustu.webp`, `…-dc-dolum-mobil.webp`.

### 2026-12-05 — Adım 24: geri kazanım (rejeneratif frenleme) akışı
**Durum:** SORULAR.md'de yeni yanıt yok (26–32); `veriler/` içinde yeni veri yok (`arac-turlari/`, `araclar/` yok).
**Neden:** sürüş kartının 4. maddesi geri kazanımdan söz ediyordu ama sahnede gösterilmiyordu; elektrikli aracın en çok merak edilen farklarından biri ve şarj/menzil konusuna bağlanıyor.
**Yapılan:** `AkisTuru`'na `geri` eklendi. Yollar sürüşteki kabloların ters çevrilmiş eğrileri (motor → inverter sarı/AC, inverter → batarya yeşil/DC); çift motorda iki aks birden. Vurgu motorda (enerjinin kaynağı). 4,5 sn'lik döngüde rotor ve tekerlekler sürüş hızından %20'sine yavaşlar, batarya şeridi %50 → %56 yükselir, döngü başa sarar; `prefers-reduced-motion` → şerit sabit. Kamera/kadraj sürüşle aynı. "Nasıl çalışır?" düğmesi (♻ simgesi) ve 4 adımlı kart (TR/EN/AZ); `?akis=geri` adresle açılır. Yeni sayı/iddia yok: kartta "temsili; araca, hıza ve yola göre değişir, harcananın tamamı geri alınamaz" notu.
**Değerlendirilen / bilerek yapılmayan** (bunlar tasarım gerekçesidir, ayrı ayrı kodlanıp denenmedi):
1. Geri kazanımı ayrı düğme yerine sürüş akışının ikinci evresi yapmak (hızlan → yavaşla) → tek kart iki ayrı yönü anlatırken hangi anın hangi maddeye ait olduğu belirsizleşirdi; ayrı düğme adreste de paylaşılabiliyor.
2. Döngüde tekerleklerin tamamen durması → durup başa sarması sıçrama gibi okunurdu; %20'ye kadar yavaşlama seçildi.
3. Şeridi %10'dan başlatmak (şarj akışlarıyla aynı) → geri kazanım küçük bir katkıdır; büyük artış yanıltıcı olurdu → %50 → %56 dar aralık.
4. Simge olarak "RotateCcw" → aynı simge "Görünümü sıfırla"da kullanılıyor; karışmasın diye "Recycle".
**Not:** sürüş akışında araç uç kablolarının kadraj dışına taşması adım 12'deki tasarım gereği (kablolar tüm araca yayıldığı için kadraj hesabına alınmıyor); akış parçaları ekranda.
**Kontroller:** typecheck, lint, build sorunsuz (sitemap 25; ana paket gzip 93,60 kB, +0,03 kB düğme adları; 3D parçası tembel 171,05 kB). Playwright (swiftshader): 1366 arkadan itiş ve 4x4, 390 önden çekiş ve AZ (düğmeler iki satıra sarılıyor, taşma yok); adresle açma ve düğmeyle açma, akışlar arası geçiş — konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-05-adim24-geri-kazanim-4x4-masaustu.webp`, `…-mobil-az.webp`.

### 2026-12-05 (2) — Adım 25: soğutma sıvısı akışı
**Neden:** DC kartı "güç bataryanın sıcaklığına göre ayarlanır", soğutma parça kartı "DC hızlı şarjda şarj gücünü etkiler" diyordu ama akışlarda soğutma hattı soluk ve hareketsizdi; hızlı şarj ile ısı arasındaki bağ görünmüyordu.
**Yapılan:** `akis.ts`: üçüncü akım türü `sogutma` (camgöbeği #22d3ee, soğutma parçasının mevcut rengi). Elektrikten ayrı okunsun diye işaretler %70 boyutta, yarı yoğunlukta ve %40 hızda (görsel çarpanlar). `bilesenler.ts`: mevcut soğutma eğrileri (radyatör → pompa → batarya altı → inverter(ler) → radyatör, yönleri zaten döngü sırasında) sürüş, geri kazanım ve DC akışlarına eklendi; bu akışlarda soğutma parçası soluklaştırılmıyor. Kadraj soğutma yollarını hesaba katmıyor (radyatör aracın ön ucunda; kadrajı büyütürdü). Kartta üçüncü lejant: "Soğutma sıvısı (ısıyı radyatöre taşır)" (TR/EN/AZ). Yeni sayı/iddia yok.
**Değerlendirilen / bilerek yapılmayan:**
1. Soğutmayı elektrikle aynı boyut ve hızda göstermek → denenmedi, baştan ayrıldı: kablo ve soğutma hatları batarya → inverter arasında yan yana geçiyor; renk tek başına ayrımı taşımasın diye boyut/hız farkı da eklendi.
2. AC şarjda da göstermek → reddedildi: yavaş AC şarjda soğutma ihtiyacı genellikle düşüktür, ama "hiç çalışmaz" da denemez; AC'de göstermeyip kartta bir iddia da yazmamak en güvenlisi. DC ile karşılaştırınca fark kendiliğinden okunuyor.
3. Soğutma yollarını kadraja almak → radyatör aracın ön ucunda olduğundan arka soketli DC görünümünde kamera aracın tamamını sığdırmak için uzaklaşırdı (şarj cihazı ve soket küçülür) → kadraj dışı bırakıldı (kablolarla aynı kural); hatlar kenardan taşabilir, akış parçaları ekranda.
**Kontroller:** typecheck, lint, build sorunsuz (sitemap 25; 3D parçası tembel gzip 171,16 kB, +0,11 kB). Playwright (swiftshader): DC 1366 arka sol soket, sürüş 1366 önden çekiş, DC 390 ön sağ soket; AC'de lejant iki öğe — konsol hatası 0, taşma 0.
Ekran: `arac-3d-ekran/2026-12-05-adim25-sogutma-dc-masaustu.webp`, `…-sogutma-surus-onden-cekis.webp`, `…-sogutma-dc-mobil.webp`.

### 2026-12-05 (3) — Adım 26: adım adım anlatım
**Durum:** SORULAR.md'de yeni yanıt yok (22–33); `veriler/` içinde yeni veri yok.
**Neden:** akış kartlarında 4 madde var ama sahnede hepsi aynı anda oynuyordu; "akım soketten OBC'ye gider" maddesini okuyan ziyaretçi sahnede hangi parçanın OBC olduğunu, hangi ışıkların o maddeye ait olduğunu ayıramıyordu.
**Yapılan:** `bilesenler.ts`: her akış yoluna `bolum` etiketi (sarj, soketObc, obcBat, soketBat, batInv, invMotor, sogutma). `akis.ts`: `vurgula(bolumler)` — seçili bölümdeki işaretler tam boy, diğerleri %38 boyda (şerit yönteminde saydamlık). `sahne.ts`: `AKIS_ADIMLARI` tablosu (her akışın 4 maddesi → parçalar + yollar) ve `akisAdimi(i)`; vurgu mevcut "soluk" yöntemiyle; kamera yerinde kalır. Kart: maddeler düğme (`aria-pressed`), seçili madde yeşil çerçeveli; "Adım adım izle / Duraklat" (4,5 sn'de bir ilerler, sondan başa sarar) ve "Tüm akışı göster". Mobilde kart sahnenin altında kaldığı için seçili madde sahnenin altında 2 satırlık yazı olarak da görünüyor; "Adım adım izle"ye basınca sayfa sahneye kayar. Masaüstünde kart kendi içinde kayıyorsa seçili madde görünür alana gelir (sayfa kaydırılmaz). Adres: `?akis=ac&adim=2`. Yeni sayı / iddia yok; metinler mevcut kart maddeleri.
**Değerlendirilen / denenen:**
1. Otomatik ilerlemenin akış açılınca kendiliğinden başlaması → reddedildi: kartı okurken vurgu değişmesi dikkat dağıtıyor; varsayılan "tüm akış", ilerleme isteğe bağlı.
2. Her maddede kameranın o parçaya gitmesi → yapılmadı: 4,5 sn'de bir kamera hareketi baş döndürücü ve kadraj (adım 12) zaten akış parçalarının hepsini gösteriyor; yalnızca vurgu değişiyor.
3. Vurgulanmayan yolların işaretlerini tamamen gizlemek ↔ küçültmek → küçültme seçildi: akışın bütünü (nereden gelip nereye gittiği) kaybolmuyor.
4. Mobilde sahne içi yazı 3 satır → "Aracı birleştir" düğmesiyle çakıştı (ekran görüntüsü); 2 satıra kırpıldı, kırpma iç öğede (dolgu alanında 3. satır ucu görünüyordu).
**Bilinen sınır:** telefonda arkadan itişli sürüş / geri kazanımda motor kadrajın kenarında küçük kalıyor (kadraj tüm tekerlekleri sığdırıyor) — sonraki adım adayı.
**Kontroller:** typecheck, lint, build sorunsuz (sitemap 25; ana paket gzip 93,84 kB, +0,24 kB TR/EN/AZ metinleri; 3D parçası tembel 171,58 kB). Playwright (swiftshader): 1366 AC 2. adım, sürüş 3. adım, EN DC 4. adım; 390 geri kazanım "Adım adım izle" (2. adıma kendiliğinden geçti, sahneye kaydı), önden çekiş + ön sağ soket AC 3. adım; madde düğmesine iki kez basınca seçim kalkıyor, adres güncelleniyor — konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-05-adim26-ac-adim2-masaustu.webp`, `…-surus-adim3-masaustu.webp`, `…-geri-adim-adim-mobil.webp`, `…-ac-adim3-onden-mobil.webp`.

### 2026-12-05 (4) — Adım 27: sahnede parça etiketleri
**Neden:** patlatılmış görünümde parçaların adı yalnızca alttaki renkli listede yazıyordu; ziyaretçi rengi listeyle eşleştirmek zorundaydı. Adım 26'da "OBC öne çıkar" denince OBC'nin hangisi olduğu yine sahnede yazmıyordu. Telefonda küçük parçalara (OBC, soket) dokunmak da zordu.
**Yapılan:** yeni `src/arac3d/etiketler.ts`: tuvalin üstünde HTML etiket katmanı (aria-hidden; klavye / ekran okuyucu için sayfadaki parça listesi zaten var). Etiket parçanın üst ortasına bağlı, renkli nokta + kısa ad + parçaya inen ince çizgi; her çizilen karede izdüşürülür (hareketsiz sahnede çizim durduğu için ek maliyet yok). Çakışmada sırayla: üstte → sola kaymış → sağa kaymış → daha yukarıda (çizgi uzar) denenir, hiçbiri sığmazsa gizlenir; uyarı etiketi, düğmeler ve (masaüstünde) bilgi kartı bölgesine girmez. `sahne.ts`: hangi etiketlerin görüneceği duruma göre — genel görünümde 6 parça; parça seçiliyken yalnızca o; akışta akışın parçaları + şarj cihazı ("Wallbox" / "DC istasyon"); adım 26'da seçili madde varsa yalnızca o maddenin parçaları. Çift motorda motor / redüktör / inverter için ön ve arka ayrı etiket. Etikete dokununca parça seçilir (kart açılır). Kısa adlar TR/EN/AZ (`kisaAdlar`), dil değişince güncellenir. Yeni sayı / iddia yok.
**Denenen / değerlendirilen:**
1. Kablo ve soğutma hattına da etiket → yapılmadı: tüm araca yayılan bir hattın "üst ortası" aracın ortasına düşüyor, bataryanın üstünde yanıltıcı duruyordu; listede ve kartlarda var.
2. Çakışan etiketi yalnızca gizlemek (ilk deneme) → masaüstünde OBC etiketi inverter etiketine çarpıp kayboluyordu (ekran görüntüsü); kaydırma adayları eklenince 6 etiketin hepsi göründü.
3. Şarj cihazı etiketi ilk denemede cihaz grubunun kutusuna bağlıydı → kutu sokete uzanan kabloyu ve fişi de içerdiği için "Wallbox" yazısı soketin üstünde çıkıyordu; kablo/fiş `etiketDisi` ile hariç tutuldu ve cihaz etiketi en düşük önceliğe alındı (soket etiketi kalsın).
4. Telefonda üst sınır 50 px → 3 satırlık "Temsili görsel" uyarısının altına giriyordu; mobilde 84 px.
**Bilinen sınır:** telefonda arkadan itişli genel görünümde soket etiketi (üst kenara çok yakın olduğu için) ve DC akışında istasyon etiketi gizleniyor; parçalar listede ve kartta adlı.
**Kontroller:** typecheck, lint, build sorunsuz (sitemap 25; ana paket gzip 93,94 kB, +0,1 kB kısa adlar; 3D parçası tembel gzip ≈ 173,3 kB, +1,7 kB). Playwright (swiftshader): 1366 genel (6 etiket), AC akışı (OBC, Soket, Batarya, Wallbox); 390 genel, 4x4 + ön sağ soket (iki motor / iki inverter etiketi), DC akışı; telefonda "OBC" etiketine dokununca OBC kartı açıldı ve yalnızca OBC etiketi kaldı; EN sayfada "Battery / Inlet / DC charger" — konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-05-adim27-etiketler-masaustu.webp`, `…-etiketler-ac-masaustu.webp`, `…-etiketler-4x4-mobil.webp`, `…-etikete-dokununca-obc-mobil.webp`.

### 2026-12-05 (5) — ILERLEME / SORULAR notu (bilgisayara ulaşılamadı)
Çalışmanın sonunda bilgisayar köprüye bağlı değildi; ILERLEME.md ve SORULAR.md güncellenemedi. Bir sonraki çalışmada eklenecekler:
- **ILERLEME (2026-12-05, 2. çalışma):** adım 26 (`886eb8e`, adım adım anlatım) ve adım 27 (`db98ecc`, parça etiketleri); PR #5 açıklaması güncellendi. Önizleme: https://carge-way-git-arac-3d-fatihgndz03-6279s-projects.vercel.app/deneme/arac-3d?gorunum=parcalar&akis=ac&adim=2. Sıradaki: soru 22–34 yanıtları; yanıt yoksa telefonda sürüş/geri kazanım kadrajı, kenara yakın etiketler için alternatif yer, Türkiye kaynaklı yeni modeller.
- **SORULAR 34 (yeni):** (1) Akış kartındaki maddeye dokunma / "Adım adım izle" anlaşılır mı, 4,5 sn hız uygun mu? (2) Parça etiketleri faydalı mı, telefonda kalabalık mı (istenirse telefonda yalnızca seçili/akıştaki parçalar etiketli olabilir)?

### 2026-12-06 — Adım 28: sürüş / geri kazanımda tahrik ünitesine odaklı kadraj
**Durum:** SORULAR.md'de yeni yanıt yok (22–33); `veriler/` içinde yeni veri yok (`arac-turlari/` yok). 5 Aralık 2. çalışmanın ILERLEME/SORULAR notu (yukarıda) bilgisayara aktarıldı; soru 34 eklendi.
**Neden:** adım 26'da "bilinen sınır" olarak not edilmişti; yeniden bakınca sorun yalnızca telefonda değildi. Sürüşte kamera aracın yanından bakıyor ve kadraj tüm aracı (4 tekerlek + batarya) sığdırıyordu; motor ve inverter aracın köşesinde, ekranın kenarına yapışık ve küçük kalıyordu (masaüstünde de; telefonda motor neredeyse görünmüyordu), "Motor" etiketi kenara sıkışıyordu.
**Yapılan:** `sahne.ts` → `akisBaslat`: tek motorda bakış yönü motorun bulunduğu uçtan 45° (eski: yandan, 0,35 sapma); çift motorda (4x4) eskisi gibi yandan, iki aks birden. `akisKadraji`: tek motorlu sürüş / geri kazanımda kadraja bataryanın tamamı ve tahriksiz aks tekerlekleri alınmaz (batarya → inverter akış yolu bataryanın ucunu içeri alıyor). Tüm akışlarda kenar payları büyüdü (masaüstü yanlar 14→32 px, üst 52→84 px; telefon yanlar 20, üst 104 px) — adım 27'deki etiketler parçanın üstüne çıktığı için üstteki parçanın etiketi uyarının altında kalıp gizleniyordu. Yeni sayı / iddia yok.
**Denenen** (geçici bir ayar değişkeniyle, masaüstü ekran görüntüleriyle karşılaştırıldı):
1. Yalnızca tahriksiz aksı kadrajdan çıkarmak (açı aynı) → neredeyse hiç fark yok: bataryanın kutusu zaten aracın tamamını kaplıyor.
2. Açı 45° (1,0) + bataryasız kadraj → seçildi: motor, inverter, redüktör ve tahrik tekerleği ekranın ortasında, 4 etiket görünür.
3. Açı ≈58° (1,6) + bataryasız kadraj → motor daha da büyük ama tekerlek ve redüktör kartın altına kayıyor, batarya bağlantısı kayboluyor.
4. Telefonda üst pay 52 px (eski) → inverter "Temsili görsel" uyarısının altına giriyor, etiketi gizleniyordu → 104 px.
**Not:** ekran görüntüsü betiğinin görünüm yüksekliği 800 px iken sahnenin altı kırpılıyordu (tekerlek kesik görünüyordu); ölçüm 1000 px yükseklikle yapıldı, sahne kendisi doğru.
**Bilinen sınır:** telefonda önden çekişli sürüşte radyatör (soğutma, kadraj dışı) ön planda büyük görünüyor; akış parçaları ve etiketleri tam.
**Kontroller:** typecheck, lint, build sorunsuz (sitemap 25; ana paket gzip 93,95 kB; 3D parçası tembel gzip 173,60 kB). Playwright (swiftshader): 1366 sürüş (arkadan itiş), geri kazanım (önden çekiş), DC; 390 sürüş arkadan / önden / 4x4, AC; araç sayfası (Megane) 390 — konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-06-adim28-once-surus-masaustu.webp` (önce), `…-surus-masaustu.webp`, `…-surus-mobil.webp`, `…-geri-onden-cekis-masaustu.webp`.

### 2026-12-06 (2) — Adım 29: kenara yakın / sıkışık etiketler için alternatif yer
**Neden:** adım 27'nin bilinen sınırı — telefonda soket etiketi (genel görünümde) ve DC akışında "DC istasyon" etiketi, üstte yer bulamadığı için gizleniyordu. Şarj sitesi için soket en önemli parçalardan biri.
**Yapılan:** `etiketler.ts`: `Etiket`'e isteğe bağlı `altNokta` (parçanın alt ortası). Yer adayları 4 → 10: üstte (orta / sola / sağa kaymış), daha yukarıda (orta / sola / sağa), parçanın altında (orta / sola / sağa) ve altta daha aşağıda. Altta yerleşen etiketin çizgisi etiketin üstünden parçaya çıkar. `sahne.ts`: `ustOrta` artık üst ve alt orta noktayı birlikte veriyor (şarj cihazında kablo/fiş yine hariç). Etiket önceliği: batarya, motor, inverter, **soket**, OBC, redüktör (soket OBC'nin önüne).
**Ölçüm** (her durumda `data-gorunur` sayıldı; 390 px):
- ön sağ soket (önden çekiş) genel görünüm: soket gizli → **görünür** (bataryanın altında).
- DC akışı, ön sağ soket: "DC istasyon" gizli → **görünür** (istasyonun altında).
- arka sağ / ön sol soket: görünür (değişmedi).
- varsayılan (arka sol soket, arkadan itiş) ve 4x4 genel görünüm: soket hâlâ gizli — soket motor / inverter / batarya etiketlerinin arasında kalıyor ve 10 adayın hepsi çakışıyor.
- 1366 px: tüm durumlarda tüm etiketler görünür (değişmedi; 4x4 + ön sağ soket 9 etiket).
**Denenen:**
1. Yalnızca alt adaylar (öncelik aynı) → yukarıdaki iki gizli etiket düzeldi, varsayılan soket değişmedi.
2. Soket önceliğini OBC'nin önüne almak → varsayılanda yine sığmadı (çakışan etiketler motor ve inverter, OBC değil); yine de sıralama korunuyor: OBC sol kenarda başka aday buluyor, şarj konusunda soket önemli.
3. Değerlendirilen, yapılmayan: etiketi uzun yatay çizgiyle uzağa (boş alana) taşımak → telefonda ekranın alt yarısı boş olduğu için mümkün, ama çizgiler parçaların üstünden geçip karışıyor; önce telefondaki genel görünüm kadrajı iyileştirilmeli (araç ekranın üst yarısında küçük kalıyor) → sonraki adım adayı.
**Kontroller:** typecheck, lint, build sorunsuz. Playwright (swiftshader): 390 genel (4 soket yeri + 4x4), AC, DC (2 soket yeri); 1366 genel, 4x4 + ön sağ soket, sürüş — konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-06-adim29-soket-altta-mobil.webp`, `…-dc-istasyon-altta-mobil.webp`, `…-4x4-masaustu.webp`.

### 2026-12-06 (3) — Adım 30: telefonda genel patlatılmış görünüm kadrajı
**Neden:** adım 29'da görüldü — telefonda "Parçaları göster" sonrası araç sabit kamera açısıyla ekranın üst yarısında, yatay olarak sığan küçük bir şerit gibi kalıyordu; alt yarı boş zemin, etiketler üstte sıkışıyordu (soket etiketi bu yüzden gizleniyordu).
**Yapılan:** `sahne.ts` → `genelKadraj()`: dikey ekranda (aspect < 1) parçaların açık (patlatılmış) konumu ölçülür (`bilesen.patlat(1)` aynı karede geri alınır, çizilmez), tekerleklerle birlikte adım 12'deki `kadrajHesapla` ile boş alana (üst 104, alt 112, yanlar 18 px) sığdırılır. 15 aday açı (yatay sapma 0 / ±0,4 / ±0,8 rad × eğim +0 / +0,15 / +0,3) arasından izdüşümün boş alanı en çok doldurduğu seçilir; %10'dan az kazançta varsayılan açı kalır. Kullanıldığı yerler: parçalara ayırma geçişinin sonu, akış / parça kartı kapanınca genel görünüme dönüş (`geneleDon`), "Görünümü sıfırla". `kadraj.ts`: sonuca `doluluk` (izdüşüm kutusu / izin verilen alan) eklendi. Yatay ekranda (masaüstü) davranış aynı (etiket konumları piksel piksel aynı ölçüldü).
**Denenen:**
1. Aday açılar ±0,5 rad'a kadar, ölçüt "en küçük uzaklık" → hemen hep varsayılan açı seçildi; araç yatayda sığdığı için uzaklık neredeyse değişmiyor.
2. Sabit uçtan açılar (sapma ±0,8, eğim +0,15; ekranda karşılaştırıldı) → önden bakınca radyatör ön planda büyüyor, arkadaki motor ünitesi küçülüyor; arkadan bakınca yine geniş.
3. Ölçüt "boş alanı doldurma oranı" → seçildi: araç çapraz duruyor, dikey alanı kullanıyor, ortada; varsayılan arka sol sokette soket etiketi artık görünüyor (6 etiketten 5'i; inverter gizli), 4x4'te 9'dan 8'i (önce soket gizliydi).
**Kontroller:** typecheck, lint, build sorunsuz (sitemap 25; 3D parçası tembel gzip 174,09 kB, +0,5 kB). Playwright (swiftshader): 390 genel (arkadan itiş, önden + ön sağ soket, 4x4, ön sol soket); düğmeyle akış → kart kapat → sıfırla → birleştir zinciri; araç sayfası (Kia EV6) 390 / 1366; 1366 genel ve sürüş — konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-06-adim30-genel-once-sonra-mobil.webp` (soldan: önce, sonra, sonra önden çekiş), `…-gecisler-mobil.webp` (aç → AC → kart kapalı → sıfırla → birleştir).

### 2026-12-07 — Adım 31: gizli kalan etiketler (telefonda inverter)
**Durum:** SORULAR.md'de yeni yanıt yok (22–35); `veriler/` içinde yeni veri yok (`arac-turlari/` yok).
**Neden:** adım 30'un bilinen sınırı — telefonda arkadan itişli genel görünümde 6 etiketten 5'i görünüyordu; "İnverter" gizliydi. Ölçünce sebep: motor etiketi (öncelikli) inverter'in tam üstüne oturuyor, inverter'in 10 yakın adayının hepsi motor / soket etiketine ya da üstteki uyarı bölgesine çarpıyordu. Sağda ve altta boş yer vardı.
**Yapılan:** `etiketler.ts`: yerleştirme DOM'dan ayrı saf bir işleve (`yerlestir`) alındı. (1) 10 yakın aday doluysa etiket parçanın çevresinde 4 halka × 12 açıdaki boş bir yere konur; etiketin parçaya en yakın kenarından parçanın ortasına **eğik çizgi** çizilir; çizgi başka etiketin içinden geçen yerler atlanır. (2) Yine de sığmayan etiket varsa düzen o etiket sıranın başına alınarak bir kez daha kurulur; daha çok etiket görünüyorsa o düzen seçilir (eşitlikte öncelik sırası korunur). Masaüstünde tüm etiketler zaten görünüyordu; düzen aynı.
**Denenen:**
1. Yalnızca uzak (eğik çizgili) adaylar → inverter yine gizli: motor etiketi inverter'in üstünü kapattığı için her uzak yerden çekilen çizgi motor etiketinin içinden geçiyordu (çizginin etiketi kesmesine izin vermek okunmayı bozardı).
2. (1) + "gizli kalanı başa alıp yeniden dene" → seçildi: telefonda inverter etiketi kendi üstüne, motor etiketi parçanın altına geçiyor; 6/6 görünür.
3. Ölçüm (telefon, 12 farklı açıya sürükleyerek; görünmesi gereken etiket sayısı / gizli): arkadan itiş 37 / 1 (önce 37 / 1, ama başlangıç görünümünde artık gizli yok), 4x4 108 / 0 (önce 108 / 3). Eğik çizgili yer yalnızca sıkışık açılarda devreye giriyor (12 açıdan 1'inde).
**Ölçüm (başlangıç görünümleri, 390 px):** arkadan itiş 6/6 (önce 5/6), önden + ön sağ soket 6/6, önden + ön sol 6/6, 4x4 9/9, 4x4 + ön sağ soket 9/9, AC 4/4, DC + ön sağ 3/3, sürüş 4/4, geri kazanım (önden) 4/4. 1366 px: genel 6/6, 4x4 + ön sağ 9/9, AC 4/4.
**Kontroller:** typecheck, lint, build sorunsuz. Playwright (swiftshader) yukarıdaki tüm durumlar — konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-07-adim31-etiketler-once-sonra-mobil.webp` (soldan: önce, sonra, 4x4 + ön sağ soket).

### 2026-12-07 (2) — Adım 32: Peugeot E-2008 (kaynaklı)
**Aranan:** Volvo EX90 (Volvo Türkiye basın odası teknik veri sayfası boş: "Teknik veri (0)"; ürün sayfası bulunamadı → eklenmedi), Peugeot e-308 (Stellantis Türkiye basın bülteni 17 Kasım 2023: 54 kWh / 51 kullanılabilir, AC 11 kW; ama Peugeot Türkiye broşür sayfasında E-308 artık yok, güncelliği belirsiz → eklenmedi), Peugeot E-2008 → eklendi.
**Kaynaklar:** (1) Peugeot Türkiye "Model Broşürü ve Teknik Föy" (E-2008, kapakta "Ocak'25"; peugeot.com.tr model broşürleri sayfasından). İki sütun: 136 hp (100 kW) / 50 kWsa ve 156 hp (115 kW) / 54 kWsa. Şarj süresi satırlarında "Araca Entegre Şarj Cihazı (OBC) 7,4kW/11kW" iki ayrı alt sütun olarak geçiyor; "DC şarj süresi (100kW)" istasyon gücü. (2) Peugeot Türkiye 2008 model sayfası (E-2008 bölümü): bugün "115kW (156hp)", "Batarya Kapasitesi: 54kWsa".
**Yazılan:** batarya 54 kWh (156 hp sütunu; sayfa da aynı), AC 7,4 / 11 kW (donanıma göre). Boş: çekiş, motor sayısı, DC, soket türü / yeri, brüt-net (kaynaklarda yok). Notlarda sütun seçimi ve OBC ibaresinin hangi donanıma ait olduğunun yazmadığı açıkça belirtildi (TR/EN/AZ).
**Sağlama:** broşürdeki "7.4 kW AC şarj süresi (%20-%80)" 4 sa 40 dk; sayfadaki hesap 54 × 0,6 ÷ 7,4 ≈ 4 sa 23 dk (hesap yaklaşık, kayıpsız) → tutarlı.
**Not:** PDF metni kopyalanırken bozulmuş satırlar var (ör. modül sayısı, tork devri); yalnızca iki kez ayrı okumada aynı çıkan satırlar kullanıldı (batarya, OBC ibaresi, sütun başlıkları).
**Kontroller:** typecheck, lint, build sorunsuz (sitemap 25; deneme / araç sayfaları noindex). Playwright: `/araclar/peugeot-e-2008` 1366 ve `/az/…` 390 — konsol hatası 0, yatay taşma 0, robots noindex.
Ekran: `arac-3d-ekran/2026-12-07-adim32-peugeot-e2008.webp`.

### 2026-12-07 (3) — Adım 33: önden çekişte radyatör tahrik ünitesini örtmesin
**Neden:** adım 28'in bilinen sınırı — önden çekişli araçta sürüş / geri kazanım kamerası motorun bulunduğu uçtan (önden) baktığı için radyatör ön planda büyük duruyor, motoru ve redüktörü kısmen örtüyordu (telefonda belirgin, masaüstünde radyatör motorun hemen önünde).
**Yapılan:** `sahne.ts` → `ortmeOrani()`: aday kamera konumundan radyatörün ve tahrik ünitesinin (motor + inverter + redüktör) ekran izdüşüm kutuları; radyatör kameraya daha yakınsa kesişim alanı / tahrik ünitesi alanı. Tek motorlu sürüş / geri kazanımda örtme %2'yi aşarsa aynı taraftan (redüktör dişlileri görünür kalsın, `y.z ≥ 0.2`) yatay sapma ±0,3 / ±0,6 / ±0,9 rad adayları denenir; puan = uzaklık × (1 + 1,5 × örtme). Telefondaki mevcut "en yakın açı" araması da aynı puanı kullanıyor. Arkadan itişte radyatör motorun öbür ucunda olduğu için örtme 0 → davranış değişmedi (ekranla karşılaştırıldı); 4x4 ve şarj akışları bu denetime girmiyor. Yeni sayı / iddia yok.
**Denenen:**
1. Yatay + dikey adaylar (eğim +0 / +0,2 / +0,4) her ekranda → telefonda iyi (radyatör alta iniyor, motor açıkta), ama masaüstünde yukarıdan bakış seçildi: kadraj çok yaklaşıp tahrik tekerleğini ve redüktörü kenarda kesiyordu.
2. Yalnızca yatay adaylar her ekranda → masaüstünde en iyisi (yandan: radyatör sağ kenarda, motor, redüktör, dişliler ve tekerlek tam), telefonda hiçbir aday seçilmedi (dikey ekranda yandan bakmak çok uzaklaştırıyor) → önceki görüntü kaldı.
3. Masaüstünde yalnızca yatay, telefonda yatay + dikey → seçildi.
**Ölçüm:** tüm etiketler görünür — 390 / 1366: sürüş ve geri kazanım (önden, arkadan), 4x4 sürüş, AC.
**Kontroller:** typecheck, lint, build sorunsuz (sitemap 25). Playwright (swiftshader) yukarıdaki durumlar — konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-07-adim33-onden-cekis-mobil.webp` (soldan: önce, sonra sürüş, sonra geri kazanım, arkadan itiş — değişmedi), `…-masaustu.webp` (soldan: önce, deneme 1, seçilen).

### 2026-12-07 (4) — Adım 34: AC şarjda ev elektrik panosu ve besleme hattı
**Durum (2. çalışma):** SORULAR.md'de yeni yanıt yok (22–35); `veriler/` içinde yeni veri yok. Bugünkü 1. çalışmanın (adım 31–33) ILERLEME kaydı bilgisayara eklendi.
**Neden:** sitenin gelir modeli şarj ünitesi kurulum talepleri. AC akışı wallbox'tan başlıyordu; wallbox'ın evin elektrik panosundan ayrı bir hatla beslendiği — yani kurulumun asıl işi — sahnede yoktu.
**Yapılan:** `bilesenler.ts` → `evPanosuOlustur()`: markasız, kısa direğe asılı gri kutu + kapak + bir sıra sigorta anahtarı (kodla geometri). Wallbox'ın araçtan uzak yanında (x yönünde 0,85 m dışarı, 0,15 m kameraya doğru), ön yüzü şarj akışı kamerasına bakıyor. Besleme hattı panodan yere iner, yerde direğe gider, direğin yanından üniteye çıkar; akış yolu `besleme` (AC, sarı). `sahne.ts`: pano yalnızca AC akışında görünür, kadraja girer, "Elektrik panosu" etiketi (en düşük öncelik; TR / EN "Electrical panel" / AZ "Elektrik lövhəsi" — teklif formundaki "Elektrik panosu" ifadesiyle aynı). Adım adım anlatımda 1. ve 4. madde besleme hattını da öne çıkarır. `parcaBilgileri.ts`: AC kartının 1. maddesi "wallbox evin elektrik panosundan genellikle kendi sigortası ve kaçak akım koruması olan ayrı bir hatla beslenir"; notta "hattın kablo kesitini ve koruma elemanlarını kurulumu yapan yetkili elektrikçi evin tesisatına göre belirler" (sayı / güç / fiyat yok; "genellikle" ile genel uygulama olarak).
**Denenen:**
1. Pano wallbox'tan dışa (araç merkezinden uzağa) 0,55 m + yana 0,75 m, wallbox ile aynı yöne bakan → kameradan bakınca wallbox'ın arkasında kaldı, arkası görünüyordu (koyu siluet); telefonda etiket düğmelerin yanına düştü.
2. Aracın ekseni boyunca dışarı 0,85 m (+0,15 m kameraya doğru), kameraya dönük → yan yana ve ayrık duruyor; ama kutu yine koyuydu. Sebep: vurgulamada akışta olmayan her nesne soluklaşıyor; yalnızca adı `cihaz-` ile başlayanlar korunuyordu.
3. (2) + grubun adı `cihaz-pano` → seçildi: pano açık gri, kapağı ve sigortaları seçiliyor; besleme hattındaki sarı işaretler panodan wallbox'a akıyor.
**Ölçüm (görünür etiket / toplam):** 1366 AC (arka sol soket) 5/5, AC ön sağ + önden çekiş 5/5, AZ AC ön sol 5/5, AC 1. adım 2/2 (Wallbox, Elektrik panosu), DC 3/3, sürüş 4/4; 390 aynı durumlar aynı sayılar.
**Kontroller:** typecheck, lint, build sorunsuz (sitemap 25; 3D parçası tembel gzip 175,57 kB, +1,5 kB). Playwright (swiftshader) yukarıdaki durumlar + `/en/araclar/kia-ev6` — konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-07-adim34-pano-once-sonra-masaustu.webp` (sol önce, sağ sonra), `…-pano-mobil.webp` (sol 1. adım, sağ AZ ön sol soket).

### 2026-12-07 (5) — Adım 35: Kia EV9 (kaynaklı)
**Aranan:** Kia EV9 (katalogda "EV9 Earth"), Ford Mustang Mach-E (aramada Ford Türkiye'nin kendi teknik sayfası / broşürü çıkmadı; yalnızca haber siteleri, ABD basın PDF'leri ve üçüncü taraf veri siteleri → eklenmedi).
**Kaynak:** Kia Türkiye "EV9 teknik özellikler" sayfası (tarih yok; erişim 7 Aralık 2026). Batarya / şarj tablosu iki kez ayrı okundu, aynı çıktı: sütunlar "Prestige RWD" ve "GT-Line AWD"; değerler yalnızca ilk sütunda, GT-Line hücreleri boş ("-"). Satırlar: "Batarya kapasitesi (kWh) 99,8", "AC 11 kW (3 faz) %10-%100 şarj süresi 9 saat 5 dk", "Maksimum şarj gücü (kW) 210", "Yüksek hızlı şarj altyapısı (V) 800".
**Yazılan:** batarya 99,8 kWh, AC 11 kW (EV6'daki gibi şarj süresi satırının koşulu), DC 210 kW — Prestige RWD için olduğu notta açık. Boş: çekiş (sürüme göre RWD / AWD), motor sayısı, brüt/net, soket türü / yeri. Başlık "Kia EV9" ("Earth" sayfada yok). Notlar TR/EN/AZ.
**Sağlama:** sayfadaki "%10-%100, 9 sa 5 dk" ↔ bizim kayıpsız hesap 99,8 × 0,9 ÷ 11 ≈ 8 sa 10 dk → tutarlı (gerçek süre kayıplar yüzünden uzun).
**Kontroller:** typecheck, lint, build sorunsuz (sitemap 25; araç sayfaları noindex). Playwright: `/araclar/kia-ev9` 1366, `/az/…` ve `/en/…` 390, deneme sayfası (karşılaştırma tablosunda EV9) — konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-07-adim35-kia-ev9.webp`.

### 2026-12-08 — Adım 36: Togg T10F (kaynaklı)
**Durum:** SORULAR.md'de yeni yanıt yok (22–36); `veriler/` içinde yeni veri yok (`arac-turlari/` yok).
**Aranan:** Togg T10F, VW ID.3 / ID.4, Audi Q4 e-tron, Honda e:Ny1, Toyota bZ4X, BMW i5, Tesla Model 3. VW, Audi, Honda, Toyota, BMW için aramada yine yalnızca yabancı pazar sayfaları, küresel basın siteleri ve üçüncü taraf veritabanları çıktı → eklenmedi. Tesla Türkiye Model 3 sayfasında teknik tablo okunamıyor (sayfa açıldıktan sonra yükleniyor) → eklenmedi.
**Kaynaklar:** (1) Togg T10F katalog PDF'i (togg.com.tr/t10f sayfasındaki "Katalog" bağlantısı; "Ekim 2026", "21.10.2026 tarihinde güncellenmiştir"). Teknik Veriler tablosu sütunları: V1 RWD Standart Menzil / V1 RWD Uzun Menzil / V2 RWD Uzun Menzil / V2 4More. "Batarya Kapasitesi¹" 52,4 / 89,6 / 89,6 / 89,6 (dipnot "1. Brüt değerdir."); "Dahili AC Şarj (OBC) Gücü (kW)" 11 (dördü de); "Şarj süresi, DC (180 kW) %20–%80" 26,5 dk; "Çekiş sistemi" arkadan itiş ×3, V2 4More 4 tekerden çekiş; şarj bölümünde "180 kW* DC 11 kW* AC 3.7 kW", "*Maksimum seviyelerdir." Tablo iki kez ayrı okundu, aynı çıktı (PDF metni düz olduğu için değer ↔ sütun eşleşmesi sıradan; batarya dışında dört sütun aynı olduğundan belirsizlik yalnızca bataryada ve uzun menzilli üç sürüm aynı değerde). (2) togg.com.tr/t10f: "180 kW DC şarj soketiyle" %20–80 26,5 dk (katalogla aynı). Togg Medya Merkezi T10F sayfası 28 dk diyor (V2 tablosu) → süre yazılmadı, yalnızca kW.
**Yazılan:** batarya 89,6 kWh (brüt; uzun menzilli üç sürüm), AC 11 kW, DC 180 kW. Boş: çekiş (sürüme göre), motor sayısı (tabloda yok; "Çift Motor" yalnızca 4More tanıtım metninde), soket türü / yeri. Notlar TR/EN/AZ. Katalogdaki "T10F" adı kaynakta aynen geçtiği için `gorunenModel` yok.
**Sağlama:** sayfadaki hesap 89,6 × 0,7 ÷ 11 ≈ 5 sa 40 dk (%10→80, kayıpsız); kaynakta AC süre yok, DC süre tutarlı (180 kW ile 26,5 dk ⇒ ~%60 × 89,6 ≈ 54 kWh / 0,44 sa ≈ ort. 122 kW, en yüksek değerin altında → çelişki yok).
**Kontroller:** typecheck, lint, build sorunsuz (sitemap 25; araç sayfaları noindex). Playwright: `/araclar/togg-t10f` 1366, `/az/…` ve `/en/…` 390 — konsol hatası 0, yatay taşma 0, robots noindex.
Ekran: `arac-3d-ekran/2026-12-08-adim36-togg-t10f.webp` (sol masaüstü, sağ AZ telefon).

### 2026-12-08 (2) — Adım 37: Togg T10X katalogu (V2 RWD tamamlandı, V2 4More eklendi)
**Neden:** T10X V2 sayfasında yalnızca DC vardı (30 Kasım'da yalnızca medya merkezi ve ürün sayfası okunabilmişti). T10F kataloğunu bulduktan sonra togg.com.tr/t10x sayfasındaki "Katalog" bağlantısı da okundu.
**Kaynak:** Togg T10X katalog PDF'i ("15.06.2026 tarihinde güncellenmiştir"). Teknik Veriler sütunları: V1 RWD Standart Menzil / V1 RWD Uzun Menzil / V2 RWD Uzun Menzil / V2 4More Obsidiyen. "Batarya Kapasitesi¹" 52,4 / 89,6 / 89,6 / 89,6 ("Brüt değerdir."); "Dahili AC Şarj (OBC) Gücü" 11 ×4; "Şarj süresi - DC (180 kW) (%20 - %80)" 26,5 ×4; "Çekiş sistemi" arkadan itiş ×3, 4 tekerden çekiş (4More). Şarj bölümünde "180 kW*" ve "22 kW*" ("*Maksimum seviyelerdir."); ürün sayfası "180kW DC Şarj, 22kW AC Şarj Kapasitesi" ifadesini Trugo ağı bölümünde veriyor. Katalog iki kez ayrı okundu, aynı çıktı; "motor" kelimesi katalogda yok.
**Yazılan:**
- `togg-t10x-v2` (katalogdaki "T10X V2 RWD" adı artık kaynakta "V2 RWD" olarak var → `gorunenModel` kaldırıldı, başlık "Togg T10X V2 RWD"): çekiş arkadan itiş, 89,6 kWh brüt, AC 11 kW (OBC satırı), DC 180 kW. Eski "RWD kaynakta yok" notu kaldırıldı; yeni not sütunu, brüt dipnotunu ve **22 kW'ın neden kullanılmadığını** (Trugo ağıyla birlikte geçiyor, aracın OBC satırı 11 kW) açıklıyor.
- Yeni `togg-t10x-4more` (katalogdaki "T10X AWD"; başlık "Togg T10X V2 4More"): çekiş dört tekerden (3D'de çift motorlu yerleşim — notta "iki motor temsilidir, katalogda motor sayısı yok"), 89,6 kWh brüt, AC 11 kW, DC 180 kW. Motor sayısı, soket türü / yeri boş.
**Denenen:** 22 kW'ı ikinci AC değeri (`acKw: [11, 22]`, "donanıma göre") olarak yazmak düşünüldü → reddedildi: katalog tablosu dört sürümde de OBC 11 kW diyor; 22 kW donanım farkı değil, şarj ağı bağlamında geçiyor. Yanlış "22 kW wallbox alın" yönlendirmesine yol açardı.
**Kontroller:** typecheck, lint, build sorunsuz (sitemap 25). Playwright: `/araclar/togg-t10x-v2` 1366 ve `/az/…` 390, `/araclar/togg-t10x-4more` 1366 (+ `?gorunum=parcalar`, swiftshader: iki motor / iki inverter / iki redüktör etiketli) ve `/en/…` 390, `/deneme/arac-3d` 1366 — konsol hatası 0, yatay taşma 0, robots noindex.
Ekran: `arac-3d-ekran/2026-12-08-adim37-togg-t10x.webp` (sol üst 4More bilgi kartı, sol alt 4More 3D parçalar, sağ AZ telefon V2 RWD).

### 2026-12-08 (3) — Adım 38: Blender modeli (kullanıcı isteği)
**İstek (canlı):** "bu 3D araba çocuk oyuncağı gibi duruyor, Blender ya da başka bir program kullanıp daha profesyonel bir model yapamaz mıyız". Seçenekler soruldu (Blender + stüdyo ışığı / hazır lisanslı model / yalnızca ışık iyileştirmesi) → kullanıcı **Blender + stüdyo ışığı**nı seçti.
**Ortam:** `pip install bpy` (Blender 5.3, Python 3.13) bu ortamda çalışıyor; Cycles CPU ile önizleme ~50 sn / 4 görünüm.
**Yöntem:** gövde, boy boyunca ~120 istasyonda 11 noktalı yarım kesitten kafes ağ (`kesit()`); silüet x'e bağlı eğrilerle (yarım genişlik, taban, bel, tavan). Mirror + Subdivision Surface (seviye 2), omuz / cam hattı / marşpiyel kenarlarında crease. Uçlarda kesit süperelips ile simetri düzlemine kapanır (kapak yok). Malzemeler kafes yüzüne satır / bölgeye göre: boya, cam (yan / ön / arka), parlak siyah tavan ve direkler ("yüzen tavan"), krom bel çıtası, tam genişlikte ön ışık şeridi ve arka stop şeridi, mat siyah alt plastikler. Kapılar alt bölümlemeden sonra kafes derzlerine denk gelen yüzlerden ayrılır (derz düzgün), 3 cm Solidify; iç kabuk `doseme`. Tekerlek: torna profilli lastik, çanak jant, 5 çift kol (pahlı), fren diski, göbek; sağ tekerlekler aynalanır (dönüş yönü aynı kalsın).
**Sitede:** `modelArac.ts` GLB'yi `GLTFLoader` + `MeshoptDecoder` ile yükler, malzemeleri adına göre three.js malzemeleriyle değiştirir (boya: metalik + vernik; arka yüzler koyu-mat — içeriden gümüş sac görünmesin), kapıları ön kenarından menteşeler; dönen yapı `aracOlustur()` ile aynı (kapı açma, içeri girme, patlatılmış görünüm, akışlar değişmeden çalışıyor). İç mekân (`ic.ts`) ve çamurluk astarları aynı. `studyo.ts`: kodla üretilen stüdyo ortamı (tepe softbox'ı, iki yan şerit, ön dolgu, arka kontur) → PMREM; yalnızca modelle, ortam yoğunluğu 1,0, yarımküre ışığı 1,4 → 0,55. Model indirilemezse eski kodla üretilen araç kullanılır.
**Denenen (Blender önizlemeleri):**
1. Uçları n-gen kapakla kapatmak → burun / kuyrukta düz levha ve ortada çukur; kapak kaldırıldı, kesit simetri düzlemine kapanıyor.
2. Kapı Solidify yönü (+1) → kapıların dış yüzü döşeme renginde çıktı; kafes yüz yönleri içe bakıyordu → `recalc_face_normals` + iç kabuk yön testiyle döşeme.
3. Ön uçta tavan eğrisi bel çizgisinin üstünde kalınca kaputun ucu "cam" sayıldı (burunda koyu oval) → tavan eğrisi önde belin altına indirildi.
4. Ön tamponda siyah panel (satır 3) → ön yüz ağır görünüyordu; gövde rengine çevrildi, yalnızca ışık şeridi kaldı.
5. Kabin öne alındı (ön cam alt kenarı x 1,38 → 1,16), burun alçaltıldı (bel 0,70 → 0,63, taban 0,42 → 0,34), çamurluk dudağı 0,022 → 0,04 m, marşpiyel içe çekildi (alt gövdede gölge çizgisi).
6. Kaput / bagajda cam hattı crease'i yüzeyde göçük gibi parlama yapıyordu → crease yalnızca kabinde.
7. GLB 1,77 MB → gltf-transform meshopt (normal 12 bit, konum 16 bit) 0,50 MB; 8 bit normalde kaputta dalgalı yansıma vardı.
**Paket:** 3D parçası gzip 175,6 → ~187 kB (GLTFLoader + meshopt çözücü), GLB ayrı istek ~0,26 MB gzip (yalnızca 3D sahne açılınca).
**Kontroller:** typecheck, lint, build sorunsuz. Playwright (swiftshader): `/deneme/arac-3d` 1366 / 390 (dış görünüm, "İçeri gir", `?gorunum=parcalar`, `&akis=ac`), `/araclar/togg-t10x-4more` 390 — konsol hatası 0, yatay taşma 0.
**Bilinen eksikler (adım 39):** kapı derzleri yalnızca ince çizgi (boşluk yok), yan ayna ve kapı kolu yok, iç mekân eski (sade), ön yüz ayrıntısı az.
Ekran: `arac-3d-ekran/2026-12-08-adim38-blender-once-sonra.webp` (sol eski, sağ yeni), `…-modlar.webp` (parçalar, içeride, telefon dış / AC akışı), `…-blender-onizleme.webp` (Blender önizlemesi).

### 2026-12-08 (4) — Adım 39: yan aynalar ve kapı kolları
**Durum:** SORULAR.md'de yeni yanıt yok (22–37); `veriler/` içinde yeni veri yok. Eski adım 39 ("ince ayar") üç adıma bölündü (39 ayna / kol, 40 derz + ön yüz, 41 renk; ince ayar → 42).
**Yöntem (`arac_modeli.py`):** kapılar alt bölümlemeden sonra ayrıldıktan ve kalınlık verildikten sonra donanım eklenir ve kapı nesnesine birleştirilir (sitede kapıyla birlikte döner, ayrı düğüm yok). Konumlar sabit sayı değil, kapı yüzeyine yandan gönderilen ışınla (`BVHTree.ray_cast`) bulunur — gövde eğrileri değişse de yüzeye oturur.
- **Ayna:** kutu kafes → alt bölümleme (3); arka (−x) yüzün kenarları kırışıklı, böylece arka yüz düz ve keskin çerçeveli; araca yakın uç inceltilmiş. Arka yüz `ayna` malzemesi (6 mm içeride, kabuk kenarı çerçeve gibi kalır). Ayak: kapı yüzeyinden kabuğa yükselen pahlı koyu çubuk. Sol için kurulur, sağa y'de aynalanır (yüz yönleri çevrilir).
- **Kol:** 20 × 3,4 cm, 1,6 cm kalın pahlı çubuk; yan yüzün içe yatıklığına göre döndürülür, yüzeyden ~5 mm çıkar; bel çizgisinin 13,5 cm altında, kapının arka kenarına yakın.
**Denenen:** (1) ayna 20 × 11 cm, merkez belin 8,5 cm üstünde → uzaktan "çubuk üstünde küçük top" gibi duruyordu; 23,5 × 13 cm'ye büyütüldü, 1,5 cm aşağı alındı, ayak kalınlaştırıldı. (2) kol dönüş açısı ters işaretle yazılmıştı (yüzeyden ayrılan kol) → düzeltildi, sol / sağ ayrı ayrı yakın planda kontrol edildi.
**Sitede:** `modelArac.ts` → yeni `ayna` malzemesi (metal, pürüzlülük 0,04). GLB 0,50 → 0,52 MB (gzip ~0,27 MB).
**Kontroller:** typecheck, lint, build sorunsuz. Playwright (swiftshader): `/deneme/arac-3d` 1366 / 390, "İçeri gir" 1366, `?gorunum=parcalar` 390 — konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-08-adim39-ayna-kol.webp` (sol Blender yakın plan, sağ sitedeki görünüm).

### 2026-12-08 (5) — Adım 40: kapı derzleri ve ön yüz
**Derz:** kapılar gövdeden ayrılınca (`derz_boslugu`) sınır köşeleri içeri çekilir: ön / arka kenar x'te, alt kenar z'de 3,5 mm (iki kapı arasında 7 mm). Üst kenar tavan rayına dayandığı için çekilmez. Boşluktan aracın koyu içi görünür; kapı açılınca kalınlık kenarı gövde renginde kalır.
**Ön yüz:**
- Eski ışık şeridi kafes yüzüydü (satır 4 → 5): burun kapanmasında kalınlaşıp "gülümseme" gibi görünüyordu. Kaldırıldı (o yüzler gövde rengi); yerine yüzeye ışınla oturtulan 2,2 cm yükseklikte ayrı şerit (`on_serit`): ışınlar burnun 75 cm gerisinden yelpaze gibi (±62°) gönderilir, böylece şerit köşelerden yana sarılır; uçlara doğru incelir ve hafif yükselir.
- Alt hava girişi: aynı yöntemle 8 cm yükseklikte parlak siyah panel (±42°, uçları incelen). Önde alt satır (2) artık gövde renginde (önce tamamı mat siyahtı, panel seçilmiyordu).
- Burun: bel (5) ve omuz (4) kırışıkları burun kapanma bölgesinde %85'e kadar yumuşatıldı.
**Denenen:** (1) şerit ışınları düz önden (+x) → şerit köşelerde kesik bitiyordu; yelpaze ışınla köşeye sarıldı. (2) hava girişi ışınları da 75 cm geriden → çamurluk kavisi bölgesinde alt yüz yükseldiği için ışın önce alt yüze çarptı, panel aracın altına yerleşti (görünmüyordu); başlangıç kavisin önüne (36 cm) alındı. (3) hava girişi uçları ilk denemede kanat gibi açılıyordu → uç incelmesi %60 → %80 ve daha erken başlıyor.
**Bilinen:** kaputun ön ortasında hafif dalga hâlâ var (burun ucunda kesit noktalarının simetri düzleminde birleşmesinden); sitedeki uzaklıkta belirgin değil, ileride uç kapanması yeniden yapılırsa giderilir.
**Kontroller:** typecheck, lint, build sorunsuz. Playwright (swiftshader): `/deneme/arac-3d` 1366 / 390, `?gorunum=parcalar&akis=ac` 1366, `/araclar/togg-t10f` 1366 — konsol hatası 0, yatay taşma 0. GLB 0,53 MB (gzip ~0,27 MB).
Ekran: `arac-3d-ekran/2026-12-08-adim40-on-yuz-derz.webp` (sol önce, orta sonra, sağ kapı derzleri).

### 2026-12-08 (6) — Adım 41: gövde rengi seçenekleri
**Ne:** sahnenin altında "Gövde rengi" satırı (dışarıda ve içerideyken; patlatılmış görünümde gövde gizli olduğu için yok): titanyum gri (varsayılan), beyaz, siyah, lacivert, koyu yeşil. Her düğmede küçük parlak renk örneği + ad; `aria-pressed`. Seçim adres çubuğunda `?renk=beyaz` (varsayılan renk yazılmaz); araç sayfalarında da çalışır.
**Nasıl:** `src/arac3d/renkler.ts` (three.js içermez) renk / metaliklik / pürüzlülük tanımları; `Sahne.boyaRengi(tanım)` Blender modelinin tek `boya` malzemesini değiştirir (gövde, kapılar, ayna kabukları birlikte). Beyazda metaliklik 0,12 (metalik beyaz gri görünüyordu), diğerlerinde 0,55–0,62. Kodla üretilen yedek araçta C direği gölgelendiricide sabit renkle boyandığı için renk seçimi yalnızca modelde (`renkDestekli`); yedekte düğmeler görünmez.
**Denenen / karşılaşılan:** (1) bileşen renk listesini sahneyle paylaşınca Rollup listeyi `sahne` parçasına koydu → bileşen three.js parçasını erken çekmeye çalıştı; sahneye artık yalnızca tür (`BoyaTanimi`) aktarılıyor, liste bileşende. (2) `renkDestekli` alanı sahne API'sindeki "her çağrıda yeniden çiz" sarmalayıcısıyla işleve dönüşüp React `setState`'te "i is not a function" hatası verdi → sarmalayıcı yalnızca işlevleri sarıyor.
**Kontroller:** typecheck, lint, build sorunsuz. Playwright (swiftshader): `/deneme/arac-3d?renk=beyaz|siyah|yesil` 1366, `?renk=lacivert` 390, düğmeyle renk değiştirme (390 deneme sayfası → `?renk=yesil`; 1366 `/en/araclar/kia-ev9` → `?renk=beyaz`), `/az/araclar/togg-t10f` 390, "Parçaları göster" 1366 — konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-08-adim41-renkler.webp` (beyaz, siyah, koyu yeşil; EN düğme satırı; telefon).

### 2026-12-09 — Adım 42: iç mekânın yeni gövdeye uyumu
**Durum:** SORULAR.md'de yeni yanıt yok (22–38); `veriler/` içinde yeni veri yok.
**Tespit (önce):** geliştirme sunucusunda sahneye eklenen `window.__arac3d` kancasıyla (yalnızca `import.meta.env.DEV`; üretim paketinde yok — `dist` içinde aratıldı) kamera istenen açıya konup ekran görüntüsü alındı. Blender gövdesinin iç ölçüleri de ışınla ölçüldü:
- Gösterge panelinin üst ön kenarı (x 1,06, y 1,01) ile ön camın iç yüzü (aynı yükseklikte x ≈ 1,33) arasında ~27 cm boşluk: dışarıdan ön camdan bakınca panel "havada" duruyordu.
- Kapı iç yüzleri tamamen düz (döşeme rengi tek yüzey); kol dayama, cam kenarı yok.
- Zemin plakası (x −1,68 … 0,88, ±0,81) arka tekerlek bölgesine giriyordu (orada gövde altı 0,66 m'ye yükseliyor; tekerleğin iç kenarı |z| 0,69).
- Kabin önde A direklerine doğru daralıyor (x 1,1'de bel hizasında yarım genişlik 0,64): düz kutu panel yanlarda gövdeye girerdi.
**Yöntem (`arac_modeli.py`):**
- `gosterge_paneli()`: 11 noktalı yan kesit (`PANEL_KESIT`) kabin genişliğinde 10 istasyona (sol yarı, y 0 … 0,88) yayılır. Her istasyonda ön üst noktalar ön camın iç yüzüne +x ışınla bulunup 2 cm geride durur; her nokta o (x, z) hizasında yan duvara (kapı iç yüzü dahil) ışınla bakılıp 1,2 cm içeri çekilir. Ayna + alt bölümleme (2), trim bandı kenarlarında kırışık. Trim bandı açık gri (`ic-trim`), üst kenarında ince yeşil ortam ışığı (`ic-isik`, #22c55e), altta orta konsola uzanan tünel. Ayrı düğüm `ic-panel`: sitede iç mekân grubuna eklenir, patlatılmış görünümde onunla gizlenir.
- `kapi_dosemesi()`: parçalar (x, derinlik, z) olarak kurulur, her köşe kapının iç yüzüne yandan ışınla oturtulur → kapı eğimini izler. Kol dayama + altında destek, cam kenarı pedi (bel hizası), yeşil ışık çizgisi; ön kapılarda hoparlör ızgarası ve krom çekme kolu. Kapıya birleşir (kapıyla açılır). Panel, kapı döşemelerinden ÖNCE kurulur (yan duvar ölçüsü döşemeye değil kapı yüzeyine göre).
**Sitede:** `modelArac.ts` yeni malzemeler (`ic-panel`, `ic-trim`, `ic-isik`); `ic.ts` → `icMekanOlustur({ modelPaneli })`: modelde kutu panel / trim / şerit çizilmez, zemin x −1,02 … 0,95'e kırpılır (arka tekerleğin önü), sürücü göstergesi yeni panelin üst kenarına (y 1,07) alınır. Kodla üretilen yedek araç değişmedi.
**Denenen:** (1) panel kesitini sabit genişlikte (±0,88) kurmak → A direği bölgesinde panel ucu gövdeden dışarı taşıyordu (yan duvar x 1,1'de 0,64); nokta başına yan duvar ışını ile çözüldü. (2) Paneli kapı döşemelerinden sonra kurmak → kol dayama yan duvar sayıldı, panelin ucu x 0,75–0,84'te içe göçtü; sıra değiştirildi. (3) Çekme kolunu yüzeyden 6–8 cm içeride bağımsız çubuk yapmak → havada asılı duruyordu; yüzeye bitişik, 3,4 cm derinlikte.
**Boyut:** GLB 0,53 → 0,61 MB (gzip ~0,27 → ~0,33 MB; yalnızca 3D açılınca).
**Kontroller:** typecheck, lint, build sorunsuz. Playwright (swiftshader, `vite preview`): `/deneme/arac-3d` (dış, "İçeri gir", `?gorunum=parcalar`) ve `/araclar/togg-t10f` — 1366 / 390, konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-09-adim42-ic-mekan-once-sonra.webp` (sol önce, sağ sonra: sürücü koltuğu, açık kapıdan, yolcu koltuğundan sürücü kapısına).

### 2026-12-09 (2) — Adım 43: kaputtaki dalga
**Tespit:** kaputa yansıma açısından (önden, üstten, çapraz) bakınca kaputu enlemesine kesen iki basamak ve burnun tam ortasında, ışık şeridinin üstünde küçük bir "V" sıkışması görülüyordu (adım 40'ta "kesitlerin simetri düzleminde birleşmesi" sanılmıştı).
**Kök neden 1 — basamaklar:** `egri()` her iki kontrol noktası arasını ayrı bir smoothstep ile dolduruyordu; smoothstep'in uçlarda eğimi sıfır olduğu için eğri HER kontrol noktasında bir an düzleşiyordu. Alçalan kaputta (`BEL` 1,9 / 2,25 ve `TAVAN` 2,0 / 2,25 noktaları) bu düzlükler yansımada basamak olarak görünüyordu.
**Çözüm:** `egri()` artık monoton kübik Hermite (Fritsch–Carlson / PCHIP): eğri aynı noktalardan geçer, eğim noktalarda süreklidir, aşma (overshoot) yapmaz; yerel tepe / düz bölümler (ör. tavanın düz kısmı) yine düz kalır. Tüm silüet eğrilerini (HW, TABAN, BEL, TAVAN) etkiler; yan / ön / arka genel görünümler eski modelle yan yana karşılaştırıldı — silüet aynı, tavanın arka inişi biraz daha akıcı.
**Kök neden 2 — "V":** burun ucunda kesit noktaları simetri düzleminde tek çizgiye kapanıyor (kutup). Kafes yapısını değiştirmek yerine `burun_yumusat()`: alt bölümlemeden sonra yalnızca burun ucundaki köşeler (x > uç − 0,30, z > 0,38) Laplace yumuşatmasından geçer; 10 turda sınır uca doğru kayar (uca yakın köşeler daha çok yumuşar, bölge sınırında iz kalmaz). Işık şeridi ve hava girişi yumuşatılmış yüzeye sonradan ışınla oturduğu için yerinde. `BURUN_YUMUSAT=0` ile kapatılabilir.
**Denenen:** (1) yalnızca PCHIP → basamaklar gitti, "V" kaldı. (2) PCHIP + 10 tur yumuşatma → "V" gitti; yandan bakışta burun biçimi değişmedi (aynı açıdan karşılaştırıldı). Kafesin uç kapanmasını yeniden kurmak (ör. son istasyonu açık bırakıp kapak) adım 38'de düz levha / çukur verdiği için denenmedi.
**Boyut:** GLB 0,61 MB (değişmedi).
**Kontroller:** typecheck, lint, build sorunsuz. Playwright (swiftshader): `/deneme/arac-3d`, `?gorunum=parcalar&akis=ac`, `/en/araclar/kia-ev9` — 1366 / 390, konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-09-adim43-kaput-once-sonra.webp` (sol önce, sağ sonra; üstte önden, altta üstten).

### 2026-12-09 (3) — Adım 44: arka yüz
**Tespit:** önde adım 40'ta yapılan sadeleştirme arkada yoktu: kafesin 4. satırı tam genişlikte kalın kırmızı stop bandı, 3. satırı parlak siyah, 0–2. satırlar mat siyah plastik → arka yüzün yarısı siyah, ön yüzle uyumsuz ("gülümseme" bant).
**Yöntem:** `on_serit()` artık `arka=True` ile ışınları −x yönüne yelpaze gibi gönderiyor (yüz sırası ters: normal yine dışa). Arkada:
- **Stop şeridi:** z 0,93, 2,6 cm yükseklik, ±64° (köşelerden yana sarılır), uçlarda %35 incelir ve 3 cm yükselir; ışın merkezi kuyruğun 60 cm gerisi (`ARKA_STOP_Z`).
- **Difüzör:** z 0,575, 13 cm, ±54°, parlak siyah; ışın merkezi kuyruğun 45 cm gerisi (arka çamurluk kavisinin hemen arkası).
- Kafes malzemeleri: arka 2–4. satırlar artık gövde rengi; yalnızca 0–1. satırlar (gövde altı) mat plastik. `yuz_malzemesi()` sadeleşti (ön / arka için ayrı kural kalmadı).
**Denenen:** (1) difüzör ±40°, merkez 30 cm geride, z 0,53 → yalnızca ~45 cm genişlikte kaldı, gövde altının gölgesine karıştı, görünmüyordu. (2) ±54°, 45 cm geride, z 0,575 → görünür; uçlarda %60 incelme basamak gibi duruyordu → %30.
**Boyut:** GLB 0,61 MB (değişmedi).
**Kontroller:** typecheck, lint, build sorunsuz. Playwright (swiftshader): `/deneme/arac-3d?renk=beyaz`, "İçeri gir", `?gorunum=parcalar&akis=dc`, `/az/araclar/togg-t10f` — 1366 / 390, konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-09-adim44-arka-yuz-once-sonra.webp` (sol önce, sağ sonra).

### 2026-12-09 (4) — Adım 45: jant tasarımı
**Durum:** SORULAR.md'de yeni yanıt yok (22–39); `sorular.xlsx` yanıtları aynı gün canlı oturumda işlenmiş (DURUM sütunu dolu); `veriler/` içinde yeni veri yok. `origin/gelistirme` dala alındı (çakışma: `messages.ts`, `Installation.tsx` — iki taraf da korundu). Eski adım 45 ("ince ayar") bölündü: 45 jant, 46 koltuklar, 47 ince ayar.
**Tespit (önce):** yakın planda 10 ince kol jant dudağına değmeden "havada" duruyordu; kolların arkasındaki çanak parlak bir kâse gibi görünüyordu; göbek kapağı büyük ve tek parça; bijon ve kaliper yoktu.
**Yöntem (`arac_modeli.py` → `tekerlek()`, `kaliper()`):**
- Jant ayrı lathe parçalardan: parlak **dudak** (lastiğin üstüne hafif biner), koyu mat **namlu** (`jant-ic`; kolların arasından derinlik verir), kolların dış uçlarını taşıyan **yüz halkası**.
- **Kollar:** her kol radyal × enine bir ızgaradan (`_serit_ag`) kurulur; yüz göbeğe doğru içbükey (`y_cana`), kol kesiti ortada 5,5 mm bombeli; Solidify (2,2 cm) + açıya bağlı pah. Desen: 5 geniş kol, ortasında ~5 mm oluk (iki yarım kol).
- **Göbek:** kolların birleştiği basamaklı disk, 5 altıgen bijon (`krom`), küçük düz koyu kapak (logo / yazı yok).
- **Fren:** havalandırmalı disk görünümü (iki yüzey arasında ince boşluk) + koyu şapka; **kaliper** diskin arka üstünü saran yuvarlatılmış yay blok (`kaliper`, grafit — marka imza rengi değil), ayrı düğüm `kaliper-{on,arka}-{sol,sag}`.
- **Boyut:** tekerlek ve kaliper ağı bir kez kurulur, dört düğüm aynı ağı paylaşır; sağ taraf düğüm ölçeği y = −1 ile aynalanır (three.js ters determinantta yüz yönünü kendisi çevirir). GLB 0,61 → 0,63 MB, gzip ~319 → ~337 kB (paylaşımsız deneme: 0,72 MB / 387 kB).
**Sitede (`modelArac.ts`):** yeni malzemeler `jant-ic`, `kaliper`; kaliper tekerlek grubunun dönmeyen çocuğu (yalnızca `ic` döner). Eski GLB'de kaliper yoksa atlanır.
**Denenen:** (1) çift kol (V), uçta dudakla kaynaşacak şekilde genişleyen → uçlar "dokunaç" gibi kıvrıldı. (2) aero kapaklı yüz (5 geniş dolgu, dar yarıklar) → pervaneye benzedi. (3) yüz halkası + düz sabit genişlikte çift kol (V) → temiz ama kalabalık. (4) yüz halkası + 5 geniş oluklu kol → seçildi (sade, modern, uzaktan da okunuyor). Kol yarım genişliği 10,5 → 13,5 mm'ye çıkarıldı (ilk hâli sitede ince kaldı); namlu 0,2 → 0,09 (parlak kâse etkisi).
**Kontroller:** typecheck, lint, build sorunsuz. Playwright (swiftshader): geliştirme sunucusunda sol / sağ tekerlek yakın plan (aynalama doğru); `vite preview` ile `/deneme/arac-3d` (dış, "İçeri gir", `?gorunum=parcalar&akis=dc`) ve `/araclar/togg-t10f?renk=beyaz` — 1366 / 390, konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-09-adim45-jant-once-sonra.webp` (üstte sitede önce / sonra, altta Blender önizlemesi).

### 2026-12-09 (5) — Adım 46: koltuklar
**Tespit (önce):** koltuklar kodla yuvarlatılmış kutulardı (oturak + sırt + küçük kutu baş desteği); düz yüzeyler, yanak yok, iki ton yok; arka sıra tek kutu.
**Yöntem (`arac_modeli.py` → `koltuklar()`, `koltuk_takimi()`, `_yastik()`):**
- Her yastık (oturak, sırt, baş desteği) bir eksen boyunca dizilmiş **kapalı enine kesitlerden** kurulur (`_yastik`): üstte 17 nokta, altta 5 nokta; uçlar kapak; Subdivision Surface.
- Üst yüz yüksekliği `_ust_profil()`: oturuş merkezinden uzaklaştıkça hafif yükselir, dış kenarda **yanak** (yan destek) yükselir. Ön koltukta tek oturuş yeri, arka sırada üç (dış ikisi belirgin, orta düz).
- **Oturak:** önde uyluk desteği 1,8 cm yüksek, yanaklar önde alçalır; arka kenar sırtın altına girer. **Sırt:** 0,2 rad arkaya yatık (sitedeki iç mekânla aynı), belde 1,2 cm bel desteği, yanak belde en derin, omuza doğru %75 azalır; sırt omuzda %10 daralır.
- **İki ton:** oturuş yerinin ortasındaki şerit `koltuk-orta` (bir ton açık), yanaklar `koltuk`; iki malzemenin sınır kenarlarına kırışık (0,75) → alt bölümlemede dikiş hattı gibi belirgin çizgi.
- **Baş destekleri:** küçük yastık (n = 9), sırtın üstünde, iki krom çubukla; ön koltuklarda birer, arka sırada iki dış yerde.
- Koltukların altında koyu plastik kaide. Yerleşim sitedeki `KOLTUK` sabitleriyle aynı (ön x 0,15, |y| 0,37; arka x −0,98) → kamera "İçeri gir" bakış noktaları değişmedi.
**Sitede:** `modelArac.ts` → `ic-koltuk` düğümü iç mekân grubuna eklenir (patlatılmış görünümde onunla gizlenir); malzemeler `koltuk` (#1c1f22), `koltuk-orta` (#2f3439) — eski kod koltuklarının tonları. `ic.ts` → `modelKoltuklari` seçeneği: modelde kutu koltuk ve baş desteği çizilmez. Orta konsol, kol dayama, direksiyon, ekran kodla kalmaya devam ediyor. Eski GLB'de `ic-koltuk` yoksa kodla.
**Denenen:** (1) alt bölümleme seviye 2 → GLB 0,63 → 0,86 MB (gzip 337 → 445 kB); (2) seviye 1 + yumuşak gölgeleme → 0,70 MB (gzip 373 kB), sitedeki bakış uzaklığında görünüm aynı (yan yana karşılaştırıldı; yalnızca sırt üst köşesinde çok hafif köşelenme) → seviye 1 seçildi (`KOLTUK_ALT`).
**Kontroller:** typecheck, lint, build sorunsuz. Playwright (swiftshader): geliştirme sunucusunda iç mekân (sürücü bakışı, ön panelden arkaya, kapısız yandan); `vite preview` ile `/deneme/arac-3d` (dış, "İçeri gir", `?gorunum=parcalar`) ve `/en/araclar/kia-ev9` — 1366 / 390, konsol hatası 0, yatay taşma 0; patlatılmış görünümde koltuklar gizli.
Ekran: `arac-3d-ekran/2026-12-09-adim46-koltuk-once-sonra.webp` (sol önce, sağ sonra; üstte ön panelden arkaya, altta kapılar gizli yandan).

### 2026-12-09 (6) — Adım 47: direksiyon
**Tespit (önce):** sürücü bakışında en çok göze batan parça kodla yapılmış direksiyondu: ince torus, üç düz açık gri kutu kol, düz silindir göbek.
**Yöntem (`arac_modeli.py` → `direksiyon()`):** sitedeki yer ve eğimle aynı (merkez three.js (0,55, 0,96, −0,37), üst 0,42 rad öne yatık). Yerel eksenler (yan / yukarı / sürücüye) üzerinde:
- **Simit:** 80 noktalı yol (alt kısım yumuşak geçişle düzleşir — D biçimi), her noktada 12 noktalı elips kesit (1,45 × 1,85 cm; saat 3 / 9 hizasında %12 kalın) süpürülür; malzeme koltuklarla aynı koyu `koltuk`.
- **Kollar:** iki yan (hafif aşağı) + bir alt kol; göbekte geniş, simitte dar; simidin 2,4 cm gerisinden başlar (çanak); pahlı, `ic-trim`.
- **Göbek:** logosuz, kubbeli yastık (`ic-panel`) + ince trim halkası; arkada konik kolon kapağı.
**Sitede:** `modelArac.ts` → `ic-direksiyon` iç mekân grubuna; `ic.ts` → `modelDireksiyon`: kod direksiyonu çizilmez. Sürücü göstergesi ve orta ekran kodla kalıyor.
**Denenen:** göbek yarıçapı 7 cm → sitede kolları büyük ölçüde örtüyordu; 6 cm, kollar göbekte 4,8 cm'den başlıyor.
**Boyut:** GLB 0,70 → 0,73 MB (gzip 373 → 393 kB; gün başına göre +74 kB: jant +18, koltuk +36, direksiyon +20).
**Kontroller:** typecheck, lint, build sorunsuz. Playwright (swiftshader): sürücü bakışı önce / sonra (geliştirme sunucusu); `vite preview` ile `/deneme/arac-3d` (dış, "İçeri gir", `?gorunum=parcalar&akis=ac`) ve `/az/araclar/togg-t10f` — 1366 / 390, konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-09-adim47-direksiyon-once-sonra.webp` (sol önce, sağ sonra).

### 2026-12-10 — Adım 48: orta konsol
**Durum:** SORULAR.md'de yeni yanıt yok (22–40); `sorular.xlsx`'te yeni yanıt yok (8–10, 13, 16, 18–31 boş); `veriler/` içinde yeni veri yok. `origin/gelistirme` zaten dalda. Eski adım 48 ("ince ayar") bölündü: 48 konsol, 49 ekranlar, 50 ince ayar.
**Tespit (önce):** iç mekânda kodla kalan en kaba parça orta konsoldu: düz yuvarlatılmış kutu + üstünde ayrı kutu kol dayama; panelin altındaki Blender tüneliyle de ayrı parça gibi duruyordu.
**Yöntem (`arac_modeli.py` → `orta_konsol()`, `_konsol_govdesi()`, `_oy()`):**
- **Gövde:** x −0,25 … 0,97 boyunca 13 kapalı kesit (alt düz, yanlar hafif bombeli, üst omuzlar yuvarlak); üst yükseklik `KONSOL_UST` eğrisi (arkada 0,575, ortada 0,565, önde panelin alt yüzüne 0,75'e yükselir → panelle kaynaşır), yarım genişlik 0,10–0,11 (koltuk yanaklarına değmez). Yan üst bantta açık `ic-trim`, alt kenarlarda kırışık; alt bölümleme.
- **Bardaklıklar:** x 0,265 ve 0,375'te yarıçap 3,7 cm, 6,5 cm derin; lathe silindir boolean (EXACT) ile oyulur, oyuk duvarı `plastik`; üstte ince trim halka, altta ortası hafif çukur kauçuk taban diski.
- **Telefon yuvası:** öne yükselen kısımda 17 × 14,4 cm, 1,6 cm derin, köşeleri pahlı kutu boolean'ı; kutunun alt köşeleri yüzeye ışınla oturtulur (yuvanın tabanı yüzeyin eğimini izler). Ön kenarında ince yeşil (`ic-isik`) ışık çizgisi — panel ve kapılardaki ortam ışığıyla aynı.
- **Kol dayama:** koltuklarla aynı `_yastik()` (koyu kenar, bir ton açık orta panel, sınırda dikiş kırışığı).
- `gosterge_paneli()` içindeki eski orta tünel kaldırıldı (konsolun ön ucu onun yerini alıyor).
**Sitede:** `modelArac.ts` → `ic-konsol` iç mekân grubuna (patlatılmış görünümde gizlenir); `ic.ts` → `modelKonsolu`: kod konsolu ve kol dayaması çizilmez. Eski GLB'de yoksa kodla.
**Denenen:** (1) lathe kesiciyi −90° döndürmek → kesici zeminin altına düştü, oyuk yok (dönüş yönü +90°). (2) kesiciyi normalleri düzeltmeden kullanmak → boolean oyuk açmadı; `_oy()` önce ekseni üst üste binen köşeleri birleştirip normalleri dışa çeviriyor. (3) kesicinin kapağı birleşmede düştüğü için oyuk dipsiz kalıyor, konsolun iç yüzü görünüyordu → ayrı taban diski. (4) Işık çizgisini tek yüzlü şerit yapmak → sitede kesik kesik göründü (yüz yönü / yüzeye gömülme) → kapalı ince tüp, yüzeyin 0,5 mm üstünde. (5) alt bölümleme 2 ↔ 1: sitedeki bakış uzaklığında aynı (yan yana karşılaştırıldı), seviye 1 GLB gzip'te 15 kB küçük → `KONSOL_ALT=1`.
**Boyut:** GLB 0,73 → 0,76 MB (gzip 393 → 410 kB; yalnızca 3D açılınca).
**Kontroller:** typecheck, lint, build sorunsuz. Playwright (swiftshader): geliştirme sunucusunda iç mekân 4 bakış (sürücü, konsol üstü, arka sıra, yolcu) önce / sonra; `vite preview` ile `/deneme/arac-3d` (dış, "İçeri gir", `?gorunum=parcalar&akis=ac`) ve `/araclar/togg-t10f` — 1366 / 390, konsol hatası 0, yatay taşma 0; patlatılmış görünümde konsol gizli.
Ekran: `arac-3d-ekran/2026-12-10-adim48-konsol-once-sonra.webp` (sol önce, sağ sonra; üstte konsol üstü, altta yolcu koltuğundan).

### 2026-12-10 (2) — Adım 49: orta ekran ve sürücü göstergesi
**Tespit (önce):** orta ekran 2 cm kalın, köşeleri keskin kutu çerçeve + düz düzlem; sürücü göstergesi düz, açık gri bir kutu (ekran gibi okunmuyordu) ve sürücü bakışında direksiyon simidinin arkasında kalıyordu.
**Yöntem (`arac_modeli.py` → `ekranlar()`, `ekran_paneli()`, `_yuvarlak_dikdortgen()`, `_cubuk()`):**
- Ekran yerel ekseni (sağ, yukarı, arka) üst kenarı öne yatık olacak şekilde kurulur (orta ekran 0,18 rad, gösterge 0,2 rad — sitedekiyle aynı). Gövde: köşeleri yuvarlak dikdörtgenden 4 halka (önde 1,5 mm pah, arkada 4 mm daralma) + arka kapak, yanlar yumuşak gölgeli `ic-panel`; önde parlak siyah çerçeve halkası (`siyah-parlak`; orta ekranda 8 mm, göstergede 6 mm); yüz ayrı malzeme (`ekran-yuz` / `gosterge-yuz`) ve UV'li (yüz düzleminde sağ / yukarı → u / v).
- Orta ekran 29 × 18 cm, 1,1 cm kalın; arkasından panelin üst yüzüne iki kısa koyu ayak.
- Sürücü göstergesi 25 × 8 cm. Yükseklik hesabı: sürücü gözü (x 0, z 1,23) ile simidin üst noktası (x ≈ 0,62, z ≈ 1,12) doğrultusu x 0,80'de z ≈ 1,09 → gösterge merkezi z 1,13 (alt kenar ≈ 1,09); panelin üst kenarına tek kalın koyu ayakla bağlanır.
**Sitede:** `ic.ts` → `modelEkrani`: kod ekranı ve gösterge kutusu çizilmez; `ekranYuzleri` ile iki tuval malzemesi döner — orta ekran mevcut doku, sürücü göstergesi için yeni `gostergeDokusu()` (yay biçiminde güç göstergesi, üstten araç silüeti, batarya çubuğu; yazı / rakam / birim YOK). glTF UV'leri için dokularda `flipY = false`. `modelArac.ts` → `ic-ekran` düğümü malzemeleri bu yüzlerle birlikte atanır; iç mekân grubunda (patlatılmış görünümde gizli). Eski GLB'de yoksa kod ekranları.
**Denenen:** (1) göstergeyi eskisi gibi panelin üst kenarına oturtmak (merkez z 1,072) → sürücü bakışında simit ve göbek göstergenin neredeyse tamamını örtüyordu. (2) z 1,13 + iki ince açık gri (`ic-trim`) ayak → görünür ama ayaklar cılız, "havada" duruyordu. (3) z 1,13 + tek kalın koyu ayak → seçildi; orta ekranın ayakları da koyu yapıldı.
**Boyut:** GLB 0,76 → 0,76 MB (gzip 410 → 418 kB).
**Kontroller:** typecheck, lint, build sorunsuz. Playwright (swiftshader): geliştirme sunucusunda sürücü, yolcu, ekran yakın planı ve gösterge bakışları; `vite preview` ile `/deneme/arac-3d` (dış, "İçeri gir", `?gorunum=parcalar&akis=dc`) ve `/en/araclar/kia-ev9` — 1366 / 390, konsol hatası 0, yatay taşma 0.
Ekran: `arac-3d-ekran/2026-12-10-adim49-ekranlar-once-sonra.webp` (sol önce, sağ sonra; üstte sürücü bakışı, altta yolcu koltuğundan).

### 2026-12-10 (3) — Adım 50: tavan döşemesi ve B direği
**Tespit (önce):** içeriden tavana bakınca gövdenin parlak siyah tavan yüzeyinin iç tarafı görünüyordu; sitedeki tavan ışığı (nokta ışık, three.js y 1,42) onu geniş, bembeyaz bir leke olarak yansıtıyordu. B direğinin iç yüzü çıplak gövdeydi (kapılar arasında ince gri şerit).
**Ölçüm:** gövdeye yukarı ışın: tavan x −0,70 … 0,38 arasında cam değil (öndeki / arkadaki camlar bu sınırlarda başlıyor), |y| ≈ 0,62'ye kadar; B direği x −0,05 … 0,06 (kapı kenarları), iç yüz y 0,68 (üst) … 0,78 (bel).
**Yöntem (`arac_modeli.py` → `tavan_dosemesi()`, `b_diregi()`, `tavan_ve_direkler()`):**
- **Döşeme:** 24 × 10 ızgara, her köşe tavanın 1,8 cm altına ışınla; uçlarda köşeler yuvarlanır, kenar sırası 2 cm aşağı kıvrılır (tavanla arası görünmez); aynalanır, normaller kabine. Malzeme `tavan`: mat koyu gri kumaş (sitede DoubleSide, pürüz 0,96).
- **Tavan lambası:** sitedeki ışığın hizasında (x −0,35) 11 × 22 cm köşeleri yuvarlak panel (`tavan-lamba`, sitede sıcak beyaz MeshBasic) + ince trim çerçeve.
- **B direği:** 7 yükseklikte direğin iç yüzüne ışınla 2,2 cm içeride, aşağıda 17 cm yukarıda 12,6 cm genişliğinde panel; kenarları gövdeye doğru döner (`ic-panel`). Üstte küçük koyu kemer bağlantısı, aşağı inen 4,4 cm genişliğinde kayış (`koltuk-orta`, koyu panelde okunsun diye bir ton açık).
**Sitede:** `modelArac.ts` → yeni malzemeler `tavan`, `tavan-lamba`; `ic-tavan` iç mekân grubuna (patlatılmış görünümde gizli). Kodla üretilen yedek araç değişmedi.
**Denenen:** (1) lamba 16 × 30 cm → tavanın büyük kısmını kaplayan "tavan lambası paneli" gibi duruyordu → 11 × 22 cm. (2) kemer bağlantısı açık gri `ic-trim`, kayış koyu `koltuk` → bağlantı büyük açık bir dikdörtgen gibi göze batıyordu, kayış görünmüyordu → bağlantı küçük ve koyu (`plastik`), kayış bir ton açık.
**Boyut:** GLB 0,76 → 0,77 MB (gzip 418 → 424 kB).
**Kontroller:** typecheck, lint, build sorunsuz. Playwright (swiftshader): geliştirme sunucusunda tavan, B direği (iki açı), arka sıra bakışları önce / sonra; `vite preview` ile `/deneme/arac-3d` (dış, "İçeri gir", `?gorunum=parcalar&akis=surus`) ve `/az/araclar/togg-t10f` — 1366 / 390, konsol hatası 0, yatay taşma 0; dış görünüşte döşeme camdan görünmüyor / taşmıyor.
Ekran: `arac-3d-ekran/2026-12-10-adim50-tavan-direk-once-sonra.webp` (sol önce, sağ sonra; üstte B direği, altta arka sıradan tavan).
