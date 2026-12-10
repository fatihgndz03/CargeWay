"""
CargeWay — temsili, markasız elektrikli araç modeli (Blender betiği).

Kullanıcı kararı (8 Aralık 2026): kodla (three.js ilkelleriyle) yapılan araç "oyuncak gibi" duruyordu;
araç Blender'da, alt bölümlemeli (subdivision) yüzeylerle yeniden modelleniyor. Model YİNE tamamen bu
betikle üretilir: dışarıdan model, doku ya da görsel yok; hiçbir gerçek aracın tasarımı / logosu / far
imzası taklit edilmez (docs/arac-3d-plan.md → değişmez kurallar).

Çalıştırma (Blender 4.2+ ya da `pip install bpy`):
    python3 arac-modeli/arac_modeli.py --cikti src/arac3d/model/arac.glb [--onizleme klasor/]

Koordinatlar (Blender): +X aracın önü, +Y aracın SOLU, +Z yukarı. Birim metre.
glTF dışa aktarımında three.js'e (+X ön, +Y yukarı, −Z sol) dönüşür; sitedeki sahne ile aynı ölçüler
(src/arac3d/govde.ts → OLCU).

Yöntem: gövde, boy boyunca dizilmiş "istasyon"lardaki kesit noktalarından oluşan bir kafes (cage) ağdır.
Kafes yalnızca sol yarı için kurulur, Mirror + Subdivision Surface ile pürüzsüz, simetrik yüzey olur.
Cam ev, tavan, far / stop şeritleri kafes yüzlerine malzeme atanarak; kapılar kafesin kapı derzlerine
denk gelen istasyon / satır sınırlarından ayrılarak elde edilir (derzler alt bölümlemede de düzgün kalır).
"""

from __future__ import annotations

import argparse
import math
import os
import sys

import bpy  # bmesh'ten önce yüklenmeli (pip bpy)
import bmesh
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

# ---------------------------------------------------------------------------
# Ölçüler (src/arac3d/govde.ts → OLCU ile aynı)
# ---------------------------------------------------------------------------
GENISLIK = 1.94
YARIM_W = GENISLIK / 2
DINGIL = 2.9
ON_AKS = DINGIL / 2
ARKA_AKS = -DINGIL / 2
TEKER_R = 0.41
TEKER_W = 0.26
KAVIS = 0.475  # çamurluk kavisi yarıçapı
ARKA_UC = -2.36
ON_UC = 2.40

# Kapı derzleri (x). Ön kapı ön kenarı ön çamurluk kavisinin hemen arkasında.
ON_KAPI = (0.07, 0.98)
ARKA_KAPI = (-0.98, -0.05)


def sinirla(v, a=0.0, b=1.0):
    return max(a, min(b, v))


def yumusak(a, b, x):
    t = sinirla((x - a) / (b - a))
    return t * t * (3 - 2 * t)


def _egimler(noktalar):
    """Monoton kübik Hermite (Fritsch–Carlson / PCHIP) teğetleri: aşma (overshoot) yok, düz bölümler düz kalır."""
    xs = [p[0] for p in noktalar]
    vs = [p[1] for p in noktalar]
    n = len(xs)
    d = [(vs[i + 1] - vs[i]) / (xs[i + 1] - xs[i]) for i in range(n - 1)]
    m = [0.0] * n
    m[0], m[-1] = d[0], d[-1]
    for i in range(1, n - 1):
        if d[i - 1] * d[i] <= 0:
            m[i] = 0.0  # yerel tepe / çukur ya da düz bölüm
        else:
            h0, h1 = xs[i] - xs[i - 1], xs[i + 1] - xs[i]
            w1, w2 = 2 * h1 + h0, h1 + 2 * h0
            m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    return m


_EGIM_ONBELLEK = {}


def egri(noktalar, x):
    """Kontrol noktalarından geçen yumuşak eğri: [(x, değer), ...] (x artan).

    Adım 43: önceden her aralıkta ayrı smoothstep kullanılıyordu; bu, HER kontrol noktasında eğimi sıfıra
    indiriyordu → alçalan kaput / bel çizgisinde basamak (kaputun ön ortasındaki "dalga"). Artık monoton
    kübik Hermite: eğim noktalar arasında süreklidir, eğri yine noktalardan geçer ve aşma yapmaz.
    """
    if x <= noktalar[0][0]:
        return noktalar[0][1]
    if x >= noktalar[-1][0]:
        return noktalar[-1][1]
    anahtar = tuple(noktalar)
    m = _EGIM_ONBELLEK.get(anahtar)
    if m is None:
        m = _EGIM_ONBELLEK[anahtar] = _egimler(noktalar)
    for i, ((x0, v0), (x1, v1)) in enumerate(zip(noktalar, noktalar[1:])):
        if x <= x1:
            h = x1 - x0
            t = (x - x0) / h
            t2, t3 = t * t, t * t * t
            return (
                (2 * t3 - 3 * t2 + 1) * v0
                + (t3 - 2 * t2 + t) * h * m[i]
                + (-2 * t3 + 3 * t2) * v1
                + (t3 - t2) * h * m[i + 1]
            )
    return noktalar[-1][1]


# ---------------------------------------------------------------------------
# Silüet (x'e bağlı profil eğrileri)
# ---------------------------------------------------------------------------

# Gövde yarım genişliği (orta yükseklikte)
HW = [(ARKA_UC, 0.80), (-2.22, 0.905), (-1.95, 0.955), (-1.2, 0.97), (1.2, 0.97), (1.95, 0.95), (2.25, 0.89), (ON_UC, 0.80)]
# Taban (alt kenar) yüksekliği
TABAN = [(ARKA_UC, 0.44), (-2.2, 0.33), (-1.98, 0.24), (1.98, 0.24), (2.22, 0.28), (ON_UC, 0.34)]
# Bel çizgisi / omuz (yanda camın alt kenarı; önde kaput kenarı, arkada bagaj kenarı)
BEL = [(ARKA_UC, 1.00), (-2.15, 1.05), (-1.4, 1.035), (0.2, 0.985), (1.15, 0.955), (1.9, 0.865), (2.25, 0.765), (ON_UC, 0.63)]
# Tavan (orta çizgi) — kupa-SUV: uzun, alçalan arka cam
TAVAN = [(-2.36, 1.06), (-2.12, 1.11), (-1.75, 1.30), (-1.15, 1.50), (-0.45, 1.585), (0.2, 1.585), (0.6, 1.50), (1.16, 1.01), (1.6, 0.95), (2.0, 0.88), (2.25, 0.78), (2.4, 0.62)]
# Ön cam alt kenarı ve tavanın ön / arka sınırları (cam bölgeleri için)
ON_CAM_ALT = 1.16
ARKA_STOP_Z = 0.93  # arka stop şeridinin ortadaki yüksekliği (adım 44)
ON_KAPANMA = 0.55
ARKA_KAPANMA = 0.30
ON_CAM_UST = 0.40
ARKA_CAM_UST = -0.62
ARKA_CAM_ALT = -2.0


def kavis_yuksekligi(x):
    """Çamurluk kavisinin alt kenar yüksekliği (tekerleğin üstünde yarım daire); kavis dışında None."""
    for aks in (ON_AKS, ARKA_AKS):
        d = abs(x - aks)
        if d < KAVIS + 0.06:
            dd = min(d, KAVIS)
            return TEKER_R + 0.02 + math.sqrt(max(KAVIS * KAVIS - dd * dd, 0.0)) * 1.02
    return None


def dudak(x):
    """Çamurluk dudağı genişlemesi (kavis çevresinde hafif kas)."""
    e = 0.0
    for aks in (ON_AKS, ARKA_AKS):
        d = abs(x - aks)
        e = max(e, 0.04 * (1 - yumusak(0.40, 0.95, d)))
    return e


SATIRLAR = 11  # kesit başına nokta (sol yarı): alt orta → tavan orta


def kesit(x):
    """Sol yarı kesit noktaları [(y, z), ...] — alt ortadan başlayıp yan yüzden tavana."""
    hw = egri(HW, x)
    taban = egri(TABAN, x)
    bel = egri(BEL, x)
    tavan = egri(TAVAN, x)
    gh = max(tavan - bel, 0.0)  # cam evin yüksekliği
    s = yumusak(0.08, 0.32, gh)  # 0: kaput / bagaj, 1: kabin
    fl = dudak(x)
    kv = kavis_yuksekligi(x)

    alt_yan = taban + 0.11
    if kv is not None:
        alt_yan = max(alt_yan, kv)
    # Çamurluk içinde alt yüz kavis yüksekliğine kalkar (tekerlek boşluğu)
    alt_ic_z = taban if kv is None else max(taban, kv - 0.02)
    alt_ic_y = hw * 0.80 if kv is None else hw * 0.60

    orta_z = alt_yan + (bel - alt_yan) * 0.42
    noktalar = [
        (0.0, taban),  # 0 alt orta
        (alt_ic_y, alt_ic_z),  # 1 alt dış
        (hw * 0.955 + fl * 0.8, alt_yan),  # 2 marşpiyel / kavis kenarı
        (hw + fl, orta_z),  # 3 yan yüz (en geniş)
        (hw * 0.993 + fl * 0.7, bel - 0.085),  # 4 omuz altı
        (hw * 0.955, bel),  # 5 omuz / bel çizgisi
    ]
    # Cam ev (kabinde) ya da kaput / bagaj sırtı (s≈0)
    y6 = hw * (0.905 - 0.03 * s)
    z6 = bel + 0.012 + 0.01 * (1 - s)
    y7 = hw * (0.70 + 0.05 * (1 - s))
    z7 = bel + max(gh - 0.075, 0.0) * s + 0.035 * (1 - s)
    y8 = hw * (0.58 + 0.04 * (1 - s))
    z8 = bel + max(gh - 0.02, 0.0) * s + 0.05 * (1 - s)
    y9 = hw * 0.30
    z9 = bel + max(gh, 0.0) * s + 0.06 * (1 - s)
    noktalar += [(y6, z6), (y7, z7), (y8, z8), (y9, z9 + 0.004), (0.0, z9 + 0.008)]
    assert len(noktalar) == SATIRLAR
    # Uçlarda kapanma: üstten bakışta yuvarlak köşe (süperelips), yandan bakışta üst / alt yuvarlanır
    for bas, son, uz, p in ((ON_UC - ON_KAPANMA, ON_UC, ON_KAPANMA, 2.6), (ARKA_UC + ARKA_KAPANMA, ARKA_UC, ARKA_KAPANMA, 3.6)):
        t = (x - bas) / (son - bas)
        if t > 0:
            k = (1 - min(t, 1.0) ** p) ** (1 / p)
            ky = k
            kz = 0.55 + 0.45 * k
            zc = taban + (bel - taban) * 0.55
            noktalar = [(y * ky, zc + (z - zc) * kz) for (y, z) in noktalar]
    return noktalar


def istasyonlar():
    """Boy boyunca istasyonlar: kapı derzleri ve kavis çevresinde sıklaşan, derzlere tam denk gelen x'ler."""
    sabit = {ARKA_UC, ON_UC, *ON_KAPI, *ARKA_KAPI}
    xs = set(sabit)
    adim = 0.10
    x = ARKA_UC
    while x < ON_UC:
        xs.add(round(x, 4))
        x += adim
    # Kavis çevresinde sık istasyon (kavis biçimi düzgün çıksın)
    for aks in (ON_AKS, ARKA_AKS):
        for i in range(-12, 13):
            xs.add(round(aks + i * (KAVIS + 0.06) / 12, 4))
    # Uçlarda sık (burun / kuyruk kavisi)
    for i in range(1, 12):
        xs.add(round(ARKA_UC + ARKA_KAPANMA * (i / 12) ** 1.6, 4))
        xs.add(round(ON_UC - ON_KAPANMA * (i / 12) ** 1.6, 4))
    xs = sorted(xs)
    # Derzlere çok yakın istasyonları at (ince üçgen / şerit olmasın)
    sonuc = []
    for x in xs:
        if x not in sabit and any(abs(x - s) < 0.035 for s in sabit):
            continue
        if sonuc and abs(x - sonuc[-1]) < 0.012 and x not in sabit:
            continue
        sonuc.append(x)
    return sonuc


# ---------------------------------------------------------------------------
# Malzemeler (glTF'e PBR olarak aktarılır; sitede three.js tarafında ayarlanır)
# ---------------------------------------------------------------------------

def malzeme(ad, renk, metal=0.0, puruz=0.5, yayma=None, alfa=1.0, kaplama=0.0):
    m = bpy.data.materials.get(ad) or bpy.data.materials.new(ad)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*renk, 1.0)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = puruz
    if kaplama:
        b.inputs["Coat Weight"].default_value = kaplama
        b.inputs["Coat Roughness"].default_value = 0.03
    if yayma:
        b.inputs["Emission Color"].default_value = (*yayma, 1.0)
        b.inputs["Emission Strength"].default_value = 3.0
    if alfa < 1.0:
        b.inputs["Alpha"].default_value = alfa
        try:
            m.surface_render_method = "BLENDED"
        except AttributeError:
            pass
    return m


def malzemeleri_kur():
    return {
        "boya": malzeme("boya", (0.62, 0.65, 0.68), metal=0.55, puruz=0.28, kaplama=1.0),
        "cam": malzeme("cam", (0.02, 0.025, 0.03), metal=0.0, puruz=0.04, alfa=0.82),
        "krom": malzeme("krom", (0.8, 0.82, 0.84), metal=1.0, puruz=0.12),
        "siyah": malzeme("siyah-parlak", (0.012, 0.013, 0.015), metal=0.2, puruz=0.18, kaplama=1.0),
        "plastik": malzeme("plastik", (0.025, 0.026, 0.028), metal=0.0, puruz=0.7),
        "far": malzeme("far", (0.9, 0.95, 1.0), yayma=(0.85, 0.92, 1.0)),
        "stop": malzeme("stop", (0.6, 0.02, 0.02), yayma=(1.0, 0.04, 0.03)),
        "lastik": malzeme("lastik", (0.018, 0.018, 0.019), puruz=0.88),
        "jant": malzeme("jant", (0.72, 0.74, 0.76), metal=1.0, puruz=0.22),
        "jant-koyu": malzeme("jant-koyu", (0.08, 0.085, 0.09), metal=0.9, puruz=0.35),
        "disk": malzeme("disk", (0.35, 0.36, 0.37), metal=1.0, puruz=0.45),
        # Jant ayrıntısı (adım 45): namlu içi koyu, fren kaliperi grafit (markasız, imza rengi yok)
        "jant-ic": malzeme("jant-ic", (0.09, 0.095, 0.1), metal=1.0, puruz=0.55),
        "kaliper": malzeme("kaliper", (0.06, 0.065, 0.07), metal=0.3, puruz=0.4, kaplama=0.6),
        "doseme": malzeme("doseme", (0.05, 0.052, 0.056), puruz=0.8),
        "ayna": malzeme("ayna", (0.55, 0.58, 0.6), metal=1.0, puruz=0.04),
        # İç mekân (adım 42): yumuşak dokulu koyu panel, açık gri trim, yeşil (#22c55e) ortam ışığı
        "ic-panel": malzeme("ic-panel", (0.022, 0.024, 0.027), puruz=0.75),
        "ic-trim": malzeme("ic-trim", (0.16, 0.17, 0.18), metal=0.1, puruz=0.55),
        "ic-isik": malzeme("ic-isik", (0.13, 0.77, 0.37), yayma=(0.13, 0.77, 0.37)),
        # Koltuklar (adım 46): koyu yanaklar, bir ton açık orta panel, koyu plastik taban
        "koltuk": malzeme("koltuk", (0.022, 0.024, 0.027), puruz=0.85),
        "koltuk-orta": malzeme("koltuk-orta", (0.055, 0.058, 0.064), puruz=0.92),
        # Ekran yüzleri (adım 49): sitede tuval dokusuyla değiştirilir; önizlemede koyu, hafif parlayan cam
        "ekran-yuz": malzeme("ekran-yuz", (0.02, 0.04, 0.035), puruz=0.1, yayma=(0.02, 0.12, 0.06)),
        # Tavan döşemesi (adım 50): mat koyu gri kumaş; tavan lambası sıcak beyaz
        "tavan": malzeme("tavan", (0.07, 0.075, 0.08), puruz=0.95),
        "tavan-lamba": malzeme("tavan-lamba", (0.9, 0.85, 0.78), yayma=(1.0, 0.92, 0.8)),
        "gosterge-yuz": malzeme("gosterge-yuz", (0.02, 0.04, 0.035), puruz=0.1, yayma=(0.02, 0.12, 0.06)),
    }


# ---------------------------------------------------------------------------
# Gövde kafesi
# ---------------------------------------------------------------------------

def yuz_malzemesi(x0, x1, satir, z_ort):
    """Kafes yüzünün (iki istasyon × iki satır arası) malzeme adı."""
    xm = (x0 + x1) / 2
    gh = egri(TAVAN, xm) - egri(BEL, xm)
    # Cam ev: satır 5 bel çıtası, 6 yan cam, 7 tavan rayı / direk, 8–9 tavan (ön / arka camda cam)
    if satir >= 5 and gh > 0.12:
        tavan_bolgesi = ARKA_CAM_UST < xm < ON_CAM_UST
        if satir == 5:
            return "krom"
        if satir == 6:
            if ARKA_KAPI[1] < xm < ON_KAPI[0]:
                return "siyah"  # B direği
            return "cam"
        if satir == 7:
            return "siyah"
        return "siyah" if tavan_bolgesi else "cam"
    # Ön ışık şeridi (adım 40) ve arka stop şeridi (adım 44) kafes yüzü değil, yüzeye oturan ince ayrı
    # şeritler (on_yuz); ön / arka tampon gövde renginde, hava girişi ve difüzör ayrı panel.
    # Alt bölge (marşpiyel, gövde altı): mat siyah plastik
    if satir <= 1:
        return "plastik"
    return "boya"


def govde_olustur(mz):
    xs = istasyonlar()
    me = bpy.data.meshes.new("govde")
    bm = bmesh.new()
    grid = []
    for x in xs:
        satir = []
        for (y, z) in kesit(x):
            satir.append(bm.verts.new((x, y, z)))
        grid.append(satir)

    adlar = list(mz.keys())
    for ad in adlar:
        me.materials.append(mz[ad])
    indeks = {ad: i for i, ad in enumerate(adlar)}

    # Bölge etiketi (kapıları ayırmak için): yüz katmanı
    bolge = bm.faces.layers.int.new("bolge")
    for i in range(len(xs) - 1):
        for j in range(SATIRLAR - 1):
            f = bm.faces.new((grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]))
            z_ort = sum(v.co.z for v in f.verts) / 4
            f.material_index = indeks[yuz_malzemesi(xs[i], xs[i + 1], j, z_ort)]
            xm = (xs[i] + xs[i + 1]) / 2
            b = 0
            if 2 <= j <= 6:  # marşpiyelin üstünden cam üst kenarına kadar
                if ON_KAPI[0] <= xm <= ON_KAPI[1]:
                    b = 1
                elif ARKA_KAPI[0] <= xm <= ARKA_KAPI[1]:
                    b = 2
            f[bolge] = b

    # Uçlar ayrı kapak gerektirmez: son istasyonda kesit simetri düzlemine kapanır (y = 0).
    # Yüz yönleri dışa baksın (glTF / three.js arka yüz ayıklaması için)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()
    # Kırışıklar (crease): omuz çizgisi, cam alt kenarı, marşpiyel / kavis kenarı
    crease = bm.edges.layers.float.get("crease_edge") or bm.edges.layers.float.new("crease_edge")
    for i in range(len(xs) - 1):
        xm = (xs[i] + xs[i + 1]) / 2
        kabinde = egri(TAVAN, xm) - egri(BEL, xm) > 0.12
        for j, c in ((2, 1.0), (4, 0.35), (5, 0.95), (6, 1.0), (7, 0.8)):
            if j >= 6 and not kabinde:
                continue  # kaput / bagajda cam hattı kırışığı olmasın (yüzey göçük görünüyordu)
            if j in (4, 5) and xm > ON_UC - ON_KAPANMA:
                # Burunda bel / omuz kırışıkları yumuşar: uçta tek noktada birleşen keskin çizgiler
                # kaputun ortasında çukur gibi görünüyordu (adım 40)
                c *= 1 - 0.85 * yumusak(ON_UC - ON_KAPANMA, ON_UC - 0.12, xm)
            e = bm.edges.get((grid[i][j], grid[i + 1][j]))
            if e:
                e[crease] = c
    bm.to_mesh(me)
    bm.free()

    ob = bpy.data.objects.new("govde", me)
    bpy.context.collection.objects.link(ob)
    for p in me.polygons:
        p.use_smooth = True
    ayna = ob.modifiers.new("ayna", "MIRROR")
    ayna.use_axis = (False, True, False)
    ayna.use_clip = True
    ayna.use_mirror_merge = True
    alt = ob.modifiers.new("alt", "SUBSURF")
    alt.levels = 2
    alt.render_levels = 2
    return ob


def uygula(ob):
    bpy.context.view_layer.objects.active = ob
    for o in bpy.context.selected_objects:
        o.select_set(False)
    ob.select_set(True)
    for m in list(ob.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)



DERZ = 0.0035  # kapı kenarı başına derz boşluğu (m); iki kapı arasında 2 × DERZ


def derz_boslugu(bm):
    """Kapının ön / arka / alt kenarını içeri çeker: gövdeyle arasında gerçek bir aralık (derz) kalsın.
    Üst kenar (cam üstü) tavan rayına dayandığı için çekilmez."""
    bm.verts.ensure_lookup_table()
    sinir = {v for e in bm.edges if e.is_boundary for v in e.verts}
    xs = [v.co.x for v in bm.verts]
    zs = [v.co.z for v in sinir]
    x0, x1 = min(xs), max(xs)
    z0 = min(zs)
    for v in sinir:
        if v.co.x - x0 < 0.02:
            v.co.x += DERZ
        elif x1 - v.co.x < 0.02:
            v.co.x -= DERZ
        if v.co.z - z0 < 0.03:
            v.co.z += DERZ


def burun_yumusat(govde, iterasyon=None):
    """Adım 43: burun ucunda kesitler simetri düzleminde tek çizgiye kapandığı için (kutup) kaputun ön
    ortasında, ışık şeridinin üstünde küçük bir "V" sıkışması kalıyordu. Alt bölümlemeden sonra yalnızca
    burun ucundaki köşeler, uca yaklaştıkça artan sayıda Laplace yumuşatmasından geçer (kapılar etkilenmez)."""
    iterasyon = int(os.environ.get("BURUN_YUMUSAT", 10)) if iterasyon is None else iterasyon
    if iterasyon <= 0:
        return
    bm = bmesh.new()
    bm.from_mesh(govde.data)
    for k in range(iterasyon):
        # Uca yakın bölge daha çok yumuşar: sınır her turda biraz öne kayar (yumuşak geçiş, kenar izi yok)
        sinir = ON_UC - 0.30 + 0.20 * k / max(iterasyon - 1, 1)
        vs = [v for v in bm.verts if v.co.x > sinir and v.co.z > 0.38]
        bmesh.ops.smooth_vert(bm, verts=vs, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.to_mesh(govde.data)
    bm.free()
    govde.data.update()


def kapilari_ayir(govde):
    """Alt bölümleme uygulandıktan sonra bölge katmanına göre 4 kapıyı ayrı nesneye ayırır."""
    uygula(govde)
    burun_yumusat(govde)
    me = govde.data
    bolge = me.attributes.get("bolge")
    kapilar = {}
    for kod, on in ((1, True), (2, False)):
        for sol in (True, False):
            ad = f"kapi-{'on' if on else 'arka'}-{'sol' if sol else 'sag'}"
            bm = bmesh.new()
            bm.from_mesh(me)
            lay = bm.faces.layers.int.get("bolge")
            sil = [f for f in bm.faces if not (f[lay] == kod and ((f.calc_center_median().y > 0) == sol))]
            bmesh.ops.delete(bm, geom=sil, context="FACES")
            derz_boslugu(bm)
            kme = bpy.data.meshes.new(ad)
            bm.to_mesh(kme)
            bm.free()
            for m in me.materials:
                kme.materials.append(m)
            kob = bpy.data.objects.new(ad, kme)
            bpy.context.collection.objects.link(kob)
            kapilar[ad] = kob
    # Gövdeden kapı yüzlerini çıkar
    bm = bmesh.new()
    bm.from_mesh(me)
    lay = bm.faces.layers.int.get("bolge")
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f[lay] > 0], context="FACES")
    bm.to_mesh(me)
    bm.free()
    return kapilar




# ---------------------------------------------------------------------------
# Ön yüz: ince ışık şeridi ve alt hava girişi paneli (adım 40)
# ---------------------------------------------------------------------------

def on_serit(ad, agac, z, yay, yukseklik, malzeme, ofset=0.002, n=56, uc_incelme=0.0, z_yukselme=0.0, merkez_x=ON_UC - 0.75, arka=False):
    """Ön (arka=True ise arka) yüzeye oturan yatay şerit. Işınlar burnun / kuyruğun gerisindeki bir noktadan
    yelpaze gibi (±yay derece) gönderilir; böylece şerit köşelerden yana doğru sarılabilir. Uçlara doğru
    incelir / yükselir."""
    xyon = -1.0 if arka else 1.0
    bm = bmesh.new()
    alt, ust = [], []
    for k in range(n + 1):
        u = -1 + 2 * k / n
        aci = math.radians(yay) * u
        t = abs(u)
        h = yukseklik * (1 - uc_incelme * yumusak(0.6, 1.0, t))
        zz = z + z_yukselme * t * t
        yon = Vector((xyon * math.cos(aci), math.sin(aci), 0))
        satir = []
        for dz in (-h / 2, h / 2):
            konum, normal, _, _ = agac.ray_cast(Vector((merkez_x, 0, zz + dz)), yon)
            if konum is None:
                raise RuntimeError(f"{ad}: açı {math.degrees(aci):.0f}° z={zz + dz:.2f} hizasında yüzey yok")
            satir.append(bm.verts.new(konum + normal * ofset))
        alt.append(satir[0])
        ust.append(satir[1])
    for k in range(n):
        if arka:  # arkada yelpaze ters yönde döner: normal yine dışa baksın
            bm.faces.new((alt[k], ust[k], ust[k + 1], alt[k + 1]))
        else:
            bm.faces.new((alt[k], alt[k + 1], ust[k + 1], ust[k]))  # normal dışa
    me = bpy.data.meshes.new(ad)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(malzeme)
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new(ad, me)
    bpy.context.collection.objects.link(ob)
    return ob


def on_yuz(mz, govde):
    bm = bmesh.new()
    bm.from_mesh(govde.data)
    agac = BVHTree.FromBMesh(bm)
    parcalar = [
        on_serit("on-isik", agac, 0.60, 62, 0.022, mz["far"], uc_incelme=0.4, z_yukselme=0.05),
        # Işın başlangıcı çamurluk kavisinin önünde: kavis bölgesinde alt yüz yükseldiği için ışın önce alt
        # yüze çarpıyor, panel aracın altına yerleşiyordu
        on_serit("hava-girisi", agac, 0.45, 42, 0.08, mz["siyah"], ofset=0.003, uc_incelme=0.8, merkez_x=ON_UC - 0.36),
        # Arka yüz (adım 44): kalın stop bandı (kafes satırı) yerine köşelere sarılan ince stop şeridi ve
        # altta parlak siyah difüzör paneli — ön yüzün arka karşılığı
        on_serit("stop-serit", agac, ARKA_STOP_Z, 64, 0.026, mz["stop"], uc_incelme=0.35, z_yukselme=0.03, merkez_x=ARKA_UC + 0.6, arka=True),
        on_serit("difuzor", agac, 0.575, 54, 0.13, mz["siyah"], ofset=0.003, uc_incelme=0.3, merkez_x=ARKA_UC + 0.45, arka=True),
    ]
    bm.free()
    bpy.ops.object.select_all(action="DESELECT")
    for p in parcalar:
        p.select_set(True)
    govde.select_set(True)
    bpy.context.view_layer.objects.active = govde
    bpy.ops.object.join()

# ---------------------------------------------------------------------------
# Kapı donanımı: yan aynalar ve gömme kapı kolları (adım 39)
# ---------------------------------------------------------------------------

def yuzey_noktasi(ob, x, z, sol=True):
    """Kapının dış yüzeyinde (x, z) hizasındaki nokta ve normal: yandan içeri ışın gönderilir."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    agac = BVHTree.FromBMesh(bm)
    isaret = 1 if sol else -1
    konum, normal, _, _ = agac.ray_cast(Vector((x, 3.0 * isaret, z)), Vector((0, -isaret, 0)))
    bm.free()
    if konum is None:
        raise RuntimeError(f"{ob.name}: ({x}, {z}) hizasında yüzey bulunamadı")
    if normal.y * isaret < 0:
        normal = -normal
    return konum, normal


def kutu_bm(bm, merkez, boyut):
    """bmesh içine eksen hizalı kutu ekler; köşe listesini döndürür."""
    sx, sy, sz = (b / 2 for b in boyut)
    cx, cy, cz = merkez
    vs = [bm.verts.new((cx + i * sx, cy + j * sy, cz + k * sz)) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
    # indeks = 4*i + 2*j + k (i,j,k ∈ {0,1})
    for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)):
        bm.faces.new([vs[n] for n in f])
    return vs


def nesne(ad, bm, malzemeler):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(ad)
    bm.to_mesh(me)
    bm.free()
    for m in malzemeler:
        me.materials.append(m)
    ob = bpy.data.objects.new(ad, me)
    bpy.context.collection.objects.link(ob)
    return ob


def yan_ayna(mz, kapi, sol=True):
    """Kapıya bağlı yan ayna: gövde renginde kabuk, arkada düz ayna camı, koyu ayak."""
    isaret = 1 if sol else -1
    x0 = ON_KAPI[1] - 0.12
    bel = egri(BEL, x0)
    taban_n, _ = yuzey_noktasi(kapi, x0, bel - 0.035, sol)
    # Kabuk: kutu → alt bölümleme; arka (−x) yüzü kırışıkla düz, iç ucu inceltilmiş
    bm = bmesh.new()
    L, W, H = 0.13, 0.235, 0.13
    yc = abs(taban_n.y) + 0.035 + W / 2
    merkez = (x0 - 0.02, yc, bel + 0.07)
    vs = kutu_bm(bm, merkez, (L, W, H))
    for v in vs:
        ic = v.co.y < yc  # araca yakın uç
        if ic:
            v.co.z = merkez[2] + (v.co.z - merkez[2]) * 0.72
            v.co.x = merkez[0] + (v.co.x - merkez[0]) * 0.85 + 0.008
        if v.co.x > merkez[0]:
            v.co.z = merkez[2] + (v.co.z - merkez[2]) * 0.9
    crease = bm.edges.layers.float.new("crease_edge")
    for e in bm.edges:
        if all(v.co.x < merkez[0] for v in e.verts):
            e[crease] = 1.0
    kabuk = nesne("ayna-kabuk", bm, [mz["boya"], mz["ayna"]])
    alt = kabuk.modifiers.new("alt", "SUBSURF")
    alt.levels = 3
    uygula(kabuk)
    for p in kabuk.data.polygons:
        p.use_smooth = True
        if p.normal.x < -0.93 and p.center.x < merkez[0] - L / 2 + 0.004:
            p.material_index = 1
    # Ayna camı arka yüzü biraz içeride: kabuk kenarı çerçeve gibi kalsın
    for p in kabuk.data.polygons:
        if p.material_index == 1:
            for vi in p.vertices:
                v = kabuk.data.vertices[vi]
                if abs(v.co.y - yc) < W / 2 - 0.02 and abs(v.co.z - merkez[2]) < H * 0.36:
                    v.co.x += 0.006
    # Ayak: kapı yüzeyinden kabuğa uzanan koyu, pahlı çubuk
    bm = bmesh.new()
    ay_y0 = abs(taban_n.y) - 0.02
    ay_y1 = yc - W / 2 + 0.03
    kutu_bm(bm, (x0 - 0.005, (ay_y0 + ay_y1) / 2, bel + 0.02), (0.085, ay_y1 - ay_y0, 0.05))
    for v in bm.verts:
        if v.co.y > (ay_y0 + ay_y1) / 2:
            v.co.z += 0.03  # kabuğa doğru yükselen ayak
    ayak = nesne("ayna-ayak", bm, [mz["siyah"]])
    pah = ayak.modifiers.new("pah", "BEVEL")
    pah.width = 0.008
    pah.segments = 3
    uygula(ayak)
    for p in ayak.data.polygons:
        p.use_smooth = True
    parcalar = [kabuk, ayak]
    if not sol:
        for p in parcalar:
            ayna_y(p)
    return parcalar


def ayna_y(ob):
    """Nesneyi y'de aynalar (sol taraf için kurulanı sağa taşır), yüz yönlerini düzeltir."""
    me = ob.data
    me.transform(Matrix.Scale(-1, 4, (0, 1, 0)))
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    me.update()


def kapi_kolu(mz, kapi, x, sol=True):
    """Gömme kapı kolu: kapı yüzeyine oturan, yüzeyden ~5 mm çıkan yuvarlatılmış koyu çubuk."""
    z = egri(BEL, x) - 0.135
    nokta, normal = yuzey_noktasi(kapi, x, z, sol)
    isaret = 1 if sol else -1
    bm = bmesh.new()
    kutu_bm(bm, (0, 0, 0), (0.20, 0.016, 0.034))
    kol = nesne("kol", bm, [mz["siyah"]])
    pah = kol.modifiers.new("pah", "BEVEL")
    pah.width = 0.0075
    pah.segments = 4
    uygula(kol)
    for p in kol.data.polygons:
        p.use_smooth = True
    # Yüzey eğimine (içe yatık yan yüz) göre x ekseni çevresinde döndür, yüzeye göm (yarısı dışarıda)
    aci = math.atan2(normal.z, abs(normal.y)) * isaret
    kol.data.transform(Matrix.Rotation(aci, 4, "X"))
    kol.data.transform(Matrix.Translation(nokta + normal * 0.0025))
    return kol


def kapiya_ekle(kapi, parcalar):
    """Parçaları kapı nesnesine birleştirir (kapıyla birlikte açılır)."""
    bpy.ops.object.select_all(action="DESELECT")
    for p in parcalar:
        p.select_set(True)
    kapi.select_set(True)
    bpy.context.view_layer.objects.active = kapi
    bpy.ops.object.join()


# ---------------------------------------------------------------------------
# İç mekân: gösterge paneli ve kapı döşemeleri (adım 42)
# Koltuklar, direksiyon, orta ekran sitede kodla (src/arac3d/ic.ts) üretilir; panel ve kapı döşemeleri
# gövdenin iç yüzeyine ışınla oturması gerektiği için burada. Panel ayrı düğüm (`ic-panel`, sitede
# iç mekân grubuna eklenir, patlatılmış görünümde gizlenir); kapı döşemeleri kapıya birleşir.
# ---------------------------------------------------------------------------

def agac_olustur(*nesneler):
    bm = bmesh.new()
    for ob in nesneler:
        gecici = bmesh.new()
        gecici.from_mesh(ob.data)
        gecici.transform(ob.matrix_world)
        me = bpy.data.meshes.new("gecici")
        gecici.to_mesh(me)
        gecici.free()
        bm.from_mesh(me)
        bpy.data.meshes.remove(me)
    agac = BVHTree.FromBMesh(bm)
    bm.free()
    return agac


def isin(agac, baslangic, yon):
    konum, _, _, _ = agac.ray_cast(Vector(baslangic), Vector(yon))
    return konum


# Panel kesiti (x, z): aşağıda önden başlayıp sürücüye bakan yüzden yukarı, üstten öne.
# Arka yüz x ≈ 0,74–0,80: orta ekran (x 0,76) ve sürücü göstergesi (x 0,80) sitede bu yüze oturur.
PANEL_KESIT = [
    (1.30, 0.44),  # 0 ön alt (gövde içinde, görünmez)
    (0.98, 0.44),  # 1 diz altı
    (0.92, 0.60),  # 2 alt yüz (sürücüye doğru eğik)
    (0.82, 0.79),  # 3 diz paneli üstü
    (0.775, 0.845),  # 4 trim alt kenarı
    (0.76, 0.875),  # 5 trim üst kenarı
    (0.75, 0.935),  # 6 üst arka yüz
    (0.80, 0.99),  # 7 üst arka kenar (yuvarlanır)
    (1.02, 1.012),  # 8 üst yüz
    (None, 1.0),  # 9 ön cam altına kadar (x ışınla)
    (None, 0.80),  # 10 ön yüz (cam altında, görünmez)
]


def gosterge_paneli(mz, govde, kapilar):
    """Kabin genişliğinde, ön camın altına kadar uzanan panel (sol yarı kurulur, aynalanır)."""
    agac = agac_olustur(govde, *kapilar.values())
    ys = [0.0, 0.12, 0.24, 0.36, 0.48, 0.58, 0.68, 0.76, 0.83, 0.88]
    bm = bmesh.new()
    halkalar = []
    for y in ys:
        halka = []
        for (x, z) in PANEL_KESIT:
            if x is None:
                # Ön camın / torpidonun iç yüzeyine 2 cm kala dur
                h = isin(agac, (0.7, y, z), (1, 0, 0))
                x = (h.x - 0.02) if h is not None else 1.3
            # Yan duvar: o (x, z) hizasında kabin bu kadar geniş değilse içeri çek
            h = isin(agac, (x, 0.0, z), (0, 1, 0))
            yy = min(y, h.y - 0.012) if h is not None else y
            halka.append(bm.verts.new((x, yy, z)))
        halkalar.append(halka)
    n = len(PANEL_KESIT)
    yuzler = []
    for i in range(len(ys) - 1):
        for j in range(n):
            f = bm.faces.new((halkalar[i][j], halkalar[i][(j + 1) % n], halkalar[i + 1][(j + 1) % n], halkalar[i + 1][j]))
            f.material_index = 1 if j == 4 else 0  # 4–5 arası: açık renk trim bandı
            yuzler.append(f)
    bm.faces.new(halkalar[-1])  # dış uç kapağı
    crease = bm.edges.layers.float.new("crease_edge")
    for i in range(len(ys) - 1):
        for j, c in ((4, 0.9), (5, 0.9), (1, 1.0), (0, 1.0)):
            e = bm.edges.get((halkalar[i][j], halkalar[i + 1][j]))
            if e:
                e[crease] = c
    panel = nesne("ic-panel", bm, [mz["ic-panel"], mz["ic-trim"]])
    ayna = panel.modifiers.new("ayna", "MIRROR")
    ayna.use_axis = (False, True, False)
    ayna.use_clip = True
    ayna.use_mirror_merge = True
    alt = panel.modifiers.new("alt", "SUBSURF")
    alt.levels = 2
    uygula(panel)
    for p in panel.data.polygons:
        p.use_smooth = True
    # İnce yeşil ortam ışığı: trim bandının üst kenarı boyunca
    bm = bmesh.new()
    kutu_bm(bm, (0.762, 0.0, 0.873), (0.006, 1.2, 0.006))
    isik = nesne("ic-isik", bm, [mz["ic-isik"]])
    # Panelin altındaki orta tünel adım 48'den beri orta konsolun (`ic-konsol`) ön ucu
    bpy.ops.object.select_all(action="DESELECT")
    for p in (isik,):
        p.select_set(True)
    panel.select_set(True)
    bpy.context.view_layer.objects.active = panel
    bpy.ops.object.join()
    return panel


def kapi_dosemesi(mz, kapi, on, sol):
    """Kapının iç yüzüne oturan döşeme: kol dayama, cam kenarı pedi, yeşil ışık çizgisi, hoparlör, çekme kolu.

    Parçalar (x, derinlik, z) olarak kurulur; her köşe kapının iç yüzeyine yandan gönderilen ışınla
    oturtulur (y = yüzey − derinlik). Böylece kapının eğimini izler.
    """
    isaret = 1 if sol else -1
    agac = agac_olustur(kapi)
    x0, x1 = ON_KAPI if on else ARKA_KAPI
    bel = egri(BEL, (x0 + x1) / 2)

    def oturt(ob):
        me = ob.data
        for v in me.vertices:
            h = isin(agac, (v.co.x, 0.0, v.co.z), (0, isaret, 0))
            yuzey = h.y if h is not None else isaret * 0.92
            v.co.y = yuzey - isaret * v.co.y
        if not sol:
            bm = bmesh.new()
            bm.from_mesh(me)
            bmesh.ops.reverse_faces(bm, faces=bm.faces)
            bm.to_mesh(me)
            bm.free()
        me.update()
        return ob

    def parca(ad, merkez, boyut, malzeme, pah_genislik=0.0, bolum=1):
        bm = bmesh.new()
        kutu_bm(bm, merkez, boyut)
        if bolum > 1:
            bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs(e.verts[0].co.x - e.verts[1].co.x) > 1e-4], cuts=bolum, use_grid_fill=True)
        ob = nesne(ad, bm, [malzeme])
        if pah_genislik:
            pah = ob.modifiers.new("pah", "BEVEL")
            pah.width = pah_genislik
            pah.segments = 3
            uygula(ob)
        for p in ob.data.polygons:
            p.use_smooth = True
        return ob

    # Derinlik ekseni y (0 = yüzey, + = kabine doğru). Kutular yüzeyin biraz içinden başlar (−0,01).
    on_bosluk, arka_bosluk = (0.14, 0.09) if on else (0.10, 0.16)
    xa, xb = x0 + arka_bosluk, x1 - on_bosluk
    parcalar = [
        # Kol dayama: yatay ped
        parca("kol-dayama", ((xa + xb) / 2, 0.03, 0.765), (xb - xa, 0.08, 0.05), mz["ic-trim"], 0.014, 6),
        # Kol dayamanın altında kapıya inen eğik destek
        parca("kol-destek", ((xa + xb) / 2, 0.012, 0.71), (xb - xa - 0.04, 0.044, 0.08), mz["doseme"], 0.01, 6),
        # Cam kenarı pedi (bel hizasının hemen altı)
        parca("cam-pedi", ((x0 + x1) / 2, 0.012, bel - 0.035), (x1 - x0 - 0.06, 0.044, 0.045), mz["ic-trim"], 0.012, 8),
        # Yeşil ortam ışığı çizgisi
        parca("kapi-isik", ((x0 + x1) / 2 + 0.02, 0.002, bel - 0.085), (x1 - x0 - 0.2, 0.012, 0.005), mz["ic-isik"], 0, 8),
    ]
    if on:
        # Hoparlör ızgarası (ön alt köşe) ve çekme kolu (kol dayamanın önünde)
        bm = bmesh.new()
        bmesh.ops.create_circle(bm, cap_ends=True, segments=32, radius=0.075)
        for v in bm.verts:
            v.co = Vector((x1 - 0.2 + v.co.x, 0.004, 0.52 + v.co.y))
        parcalar.append(nesne("hoparlor", bm, [mz["plastik"]]))
        parcalar.append(parca("cekme-kolu", (xb - 0.08, 0.016, 0.85), (0.13, 0.034, 0.026), mz["krom"], 0.008))
    for p in parcalar:
        oturt(p)
    return parcalar


# ---------------------------------------------------------------------------
# Koltuklar (adım 46)
# ---------------------------------------------------------------------------
# Sitedeki iç mekânla aynı yerleşim (src/arac3d/ic.ts → KOLTUK): ön koltuklar x 0,15, |y| 0,37;
# arka sıra x −0,98. Taban üstü z 0,40.
KOLTUK_ON_X, KOLTUK_ARKA_X, KOLTUK_Y = 0.15, -0.98, 0.37
KOLTUK_YATIK = 0.2  # sırtın arkaya yatıklığı (rad)
KOLTUK_ALT = int(os.environ.get("KOLTUK_ALT", 1))  # koltuk yastıklarının alt bölümleme seviyesi


def _ust_profil(yy, w, z_orta, z_yanak, yerler, yanak_payi):
    """Oturak / sırt üst yüzünün enine yüksekliği: yerlerin (oturuş merkezleri) dışında yanak yükselir."""
    # En yakın oturuş merkezine uzaklık
    d = min(abs(yy - m) for m in yerler)
    z = z_orta + 0.006 * (d / yanak_payi) ** 2
    # Dış kenarlarda yanak (yan destek)
    dis = abs(yy) / w
    z += (z_yanak - z_orta) * yumusak(1 - yanak_payi / w * 0.75, 1 - yanak_payi / w * 0.25, dis)
    return z


def _yastik(ad, istasyonlar, w_fn, ust_fn, alt=0.0, n=17, orta_fn=None, mz=None):
    """Enine kesitleri bir eksen boyunca dizilmiş kapalı yastık ağı.
    istasyonlar: [(t, dönüşüm(y, h) -> Vector)], w_fn(t): yarım genişlik, ust_fn(t, y, w): üst yüz yüksekliği.
    orta_fn(y, w) True ise yüz orta panel malzemesini alır. Alt bölümleme 2 ile yumuşar; panel sınırları kırışık."""
    bm = bmesh.new()
    halkalar = []
    for t, donustur in istasyonlar:
        w = w_fn(t)
        nokta = []
        for i in range(n):
            yy = -w + 2 * w * i / (n - 1)
            # Kenarlara yakın noktalar biraz içe (yuvarlak omuz)
            nokta.append(donustur(yy * (0.97 if i in (0, n - 1) else 1.0), ust_fn(t, yy, w)))
        nokta.append(donustur(w, alt + 0.35 * (ust_fn(t, w, w) - alt)))
        nokta.append(donustur(w * 0.9, alt))
        nokta.append(donustur(0.0, alt))
        nokta.append(donustur(-w * 0.9, alt))
        nokta.append(donustur(-w, alt + 0.35 * (ust_fn(t, -w, w) - alt)))
        halkalar.append([bm.verts.new(v) for v in nokta])
    m = len(halkalar[0])
    for k in range(len(halkalar) - 1):
        for i in range(m):
            bm.faces.new((halkalar[k][i], halkalar[k][(i + 1) % m], halkalar[k + 1][(i + 1) % m], halkalar[k + 1][i]))
    bm.faces.new(halkalar[0])
    bm.faces.new(halkalar[-1][::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    # Orta panel malzemesi ve dikiş kırışıkları (üst yüz şeritleri)
    crease = bm.edges.layers.float.new("crease_edge")
    if orta_fn:
        for k in range(len(halkalar) - 1):
            w = w_fn(istasyonlar[k][0])
            for i in range(n - 1):
                ym = -w + 2 * w * (i + 0.5) / (n - 1)
                if orta_fn(ym, w):
                    f = bm.faces.get((halkalar[k][i], halkalar[k][i + 1], halkalar[k + 1][i + 1], halkalar[k + 1][i]))
                    if f is None:
                        f = next((ff for ff in halkalar[k][i].link_faces if halkalar[k + 1][i + 1] in ff.verts), None)
                    if f:
                        f.material_index = 1
        for e in bm.edges:
            fs = e.link_faces
            if len(fs) == 2 and fs[0].material_index != fs[1].material_index:
                e[crease] = 0.75
    me = bpy.data.meshes.new(ad)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mz["koltuk"])
    me.materials.append(mz["koltuk-orta"])
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new(ad, me)
    bpy.context.collection.objects.link(ob)
    alt_m = ob.modifiers.new("alt", "SUBSURF")
    # Seviye 1 + yumuşak gölgeleme yeterli (seviye 2: GLB gzip +~110 kB, sitedeki uzaklıkta fark yok)
    alt_m.levels = KOLTUK_ALT
    alt_m.render_levels = KOLTUK_ALT
    uygula(ob)
    return ob


def koltuk_takimi(mz, x0, genislik, yerler, ad, bas_yerleri, yanak=0.06):
    """Bir koltuk ya da arka sıra: oturak + sırt + baş destekleri + koyu taban. Merkez (x0, 0)."""
    w0 = genislik / 2
    yanak_payi = min(0.11, w0 * 0.45)
    parcalar = []
    # --- Oturak: önden arkaya 7 istasyon; önde uyluk desteği biraz yüksek, yanaklar önde alçalır
    L = 0.52
    def oturak_ist(t):
        x = x0 + L / 2 - L * t
        return lambda yy, h: Vector((x, yy, 0.47 + h))
    def oturak_w(t):
        return w0 * (0.94 + 0.06 * math.sin(math.pi * min(1, t * 1.3)))
    def oturak_ust(t, yy, w):
        on = 1 - yumusak(0.0, 0.35, t)
        zc = 0.115 + 0.018 * on - 0.012 * yumusak(0.6, 1.0, t)
        zb = zc + yanak * (0.55 + 0.45 * yumusak(0.05, 0.4, t)) * (1 - 0.3 * yumusak(0.8, 1.0, t))
        return _ust_profil(yy, w, zc, zb, yerler, yanak_payi)
    ts = [0.0, 0.06, 0.2, 0.45, 0.7, 0.92, 1.0]
    def orta(yy, w):
        return min(abs(yy - m) for m in yerler) < yanak_payi * 1.25 and abs(yy) < w - yanak_payi * 0.9
    parcalar.append(_yastik(ad + "-oturak", [(t, oturak_ist(t)) for t in ts], oturak_w, oturak_ust, orta_fn=orta, mz=mz))
    # --- Sırt: alttan üste 8 istasyon, arkaya yatık; omuzda daralır, yanaklar belde en derin
    H = 0.64
    taban = Vector((x0 - L / 2 + 0.04, 0, 0.56))
    yukari = Vector((-math.sin(KOLTUK_YATIK), 0, math.cos(KOLTUK_YATIK)))
    ileri = Vector((math.cos(KOLTUK_YATIK), 0, math.sin(KOLTUK_YATIK)))
    def sirt_ist(t):
        merkez = taban + yukari * (H * t)
        return lambda yy, h: merkez + Vector((0, yy, 0)) + ileri * (h - 0.11)
    def sirt_w(t):
        return w0 * (1.0 - 0.1 * yumusak(0.55, 1.0, t))
    def sirt_ust(t, yy, w):
        zc = 0.11 + 0.012 * math.sin(math.pi * yumusak(0.05, 0.55, t))  # bel desteği
        zb = zc + yanak * 1.15 * (1 - 0.75 * yumusak(0.45, 1.0, t))
        return _ust_profil(yy, w, zc, zb, yerler, yanak_payi)
    ts = [0.0, 0.08, 0.25, 0.45, 0.65, 0.82, 0.95, 1.0]
    parcalar.append(_yastik(ad + "-sirt", [(t, sirt_ist(t)) for t in ts], sirt_w, sirt_ust, orta_fn=orta, mz=mz))
    # --- Baş destekleri: sırtın üstünde, öne hafif eğik yastık + iki krom çubuk
    ust = taban + yukari * (H + 0.05)
    for yb in bas_yerleri:
        def bas_ist(t, yb=yb):
            xx = -0.05 + 0.1 * t
            return lambda yy, h: ust + Vector((0, yb + yy, 0)) + ileri * (xx - 0.02) + yukari * (h + 0.06)
        bas = _yastik(
            f"{ad}-bas{yb:+.2f}",
            [(t, bas_ist(t)) for t in (0.0, 0.15, 0.5, 0.85, 1.0)],
            lambda t: 0.13 * (0.92 + 0.08 * math.sin(math.pi * t)),
            lambda t, yy, w: 0.17 - 0.03 * (yy / w) ** 4,
            alt=0.0,
            n=9,
            mz=mz,
        )
        parcalar.append(bas)
        for yc in (-0.055, 0.055):
            cubuk = lathe(f"{ad}-cubuk", [(0.0055, -0.04), (0.0055, 0.09)], seg=12, mz=mz["krom"])
            cubuk.rotation_euler = (math.pi / 2, KOLTUK_YATIK, 0)
            cubuk.location = ust + Vector((0, yb + yc, 0)) - ileri * 0.025
            parcalar.append(cubuk)
    # --- Taban: koyu plastik kaide (oturağın altı, tabana iner)
    kaide = bmesh.new()
    kutu_bm(kaide, (x0 + 0.01, 0, 0.44), (L * 0.86, genislik * 0.86, 0.08))
    parcalar.append(nesne(ad + "-kaide", kaide, [mz["plastik"]]))
    for p in parcalar:
        uygula(p)
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return parcalar


def koltuklar(mz):
    """Ön iki koltuk + üç kişilik arka sıra; tek düğüm `ic-koltuk` (sitede iç mekân grubuna eklenir)."""
    parcalar = []
    for yy in (KOLTUK_Y, -KOLTUK_Y):
        for p in koltuk_takimi(mz, KOLTUK_ON_X, 0.52, [0.0], f"koltuk-on{yy:+.2f}", [0.0], yanak=0.065):
            for v in p.data.vertices:
                v.co.y += yy
            parcalar.append(p)
    parcalar += koltuk_takimi(mz, KOLTUK_ARKA_X, 1.3, [-KOLTUK_Y, 0.0, KOLTUK_Y], "koltuk-arka", [-KOLTUK_Y, KOLTUK_Y], yanak=0.04)
    ob = _birlestir(parcalar, "ic-koltuk")
    return ob


# ---------------------------------------------------------------------------
# Orta konsol (adım 48)
# ---------------------------------------------------------------------------
# Sitede kodla yapılan kutu konsolun (src/arac3d/ic.ts) yerine: ön koltukların arasından gösterge
# panelinin altına uzanan, üstü yumuşak konsol. Yer ve genişlik eskisiyle aynı (x −0,24 … 0,95,
# |y| ≤ 0,115; koltuk iç kenarları |y| 0,11'den başlar). Taban üstü z 0,40.
KONSOL_UST = [(-0.25, 0.575), (0.14, 0.58), (0.22, 0.565), (0.50, 0.57), (0.66, 0.60), (0.84, 0.69), (0.97, 0.75)]
KONSOL_W = [(-0.25, 0.105), (0.10, 0.11), (0.60, 0.108), (0.97, 0.10)]
KONSOL_ALT = int(os.environ.get("KONSOL_ALT", 1))  # seviye 2 ile görünüm aynı, GLB gzip +15 kB
BARDAK = [(0.265, 0.0), (0.375, 0.0)]  # bardaklık merkezleri (x, y)
BARDAK_R = 0.037


def _konsol_govdesi(mz):
    """Konsol gövdesi: x boyunca kapalı kesitler (alt düz, yanlar hafif bombeli, üst omuzlar yuvarlak)."""
    xs = [-0.25, -0.2, -0.05, 0.14, 0.22, 0.36, 0.50, 0.58, 0.66, 0.75, 0.84, 0.91, 0.97]
    bm = bmesh.new()
    halkalar = []
    for x in xs:
        z1 = egri(KONSOL_UST, x)
        w = egri(KONSOL_W, x)
        z0 = 0.395
        h = z1 - z0
        # Kesit (y, z) — sol yarı + sağ yarı, alt ortadan başlayıp saat yönünün tersine
        yarim = [(0.0, z0), (w * 0.92, z0), (w, z0 + 0.06 * h), (w * 1.02, z0 + 0.55 * h), (w * 0.97, z0 + 0.88 * h), (w * 0.82, z1), (w * 0.35, z1 + 0.004), (0.0, z1 + 0.005)]
        nokta = yarim + [(-y, z) for (y, z) in reversed(yarim[1:-1])]
        halkalar.append([bm.verts.new((x, y, z)) for (y, z) in nokta])
    m = len(halkalar[0])
    for k in range(len(halkalar) - 1):
        for i in range(m):
            f = bm.faces.new((halkalar[k][i], halkalar[k][(i + 1) % m], halkalar[k + 1][(i + 1) % m], halkalar[k + 1][i]))
            # Yan yüzün üst bandı (3–4 / sağda simetriği) açık renk trim
            f.material_index = 1 if i in (3, m - 4) and 0.0 < xs[k] < 0.80 else 0
    bm.faces.new(halkalar[0][::-1])
    bm.faces.new(halkalar[-1])
    crease = bm.edges.layers.float.new("crease_edge")
    for k in range(len(halkalar) - 1):
        for i in (1, m - 1):  # alt kenarlar keskin
            e = bm.edges.get((halkalar[k][i], halkalar[k + 1][i]))
            if e:
                e[crease] = 0.9
    for e in bm.edges:
        fs = e.link_faces
        if len(fs) == 2 and fs[0].material_index != fs[1].material_index:
            e[crease] = 0.8
    ob = nesne("konsol-govde", bm, [mz["ic-panel"], mz["ic-trim"]])
    alt = ob.modifiers.new("alt", "SUBSURF")
    alt.levels = KONSOL_ALT
    uygula(ob)
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def _oy(ob, kesici):
    """ob'dan kesiciyi çıkarır (boolean fark); oyuk yüzleri kesicinin malzemesini alır."""
    bm = bmesh.new()
    bm.from_mesh(kesici.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)  # lathe ekseninde üst üste binen köşeler
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(kesici.data)
    bm.free()
    b = ob.modifiers.new("oy", "BOOLEAN")
    b.operation = "DIFFERENCE"
    b.object = kesici
    b.solver = "EXACT"
    uygula(ob)
    bpy.data.objects.remove(kesici, do_unlink=True)


def orta_konsol(mz):
    """Tek düğüm `ic-konsol`: gövde, dikişli kol dayama yastığı, iki bardaklık, telefon yuvası, yeşil ışık çizgisi."""
    govde = _konsol_govdesi(mz)
    agac = agac_olustur(govde)
    parcalar = []
    # --- Bardaklıklar: yüzeyden 6,5 cm derin silindir oyuk + trim halka + koyu taban
    for (bx, by) in BARDAK:
        ust = isin(agac, (bx, by, 1.0), (0, 0, -1))
        zu = ust.z if ust is not None else 0.57
        kes = lathe("bardak-kes", [(0.0, zu - 0.065), (BARDAK_R, zu - 0.065), (BARDAK_R, zu + 0.05), (0.0, zu + 0.05)], seg=40, mz=mz["plastik"])
        kes.rotation_euler = (math.pi / 2, 0, 0)  # lathe ekseni Y → Z
        kes.location = (bx, by, 0)
        uygula(kes)
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        _oy(govde, kes)
        halka = lathe("bardak-halka", [(BARDAK_R + 0.0045, zu - 0.001), (BARDAK_R + 0.004, zu + 0.0025), (BARDAK_R + 0.001, zu + 0.003), (BARDAK_R - 0.0005, zu - 0.004)], seg=40, mz=mz["ic-trim"])
        halka.rotation_euler = (math.pi / 2, 0, 0)
        halka.location = (bx, by, 0)
        parcalar.append(halka)
        # Taban: kesicinin kapağı kaynaşmada düştüğü için ayrı koyu disk (ortası hafif çukur kauçuk)
        taban = lathe("bardak-taban", [(0.0, zu - 0.062), (BARDAK_R * 0.7, zu - 0.0635), (BARDAK_R + 0.001, zu - 0.0605)], seg=40, mz=mz["plastik"])
        taban.rotation_euler = (math.pi / 2, 0, 0)
        taban.location = (bx, by, 0)
        parcalar.append(taban)
    # --- Telefon yuvası (kablosuz şarj yeri): konsolun öne yükselen kısmında sığ, köşeleri yuvarlak oyuk
    yx0, yx1, yw, yd = 0.53, 0.70, 0.072, 0.016
    bm = bmesh.new()
    kutu_bm(bm, ((yx0 + yx1) / 2, 0.0, 0.66), (yx1 - yx0, 2 * yw, 0.2))
    kes = nesne("yuva-kes", bm, [mz["plastik"]])
    p_ = kes.modifiers.new("pah", "BEVEL")
    p_.width = 0.018
    p_.segments = 4
    p_.affect = "EDGES"
    uygula(kes)
    # Kutunun altı yüzeyi izlesin: her köşe yüzeyin yd altına indirilir (alttaki köşeler)
    for v in kes.data.vertices:
        if v.co.z < 0.66:
            h = isin(agac, (v.co.x, v.co.y * 0.98, 1.0), (0, 0, -1))
            if h is not None:
                v.co.z = h.z - yd + (v.co.z - 0.56) * 0.2
    _oy(govde, kes)
    # Yuvanın ön kenarında ince yeşil ışık çizgisi (panel ve kapılardaki ortam ışığıyla aynı): yüzeyin
    # 2 mm üstünde, kapalı ince tüp (her yönden görünür)
    bm = bmesh.new()
    n = 12
    halkalar = []
    for i in range(n + 1):
        yy = -yw * 0.8 + 1.6 * yw * i / n
        h = isin(agac, (yx1 + 0.014, yy, 1.0), (0, 0, -1))
        zz = (h.z if h is not None else 0.62) + 0.0005
        xx = yx1 + 0.014
        halkalar.append([bm.verts.new((xx + dx, yy, zz + dz)) for (dx, dz) in ((-0.002, 0.0), (0.0, 0.0022), (0.002, 0.0), (0.0, -0.002))])
    for i in range(n):
        for j in range(4):
            bm.faces.new((halkalar[i][j], halkalar[i][(j + 1) % 4], halkalar[i + 1][(j + 1) % 4], halkalar[i + 1][j]))
    bm.faces.new(halkalar[0])
    bm.faces.new(halkalar[-1][::-1])
    parcalar.append(nesne("konsol-isik", bm, [mz["ic-isik"]]))
    # --- Kol dayama yastığı: konsolun arka kısmında, dikişli orta panel (koltuklarla aynı malzemeler)
    def ist(t):
        x = 0.15 - 0.42 * t
        return lambda yy, h: Vector((x, yy, 0.565 + h))
    def ust(t, yy, w):
        uc = yumusak(0.0, 0.12, t) * yumusak(1.0, 0.88, t)
        return 0.012 + 0.058 * (0.35 + 0.65 * uc) * (1 - 0.35 * (yy / w) ** 4)
    yastik = _yastik("konsol-kol", [(t, ist(t)) for t in (0.0, 0.05, 0.15, 0.5, 0.85, 0.95, 1.0)], lambda t: 0.118, ust, alt=0.0, n=9, orta_fn=lambda yy, w: abs(yy) < w * 0.55, mz=mz)
    parcalar.append(yastik)
    for p in parcalar:
        uygula(p)
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return _birlestir([govde] + parcalar, "ic-konsol")


# ---------------------------------------------------------------------------
# Ekranlar (adım 49)
# ---------------------------------------------------------------------------
# Sitede kodla yapılan kutu çerçeveli ekranların (src/arac3d/ic.ts) yerine ince çerçeveli, köşeleri
# yuvarlak ekranlar. Yer ve eğim eskisiyle aynı: orta ekran three.js (0,76, 1,10, 0), sürücü göstergesi
# (0,79, 1,07, −0,37). Ekran yüzleri UV'li ayrı malzeme (`ekran-yuz`, `gosterge-yuz`): sitede tuvalde
# çizilen arayüz dokusu bağlanır (yazı / rakam yok).


def _yuvarlak_dikdortgen(W, H, r, n_kose=6):
    """Merkezli, köşeleri r yarıçaplı dikdörtgen çevresi [(a, b)] (saat yönünün tersine)."""
    nok = []
    for (cx, cy, a0) in ((W / 2 - r, H / 2 - r, 0), (-W / 2 + r, H / 2 - r, 90), (-W / 2 + r, -H / 2 + r, 180), (W / 2 - r, -H / 2 + r, 270)):
        for k in range(n_kose + 1):
            a = math.radians(a0 + 90 * k / n_kose)
            nok.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return nok


def ekran_paneli(mz, ad, merkez, egim, W, H, r, kalinlik, cerceve, yuz_malz):
    """İnce, köşeleri yuvarlak ekran: kenarı pahlı gövde (`ic-panel`), parlak siyah çerçeve, UV'li yüz.
    merkez: Blender (x, y, z); egim: üst kenarın öne yatıklığı (rad). Yüz sürücüye (−x) bakar."""
    ileri = Vector((math.cos(egim), 0, -math.sin(egim)))  # ekranın arkası (+x)
    yukari = Vector((math.sin(egim), 0, math.cos(egim)))
    sag = Vector((0, -1, 0))  # içeriden bakana göre sağ (Blender +y aracın solu)
    M = Vector(merkez)

    def p(a, b, d):
        return M + sag * a + yukari * b + ileri * d

    dis = _yuvarlak_dikdortgen(W, H, r)
    bm = bmesh.new()
    # Gövde halkaları: ön (hafif içeride, pah), tam boy, arka (daralır)
    halkalar = []
    for (ic, d) in ((0.0015, 0.0), (0.0, 0.0018), (0.0, kalinlik * 0.7), (0.004, kalinlik)):
        h = []
        for (a, b) in _yuvarlak_dikdortgen(W - 2 * ic, H - 2 * ic, max(r - ic, 0.002)):
            h.append(bm.verts.new(p(a, b, d)))
        halkalar.append(h)
    n = len(dis)
    for k in range(len(halkalar) - 1):
        for i in range(n):
            bm.faces.new((halkalar[k][i], halkalar[k + 1][i], halkalar[k + 1][(i + 1) % n], halkalar[k][(i + 1) % n]))
    bm.faces.new(halkalar[-1][::-1])  # arka kapak
    # Ön yüz: çerçeve halkası (dış pah halkası → yüzün kenarı)
    yuz_kenar = [bm.verts.new(p(a, b, -0.0004)) for (a, b) in _yuvarlak_dikdortgen(W - 2 * cerceve, H - 2 * cerceve, max(r - cerceve, 0.002))]
    for i in range(n):
        f = bm.faces.new((halkalar[0][i], halkalar[0][(i + 1) % n], yuz_kenar[(i + 1) % n], yuz_kenar[i]))
        f.material_index = 1
    yuz = bm.faces.new(yuz_kenar)
    yuz.material_index = 2
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    # UV: yüz düzleminde (sağ, yukarı) → (u, v); v = 1 üst kenar
    uv = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        for l in f.loops:
            q = l.vert.co - M
            l[uv].uv = ((q.dot(sag) + W / 2) / W, (q.dot(yukari) + H / 2) / H)
    for f in bm.faces:
        f.smooth = f.material_index == 0
    return nesne(ad, bm, [mz["ic-panel"], mz["siyah"], yuz_malz])


def _cubuk(ad, a, b, r, mz_, seg=20):
    """a → b arasında silindir (lathe Y ekseni → a-b doğrultusu)."""
    a, b = Vector(a), Vector(b)
    L = (b - a).length
    ob = lathe(ad, [(0.0, 0.0), (r, 0.0), (r, L), (0.0, L)], seg=seg, mz=mz_)
    q = (b - a).normalized().to_track_quat("Y", "Z")
    for v in ob.data.vertices:
        v.co = a + q @ v.co
    return ob


def ekranlar(mz):
    """Tek düğüm `ic-ekran`: orta ekran + panele oturan ayağı, sürücü göstergesi."""
    parcalar = []
    # Orta ekran: 29 × 18 cm, 1,1 cm kalın, 8 mm çerçeve; three.js (0,76, 1,10, 0) → Blender (0,76, 0, 1,10)
    E_M, E_EGIM = (0.765, 0.0, 1.10), 0.18
    parcalar.append(ekran_paneli(mz, "orta-ekran", E_M, E_EGIM, 0.29, 0.18, 0.014, 0.011, 0.008, mz["ekran-yuz"]))
    # Ayak: ekranın arka alt kısmından panelin üst yüzüne inen yassı çubuk
    for yy in (-0.035, 0.035):
        parcalar.append(_cubuk("ekran-ayak", (0.79, yy, 1.06), (0.84, yy, 0.985), 0.011, mz["ic-panel"]))
    # Sürücü göstergesi: direksiyon simidinin ÜSTÜNDEN görünsün. Sürücü gözü (x 0, z 1,23) ile simidin
    # üst noktası (x ≈ 0,62, z ≈ 1,12) doğrultusu x 0,80'de z ≈ 1,09 → alt kenar bunun üstünde; panelin
    # üst kenarına iki kısa ayakla bağlanır.
    G_M, G_EGIM = (0.80, KOLTUK_Y, 1.13), 0.2
    parcalar.append(ekran_paneli(mz, "gosterge", G_M, G_EGIM, 0.25, 0.08, 0.012, 0.009, 0.006, mz["gosterge-yuz"]))
    parcalar.append(_cubuk("gosterge-ayak", (0.815, KOLTUK_Y, 1.115), (0.835, KOLTUK_Y, 0.985), 0.017, mz["ic-panel"]))
    return _birlestir(parcalar, "ic-ekran")


# ---------------------------------------------------------------------------
# Tavan döşemesi ve B direği kaplaması (adım 50)
# ---------------------------------------------------------------------------
# İçeriden bakınca tavan, gövdenin parlak siyah tavan yüzeyinin iç tarafıydı (tavan lambası onu beyaz
# yansıtıyordu); B direğinin iç yüzü de çıplak gövdeydi. Döşeme ve kaplama gövdeye ışınla oturtulur.
TAVAN_X = (-0.70, 0.38)  # ön / arka camın tavana birleştiği yerler (ışınla ölçüldü: aradaki tavan cam değil)
TAVAN_Y = 0.60
TAVAN_BOSLUK = 0.018  # döşemenin tavanın altındaki mesafesi


def tavan_dosemesi(mz, agac):
    """Tavanın altında ince kumaş döşeme (kenarlarda aşağı kıvrılır) + tavan lambası."""
    nx, ny = 24, 10
    bm = bmesh.new()
    izgara = []
    for i in range(nx + 1):
        tx = i / nx
        x = TAVAN_X[0] + (TAVAN_X[1] - TAVAN_X[0]) * tx
        satir = []
        for j in range(ny + 1):
            ty = j / ny
            # Köşeler yuvarlak: uçlarda genişlik azalır
            kose = 1 - 0.07 * (1 - math.sin(math.pi * tx)) ** 4
            y = TAVAN_Y * kose * ty
            h = isin(agac, (x, y, 1.0), (0, 0, 1))
            z = (h.z if h is not None else 1.55) - TAVAN_BOSLUK
            # Kenar (son satır / uç sütunlar) 2 cm aşağı kıvrılır: tavanla arası görünmesin
            if j == ny or i in (0, nx):
                z -= 0.02
            satir.append(bm.verts.new((x, y, z)))
        izgara.append(satir)
    for i in range(nx):
        for j in range(ny):
            bm.faces.new((izgara[i][j], izgara[i + 1][j], izgara[i + 1][j + 1], izgara[i][j + 1]))
    ob = nesne("tavan-doseme", bm, [mz["tavan"]])
    for f in ob.data.polygons:
        f.use_smooth = True
    ayna = ob.modifiers.new("ayna", "MIRROR")
    ayna.use_axis = (False, True, False)
    ayna.use_mirror_merge = True
    ayna.merge_threshold = 0.001
    uygula(ob)
    # Normaller aşağı (kabine) baksın
    for p in ob.data.polygons:
        if p.normal.z > 0:
            p.flip()
    # Tavan lambası: sitedeki nokta ışığın (three.js x −0,35) hizasında, köşeleri yuvarlak ince panel
    h = isin(agac, (-0.35, 0.0, 1.0), (0, 0, 1))
    zl = (h.z if h is not None else 1.57) - TAVAN_BOSLUK - 0.004
    bm = bmesh.new()
    halka = [bm.verts.new((-0.35 + a, b, zl)) for (a, b) in _yuvarlak_dikdortgen(0.11, 0.22, 0.025)]
    bm.faces.new(halka[::-1])
    cerceve = [bm.verts.new((-0.35 + a, b, zl + 0.003)) for (a, b) in _yuvarlak_dikdortgen(0.13, 0.24, 0.03)]
    for k in range(len(halka)):
        f = bm.faces.new((cerceve[k], cerceve[(k + 1) % len(halka)], halka[(k + 1) % len(halka)], halka[k]))
        f.material_index = 1
    lamba = nesne("tavan-lamba", bm, [mz["tavan-lamba"], mz["ic-trim"]])
    for p in lamba.data.polygons:
        if p.normal.z > 0:
            p.flip()
    return [ob, lamba]


def b_diregi(mz, agac, sol=True):
    """B direğinin iç kaplaması: direğe ışınla oturan, aşağıda genişleyen panel + emniyet kemeri."""
    isaret = 1 if sol else -1
    zs = [0.98, 1.08, 1.18, 1.28, 1.38, 1.48, 1.56]
    bm = bmesh.new()
    on_k, arka_k = [], []
    for z in zs:
        h = isin(agac, (0.006, 0.0, z), (0, isaret, 0))
        yy = (abs(h.y) if h is not None else 0.7) - 0.022
        t = (z - zs[0]) / (zs[-1] - zs[0])
        yarim = 0.085 - 0.022 * t  # aşağıda geniş, yukarıda dar
        for liste, dx in ((on_k, yarim), (arka_k, -yarim)):
            liste.append((0.006 + dx, yy, z))
    # Panel: iç yüz (kabine bakan) + kenarlarda gövdeye doğru 2 cm dönüş
    ic_on = [bm.verts.new((x, isaret * y, z)) for (x, y, z) in on_k]
    ic_arka = [bm.verts.new((x, isaret * y, z)) for (x, y, z) in arka_k]
    dis_on = [bm.verts.new((x + 0.004, isaret * (y + 0.024), z)) for (x, y, z) in on_k]
    dis_arka = [bm.verts.new((x - 0.004, isaret * (y + 0.024), z)) for (x, y, z) in arka_k]
    for k in range(len(zs) - 1):
        bm.faces.new((ic_arka[k], ic_on[k], ic_on[k + 1], ic_arka[k + 1]))
        bm.faces.new((ic_on[k], dis_on[k], dis_on[k + 1], ic_on[k + 1]))
        bm.faces.new((dis_arka[k], ic_arka[k], ic_arka[k + 1], dis_arka[k + 1]))
    bm.faces.new((ic_on[0], ic_arka[0], dis_arka[0], dis_on[0]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    panel = nesne(f"b-diregi-{'sol' if sol else 'sag'}", bm, [mz["ic-panel"]])
    for f in panel.data.polygons:
        f.use_smooth = True
    # Normaller kabine (−isaret y) baksın
    for f in panel.data.polygons:
        if f.normal.y * isaret > 0.5:
            f.flip()
    parcalar = [panel]
    # Emniyet kemeri: üstte trim çerçeveli ayarlanabilir bağlantı, aşağı inen koyu kemer kayışı
    def yuz(z, dy=0.0):
        h = isin(agac, (0.006, 0.0, z), (0, isaret, 0))
        return (abs(h.y) if h is not None else 0.7) - 0.022 - dy
    bm = bmesh.new()
    z0, z1 = 1.33, 1.39
    kutu = []
    for z in (z0, z1):
        y = yuz(z, 0.006)
        for dx in (-0.016, 0.016):
            kutu.append((0.006 + dx, isaret * y, z))
    for z in (z0, z1):
        y = yuz(z, -0.001)
        for dx in (-0.019, 0.019):
            kutu.append((0.006 + dx, isaret * y, z))
    vs = [bm.verts.new(c) for c in kutu]
    for f in ((0, 1, 3, 2), (4, 0, 2, 6), (1, 5, 7, 3), (0, 4, 5, 1), (2, 3, 7, 6)):
        bm.faces.new([vs[k] for k in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    baglanti = nesne("kemer-baglanti", bm, [mz["plastik"]])
    for f in baglanti.data.polygons:
        if f.normal.y * isaret > 0.5:
            f.flip()
    parcalar.append(baglanti)
    bm = bmesh.new()
    kz = [1.35, 1.25, 1.15, 1.05, 0.96]
    sol_k, sag_k = [], []
    for z in kz:
        y = yuz(z, 0.009)
        sol_k.append(bm.verts.new((0.006 - 0.022, isaret * y, z)))
        sag_k.append(bm.verts.new((0.006 + 0.022, isaret * y, z)))
    for k in range(len(kz) - 1):
        bm.faces.new((sol_k[k], sag_k[k], sag_k[k + 1], sol_k[k + 1]))
    kemer = nesne("kemer", bm, [mz["koltuk-orta"]])
    kal = kemer.modifiers.new("kal", "SOLIDIFY")
    kal.thickness = 0.0025
    uygula(kemer)
    parcalar.append(kemer)
    return parcalar


def tavan_ve_direkler(mz, govde):
    agac = agac_olustur(govde)
    parcalar = tavan_dosemesi(mz, agac)
    for sol in (True, False):
        parcalar += b_diregi(mz, agac, sol)
    return _birlestir(parcalar, "ic-tavan")


# ---------------------------------------------------------------------------
# Direksiyon (adım 47)
# ---------------------------------------------------------------------------
# Sitedeki iç mekânla aynı yer (src/arac3d/ic.ts): merkez three.js (0,55, 0,96, −0,37) → Blender
# (0,55, +0,37, 0,96); simidin üstü 0,42 rad öne yatık, yüzü sürücüye (−x) bakar.
DIREKSIYON_MERKEZ = Vector((0.55, KOLTUK_Y, 0.96))
DIREKSIYON_EGIM = 0.42


def _direksiyon_ekseni():
    yukari = Vector((math.sin(DIREKSIYON_EGIM), 0, math.cos(DIREKSIYON_EGIM)))
    yan = Vector((0, 1, 0))
    surucuye = Vector((-math.cos(DIREKSIYON_EGIM), 0, math.sin(DIREKSIYON_EGIM)))
    return yan, yukari, surucuye


def direksiyon(mz):
    """Markasız direksiyon: altı düzleştirilmiş simit (tutuş kesiti elips), üç kol, logosuz göbek
    yastığı, kolon kapağı. Tek düğüm `ic-direksiyon`."""
    yan, yukari, surucuye = _direksiyon_ekseni()
    M = DIREKSIYON_MERKEZ

    def yerel(u, v, d):
        return M + yan * u + yukari * v + surucuye * d

    R, alt_duz = 0.178, -0.148
    parcalar = []
    # --- Simit: yol boyunca elips kesit süpürme (72 × 12)
    n_yol, n_kesit = 80, 12
    yol = []
    for i in range(n_yol):
        f = 2 * math.pi * i / n_yol
        u, v = R * math.cos(f), R * math.sin(f)
        # Alt kısım yumuşakça düzleşir (D biçimi)
        if v < alt_duz + 0.05:
            k = yumusak(alt_duz + 0.05, alt_duz - 0.03, v)
            v = v + (alt_duz - v) * k * 0.92
        yol.append((u, v))
    bm = bmesh.new()
    halkalar = []
    for i in range(n_yol):
        u0, v0 = yol[i - 1]
        u1, v1 = yol[(i + 1) % n_yol]
        tu, tv = u1 - u0, v1 - v0
        L = math.hypot(tu, tv)
        nu, nv = tv / L, -tu / L  # düzlemde dışa doğru
        u, v = yol[i]
        if nu * u + nv * v < 0:
            nu, nv = -nu, -nv
        # Tutuş kalınlığı: yanlarda (saat 3 / 9) biraz kalın
        kal = 1.0 + 0.12 * abs(math.cos(2 * math.pi * i / n_yol)) ** 4
        h = []
        for j in range(n_kesit):
            t = 2 * math.pi * j / n_kesit
            a, b = 0.0145 * kal, 0.0185 * kal
            h.append(bm.verts.new(yerel(u + nu * a * math.cos(t), v + nv * a * math.cos(t), b * math.sin(t))))
        halkalar.append(h)
    for i in range(n_yol):
        h0, h1 = halkalar[i], halkalar[(i + 1) % n_yol]
        for j in range(n_kesit):
            bm.faces.new((h0[j], h0[(j + 1) % n_kesit], h1[(j + 1) % n_kesit], h1[j]))
    simit = nesne("direksiyon-simit", bm, [mz["koltuk"]])
    for p in simit.data.polygons:
        p.use_smooth = True
    parcalar.append(simit)

    # --- Kollar: göbekten simide, simidin biraz gerisinde (çanak); iki yan kol hafif aşağı, bir alt kol
    for aci, gen in ((math.radians(-8), 0.034), (math.radians(188), 0.034), (math.radians(-90), 0.03)):
        bm = bmesh.new()
        r0, r1 = 0.048, R - 0.008
        d0, d1 = -0.03, -0.006
        vs = []
        for (rr, dd, gg) in ((r0, d0, gen * 1.15), (r1, d1, gen * 0.8)):
            cu, cv = math.cos(aci), math.sin(aci)
            pu, pv = -cv, cu
            for s_ in (-1, 1):
                for k in (0, -0.014):
                    vs.append(bm.verts.new(yerel(rr * cu + s_ * gg / 2 * pu, rr * cv + s_ * gg / 2 * pv, dd + k)))
        F = [(0, 2, 6, 4), (1, 5, 7, 3), (0, 4, 5, 1), (2, 3, 7, 6), (0, 1, 3, 2), (4, 6, 7, 5)]
        for f in F:
            bm.faces.new([vs[k] for k in f])
        kol = nesne(f"direksiyon-kol{aci:.2f}", bm, [mz["ic-trim"]])
        bev = kol.modifiers.new("pah", "BEVEL")
        bev.width = 0.005
        bev.segments = 3
        for p in kol.data.polygons:
            p.use_smooth = True
        parcalar.append(kol)

    # --- Göbek yastığı (logo / yazı yok) ve kolon kapağı: direksiyon eksenine göre lathe
    def eksenli(ad, profil, mz_, seg=48):
        ob = lathe(ad, profil, seg=seg, mz=mz_)
        # lathe ekseni Blender Y → direksiyon ekseni (sürücüye): Y → surucuye, X → yan, Z → yukari
        donus = Matrix((yan, surucuye, yukari)).transposed()
        for v in ob.data.vertices:
            v.co = M + donus @ v.co
        return ob
    parcalar.append(eksenli("direksiyon-gobek", [(0.06, -0.04), (0.062, 0.0), (0.057, 0.017), (0.043, 0.025), (0.0, 0.027)], mz["ic-panel"]))
    parcalar.append(eksenli("direksiyon-halka", [(0.0635, -0.004), (0.0635, 0.006), (0.061, 0.008), (0.06, -0.004)], mz["ic-trim"]))
    parcalar.append(eksenli("direksiyon-kolon", [(0.0, -0.3), (0.06, -0.3), (0.058, -0.16), (0.045, -0.05), (0.036, -0.04)], mz["ic-panel"], seg=32))
    for p in parcalar:
        uygula(p)
    return _birlestir(parcalar, "ic-direksiyon")


# ---------------------------------------------------------------------------
# Tekerlek
# ---------------------------------------------------------------------------

def lathe(ad, profil, seg=64, mz=None):
    """(yarıçap, eksen) profilini Y ekseni çevresinde döndürür (tekerlek ekseni = Blender Y)."""
    bm = bmesh.new()
    halkalar = []
    for k in range(seg):
        a = 2 * math.pi * k / seg
        halkalar.append([bm.verts.new((r * math.cos(a), w, r * math.sin(a))) for (r, w) in profil])
    for k in range(seg):
        h0, h1 = halkalar[k], halkalar[(k + 1) % seg]
        for j in range(len(profil) - 1):
            bm.faces.new((h0[j], h1[j], h1[j + 1], h0[j + 1]))
    me = bpy.data.meshes.new(ad)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new(ad, me)
    bpy.context.collection.objects.link(ob)
    if mz:
        me.materials.append(mz)
    return ob


JANT_DESENI = os.environ.get("JANT_DESENI", "oluk")  # "oluk": 5 geniş, ortası oluklu kol; "cift": 5 çift kol (V)


def _birlestir(parcalar, ad):
    for p in parcalar:
        uygula(p)
    bpy.ops.object.select_all(action="DESELECT")
    for p in parcalar:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parcalar[0]
    bpy.ops.object.join()
    parcalar[0].name = ad
    return parcalar[0]


def _serit_ag(ad, noktalar, mz, kalinlik=0.018, pah=0.004):
    """noktalar[k][m] ızgarasından (radyal × enine) yüzey; kalınlık + pah verilir."""
    bm = bmesh.new()
    vs = [[bm.verts.new(p) for p in sira] for sira in noktalar]
    for k in range(len(vs) - 1):
        for m in range(len(vs[k]) - 1):
            bm.faces.new((vs[k][m], vs[k][m + 1], vs[k + 1][m + 1], vs[k + 1][m]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    # Yüzler dışa (+Y) baksın
    if sum(f.normal.y for f in bm.faces) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    me = bpy.data.meshes.new(ad)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(mz)
    ob = bpy.data.objects.new(ad, me)
    bpy.context.collection.objects.link(ob)
    kal = ob.modifiers.new("kalinlik", "SOLIDIFY")
    kal.thickness = kalinlik
    kal.offset = -1.0
    kal.use_even_offset = True
    if pah:
        bev = ob.modifiers.new("pah", "BEVEL")
        bev.width = pah
        bev.segments = 2
        bev.limit_method = "ANGLE"
        bev.angle_limit = math.radians(40)
    return ob


def tekerlek(mz, ad):
    """Lastik + jant (adım 45: dudakla ve göbekle kaynaşan kollar, koyu namlu, bijonlar) + fren diski."""
    r, w = TEKER_R, TEKER_W
    hw = w / 2
    # Lastik: yuvarlatılmış omuzlu profil (iç → dış)
    profil = []
    for k in range(13):
        t = k / 12
        a = math.pi * t
        profil.append((r * 0.74 + (r - r * 0.74) * (0.55 + 0.45 * math.sin(a)) ** 0.5 * 1.0, -hw + w * (0.5 - 0.5 * math.cos(a))))
    lastik = lathe(ad + "-lastik", [(r * 0.74, -hw * 0.95)] + [(min(rr, r), ww) for rr, ww in profil] + [(r * 0.74, hw * 0.95)], seg=72, mz=mz["lastik"])
    jr = r * 0.735
    # Jant dudağı (dış flanş): parlak; lastiğin üstüne hafif biner, içe doğru yüze iner
    dudak = lathe(
        ad + "-dudak",
        [(jr * 0.93, hw * 0.66), (jr * 0.965, hw * 0.79), (jr * 1.0, hw * 0.835), (jr * 1.03, hw * 0.82), (jr * 1.04, hw * 0.76), (jr * 1.0, hw * 0.62)],
        seg=96,
        mz=mz["jant"],
    )
    # Namlu (kolların arasından görünen iç): koyu, mat; derin çukur (drop center) etkisi
    namlu = lathe(
        ad + "-namlu",
        [(jr * 1.0, hw * 0.62), (jr * 0.99, hw * 0.3), (jr * 0.9, hw * 0.1), (jr * 0.9, -hw * 0.45), (jr * 0.99, -hw * 0.6), (jr * 1.0, -hw * 0.85)],
        seg=72,
        mz=mz["jant-ic"],
    )
    # Fren diski: havalandırmalı görünüm (iki yüzey arasında koyu boşluk) + koyu şapka
    disk = lathe(ad + "-disk", [(jr * 0.8, -0.028), (jr * 0.8, -0.006), (jr * 0.78, -0.004), (jr * 0.78, 0.004), (jr * 0.8, 0.006), (jr * 0.8, 0.028), (jr * 0.45, 0.028), (jr * 0.45, -0.028)], seg=64, mz=mz["disk"])
    sapka = lathe(ad + "-sapka", [(jr * 0.45, 0.028), (jr * 0.42, 0.05), (jr * 0.0, 0.05)], seg=40, mz=mz["jant-koyu"])
    parcalar = [lastik, dudak, namlu, disk, sapka]

    # Jant yüzü: göbekten dudağa uzanan kollar. Yüz hafif içbükey (göbek içeride), kol kesiti bombeli.
    r_gobek, r_dis = 0.082, jr * 0.95
    y_gobek, y_dis = hw * 0.50, hw * 0.69
    def y_cana(rr):
        t = sinirla((rr - r_gobek) / (r_dis - r_gobek))
        return y_gobek + (y_dis - y_gobek) * (t ** 0.75)
    K, M = 12, 6
    # Kollar dudaktan önce bir yüz halkasına kaynaşır (uçta açılma yerine düzgün birleşim)
    r_halka = jr * 0.885
    if JANT_DESENI == "oluk":
        # 5 geniş kol; her kolun ortası ince bir olukla ikiye ayrılır
        kollar = [(2 * math.pi * (i // 2) / 5, 0.034 if i % 2 else -0.034) for i in range(10)]
        def yarim(t):
            return 0.0135 - 0.0025 * t
    else:
        # 5 çift kol: göbekte birbirine yakın, dışa doğru açılan V
        kollar = [(2 * math.pi * (i // 2) / 5, 0.13 if i % 2 else -0.13) for i in range(10)]
        def yarim(t):
            return 0.0118 + 0.004 * (1 - t) ** 2
        def ayrilma(t):
            return 0.28 + 0.72 * t
    for j, (merkez, ayri) in enumerate(kollar):
        izgara = []
        for k in range(K + 1):
            t = k / K
            rr = r_gobek - 0.004 + (r_halka + 0.008 - r_gobek + 0.004) * t
            if JANT_DESENI == "oluk":
                # Oluk sabit genişlikte (~5 mm): iki yarım kol oluğun iki yanında
                isaret = 1 if ayri > 0 else -1
                tc = merkez + isaret * (0.0025 + yarim(t)) / rr
            else:
                tc = merkez + ayri * ayrilma(t)
            yg = yarim(t)
            sira = []
            for m in range(M + 1):
                u = -1 + 2 * m / M
                th = tc + u * yg / rr
                yy = y_cana(rr) + 0.0055 * (1 - u * u)
                sira.append((rr * math.cos(th), yy, rr * math.sin(th)))
            izgara.append(sira)
        parcalar.append(_serit_ag(f"{ad}-kol{j}", izgara, mz["jant"], kalinlik=0.022, pah=0.0025))
    # Yüz halkası: kolların dış uçlarını taşır, dudağa iner
    yh = y_cana(r_halka)
    parcalar.append(lathe(ad + "-halka", [(r_halka - 0.004, yh - 0.022), (r_halka - 0.004, yh + 0.002), (r_halka + 0.004, yh + 0.006), (jr * 0.935, hw * 0.665), (jr * 0.935, yh - 0.022)], seg=96, mz=mz["jant"]))
    # Göbek: kollar burada birleşir; 5 bijon ve küçük düz kapak (logo yok)
    gobek = lathe(ad + "-gobek", [(r_gobek + 0.012, y_gobek - 0.02), (r_gobek + 0.012, y_gobek + 0.004), (r_gobek - 0.004, y_gobek + 0.012), (0.048, y_gobek + 0.014), (0.044, y_gobek + 0.006), (0.0, y_gobek + 0.006)], seg=60, mz=mz["jant"])
    kapak = lathe(ad + "-kapak", [(0.034, y_gobek + 0.004), (0.034, y_gobek + 0.016), (0.03, y_gobek + 0.021), (0.0, y_gobek + 0.022)], seg=40, mz=mz["jant-koyu"])
    parcalar += [gobek, kapak]
    for i in range(5):
        a = 2 * math.pi * (i + 0.5) / 5
        bijon = lathe(f"{ad}-bijon{i}", [(0.0095, y_gobek + 0.004), (0.0095, y_gobek + 0.018), (0.007, y_gobek + 0.022), (0.0, y_gobek + 0.022)], seg=6, mz=mz["krom"])
        for v in bijon.data.vertices:
            v.co.x += 0.062 * math.cos(a)
            v.co.z += 0.062 * math.sin(a)
        for pl in bijon.data.polygons:
            pl.use_smooth = False
        parcalar.append(bijon)
    return _birlestir(parcalar, ad)


def kaliper(mz, ad):
    """Dönmeyen fren kaliperi: diskin arka-üst kısmını saran yay biçimli, köşeleri yuvarlatılmış blok."""
    jr = TEKER_R * 0.735
    bm = bmesh.new()
    r0, r1 = jr * 0.6, jr * 0.88
    a0, a1 = math.radians(128), math.radians(172)
    y0, y1 = -0.046, 0.042
    n = 8
    halkalar = []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        c, s_ = math.cos(a), math.sin(a)
        halkalar.append([bm.verts.new((rr * c, yy, rr * s_)) for (rr, yy) in ((r0, y0), (r1, y0), (r1, y1), (r0, y1))])
    for i in range(n):
        h0, h1 = halkalar[i], halkalar[i + 1]
        for j in range(4):
            bm.faces.new((h0[j], h0[(j + 1) % 4], h1[(j + 1) % 4], h1[j]))
    bm.faces.new(halkalar[0][::-1])
    bm.faces.new(halkalar[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(ad)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(mz["kaliper"])
    ob = bpy.data.objects.new(ad, me)
    bpy.context.collection.objects.link(ob)
    bev = ob.modifiers.new("pah", "BEVEL")
    bev.width = 0.012
    bev.segments = 3
    bev.harden_normals = True
    uygula(ob)
    return ob


# ---------------------------------------------------------------------------
# Ana akış
# ---------------------------------------------------------------------------

def sahneyi_temizle():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def olustur():
    sahneyi_temizle()
    mz = malzemeleri_kur()
    govde = govde_olustur(mz)
    kapilar = kapilari_ayir(govde)
    on_yuz(mz, govde)
    # Kapılar: ince kalınlık (açılınca kenarı görünsün); iç yüz (içe bakan kabuk) döşeme malzemesi
    adlar = list(mz.keys())
    for ad, ob in kapilar.items():
        kal = ob.modifiers.new("kalinlik", "SOLIDIFY")
        kal.thickness = 0.03
        kal.offset = -1.0
        uygula(ob)
        isaret = 1 if ad.endswith("sol") else -1
        for p in ob.data.polygons:
            if adlar[p.material_index] != "cam" and p.normal.y * isaret < -0.25:
                p.material_index = adlar.index("doseme")
    # Gösterge paneli (adım 42): kapı donanımından önce — panel yan duvara kapı döşemesi değil kapı
    # yüzeyi referans alınarak oturtulsun
    gosterge_paneli(mz, govde, kapilar)
    koltuklar(mz)
    direksiyon(mz)
    orta_konsol(mz)
    ekranlar(mz)
    tavan_ve_direkler(mz, govde)
    # Kapı donanımı (adım 39): ön kapılarda yan ayna, tüm kapılarda gömme kol (arka kenara yakın)
    for ad, ob in kapilar.items():
        sol = ad.endswith("sol")
        on = "-on-" in ad
        ekler = [kapi_kolu(mz, ob, (ON_KAPI[0] + 0.21) if on else (ARKA_KAPI[0] + 0.24), sol)]
        if on:
            ekler += yan_ayna(mz, ob, sol)
        ekler += kapi_dosemesi(mz, ob, on, sol)
        kapiya_ekle(ob, ekler)
    # Tekerlek ve kaliper ağı bir kez kurulur, dört düğüm aynı ağı paylaşır (GLB'de tek kopya). Sağ
    # taraf düğüm ölçeğiyle (y = −1) aynalanır; three.js ters determinantlı nesnede yüz yönünü çevirir.
    # Dönüş yönü iki yanda aynı kalır.
    teker_agi = tekerlek(mz, "teker-on-sol")
    kaliper_agi = kaliper(mz, "kaliper-on-sol")
    tekerler = []
    for x, on in ((ON_AKS, True), (ARKA_AKS, False)):
        for sol in (True, False):
            ad = f"teker-{'on' if on else 'arka'}-{'sol' if sol else 'sag'}"
            for kaynak, adi in ((teker_agi, ad), (kaliper_agi, ad.replace("teker", "kaliper"))):
                if kaynak.name == adi:
                    ob = kaynak
                else:
                    ob = bpy.data.objects.new(adi, kaynak.data)
                    bpy.context.collection.objects.link(ob)
                if not sol:
                    ob.scale = (1, -1, 1)
                ob.location = (x, (YARIM_W - TEKER_W / 2 - 0.02) * (1 if sol else -1), TEKER_R)
                if adi.startswith("teker"):
                    tekerler.append(ob)
    return govde, kapilar, tekerler


def onizleme(klasor, ad="onizleme"):
    """Cycles ile stüdyo önizlemesi (yalnızca geliştirme sırasında bakmak için)."""
    sahne = bpy.context.scene
    sahne.render.engine = "CYCLES"
    sahne.cycles.device = "CPU"
    sahne.cycles.samples = int(os.environ.get('ORNEK', 24))
    sahne.cycles.use_denoising = True
    sahne.render.resolution_x = 960
    sahne.render.resolution_y = 540
    sahne.view_settings.view_transform = "AgX"
    dunya = bpy.data.worlds.new("dunya")
    sahne.world = dunya
    dunya.use_nodes = True
    bg = dunya.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.02, 0.022, 0.025, 1)
    bg.inputs["Strength"].default_value = 1.0
    # Zemin
    bpy.ops.mesh.primitive_plane_add(size=40)
    zemin = bpy.context.active_object
    zm = malzeme("zemin", (0.03, 0.032, 0.034), puruz=0.35)
    zemin.data.materials.append(zm)
    # Softbox ışıklar
    for (konum, enerji, boy) in (((0, 0, 6), 900, 6), ((4, 5, 3), 500, 3), ((-5, -4, 2.5), 350, 3), ((6, -3, 1.5), 200, 2)):
        bpy.ops.object.light_add(type="AREA", location=konum)
        l = bpy.context.active_object
        l.data.energy = enerji
        l.data.size = boy
        yon = Vector((0, 0, 0.6)) - Vector(konum)
        l.rotation_euler = yon.to_track_quat("-Z", "Y").to_euler()
    if os.environ.get("KAPISIZ"):
        # İç mekânı yandan görmek için kapılar gizlenir (yalnızca önizleme)
        for ob in bpy.data.objects:
            if ob.name.startswith("kapi-"):
                ob.hide_render = True
    os.makedirs(klasor, exist_ok=True)
    gorunumler = (((5.6, 4.4, 1.8), (0, 0, 0.75)), ((-5.2, 4.6, 2.2), (0, 0, 0.7)), ((0.2, 7.5, 1.0), (0, 0, 0.75)), ((7.2, 0, 1.2), (0, 0, 0.75)), ((4.6, 1.9, 1.05), (1.8, 0, 0.62)), ((2.4, 3.1, 1.35), (0.35, 0.9, 0.88)), ((3.4, -4.6, 1.7), (0.2, 0, 0.8)), ((2.25, 2.9, 0.62), (1.45, 0.9, 0.42)), ((0.35, 2.5, 1.45), (-0.4, 0.0, 0.78)), ((0.62, -0.05, 1.3), (-1.2, 0.0, 0.75)), ((-0.05, 0.42, 1.2), (0.9, 0.3, 0.92)), ((-0.35, 0.0, 1.3), (0.5, 0.0, 0.55)), ((0.3, 1.1, 0.95), (0.35, 0.0, 0.55)), ((0.35, -0.25, 1.2), (0.8, 0.05, 1.08)), ((0.6, 0.5, 1.35), (0.85, 0.0, 1.0)))
    secili = [int(v) for v in os.environ.get("GORUNUM", "0,1,2,3").split(",")]
    for i, (konum, hedef) in enumerate(gorunumler):
        if i not in secili:
            continue
        cam_veri = bpy.data.cameras.new(f"kamera{i}")
        cam_veri.lens = 50
        cam = bpy.data.objects.new(f"kamera{i}", cam_veri)
        bpy.context.collection.objects.link(cam)
        cam.location = konum
        cam.rotation_euler = (Vector(hedef) - Vector(konum)).to_track_quat("-Z", "Y").to_euler()
        sahne.camera = cam
        sahne.render.filepath = os.path.join(klasor, f"{ad}-{i}.png")
        bpy.ops.render.render(write_still=True)


def main():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
    p = argparse.ArgumentParser()
    p.add_argument("--cikti")
    p.add_argument("--onizleme")
    p.add_argument("--ad", default="onizleme")
    a = p.parse_args(argv)
    olustur()
    if a.cikti:
        bpy.ops.export_scene.gltf(filepath=a.cikti, export_format="GLB", export_apply=True, export_yup=True)
    if a.onizleme:
        onizleme(a.onizleme, a.ad)


if __name__ == "__main__":
    main()
