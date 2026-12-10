# 3D araç modeli (Blender betiği)

`/deneme/arac-3d` ve `/araclar/:slug` sayfalarındaki temsili araç bu klasördeki betikle üretilir.
Kullanıcı kararı (8 Aralık 2026): kodla (three.js ilkelleriyle) yapılan gövde "oyuncak gibi" duruyordu;
gövde Blender'da alt bölümlemeli yüzeylerle yeniden modellendi.

- Dışarıdan model, doku ya da görsel **yok**; her şey `arac_modeli.py` içinde sayılarla tanımlı.
- Markasız ve temsili: hiçbir gerçek aracın tasarımı, logosu, ızgarası ya da far imzası taklit edilmez.
- Ölçüler sitedeki sahneyle aynı (`src/arac3d/govde.ts` → `OLCU`: dingil arası 2,9 m, tekerlek yarıçapı 0,41 m …).

## Yeniden üretme

```bash
pip install bpy==5.3.0                     # Blender'ın Python modülü (Python 3.13)
python3 arac-modeli/arac_modeli.py --cikti /tmp/arac-ham.glb
npx @gltf-transform/cli@4 meshopt /tmp/arac-ham.glb src/arac3d/model/arac.glb \
  --level medium --quantize-normal 12 --quantize-position 16   # ~1,8 MB → ~0,5 MB (gzip ~0,26 MB)
```

Önizleme (Cycles, yalnızca geliştirirken bakmak için; `GORUNUM=7` ön sol tekerlek yakın planı, `JANT_DESENI=cift` alternatif jant; `KAPISIZ=1 GORUNUM=8,9` iç mekân, `GORUNUM=10` sürücü bakışı, `GORUNUM=11,12` orta konsol, `GORUNUM=13,14` ekranlar):

```bash
GORUNUM=0,1,2,3,4 python3 arac-modeli/arac_modeli.py --onizleme /tmp/onizleme --ad deneme
```

## GLB içeriği

| Düğüm | Açıklama |
|---|---|
| `govde` | Gövde + cam ev + tavan + ön / arka ışık şeridi (malzemeye göre ayrı parçalar) |
| `kapi-{on,arka}-{sol,sag}` | Kapılar (camıyla, 3 cm kalınlıkta; iç yüz `doseme`) + gömme kapı kolu; ön kapılarda yan ayna (adım 39) — sitede ön kenarından menteşelenir |
| `teker-{on,arka}-{sol,sag}` | Lastik, jant (dudak, koyu namlu, yüz halkası, 5 oluklu kol, göbek, bijonlar), fren diski; aks merkezinde, dönüş ekseni three.js'te z. Dört düğüm aynı ağı paylaşır, sağ taraf ölçek y = −1 (adım 45) |
| `ic-koltuk` | Ön iki koltuk + üç kişilik arka sıra (yanaklı yastıklar, iki tonlu orta panel, baş destekleri; adım 46) |
| `ic-direksiyon` | Direksiyon: D biçimli simit, üç kol, logosuz göbek, kolon kapağı (adım 47) |
| `ic-konsol` | Orta konsol: yumuşak gövde, iki bardaklık (boolean oyuk), telefon yuvası + yeşil ışık çizgisi, dikişli kol dayama (adım 48) |
| `ic-ekran` | Orta ekran + sürücü göstergesi: ince gövde, parlak siyah çerçeve, UV'li yüz (`ekran-yuz`, `gosterge-yuz` — sitede tuval dokusu), koyu ayaklar (adım 49) |
| `ic-tavan` | Tavan döşemesi (kenarları kıvrık), tavan lambası, B direği iç kaplamaları + emniyet kemerleri (adım 50) |
| `kaliper-{on,arka}-{sol,sag}` | Fren kaliperi; tekerlekle aynı merkezde, dönmez (adım 45) |

Malzeme adları (`boya`, `cam`, `krom`, `siyah-parlak`, `plastik`, `far`, `stop`, `doseme`, `lastik`, `jant`, `jant-ic`, `disk`, `jant-koyu`, `kaliper`, `ayna`, `koltuk`, `koltuk-orta`, `ekran-yuz`, `gosterge-yuz`, `tavan`, `tavan-lamba`)
sitede `src/arac3d/modelArac.ts` içinde three.js malzemeleriyle değiştirilir.
