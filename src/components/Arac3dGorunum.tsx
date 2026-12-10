import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BatteryCharging,
  Boxes,
  Car,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  LogOut,
  Pause,
  Play,
  PlugZap,
  Recycle,
  RotateCcw,
  X,
  Zap,
} from 'lucide-react';
import { Link } from './DilLink';
import { KURULUM_YOLU } from './InstallCta';
import Arac3dYedek from './Arac3dYedek';
import SoketPimleri from './SoketPimleri';
import { useDil, useT } from '../i18n';
import { AKIS_BILGILERI, CEKIS_BILGILERI, PARCA_BILGILERI } from '../data/parcaBilgileri';
import type { AkisTuru, Mod, ParcaAdi, Sahne, Varyant } from '../arac3d/sahne';
import { BOYA_RENKLERI, BOYA_SIRASI, type BoyaRengi, boyaCss, VARSAYILAN_BOYA } from '../arac3d/renkler';

/**
 * Lejant renkleri — src/arac3d/bilesenler.ts → PARCA_RENK ile aynı tutulmalı.
 * (Burada ayrıca yazılı: o dosya three.js içerir ve yalnızca sahne yüklenince indirilir.)
 */
const PARCA_SIRASI = [
  ['batarya', '#22c55e'],
  ['motor', '#f59e0b'],
  ['reduktor', '#94a3b8'],
  ['inverter', '#60a5fa'],
  ['obc', '#a78bfa'],
  ['soket', '#f472b6'],
  ['sogutma', '#22d3ee'],
  ['kablo', '#f97316'],
] as const;
const PARCA_RENGI = Object.fromEntries(PARCA_SIRASI) as Record<ParcaAdi, string>;
/** Bilgi kartında kurulum teklifi bağlantısı gösterilen parçalar (AC şarjla doğrudan ilgili). */
const TEKLIF_PARCALARI: ParcaAdi[] = ['obc', 'soket'];
/** Akım renkleri — src/arac3d/akis.ts → AKIM_RENGI ile aynı tutulmalı. */
const AKIM_RENGI = { ac: '#fbbf24', dc: '#22c55e', sogutma: '#22d3ee' } as const;
const AKISLAR: { ad: AkisTuru; ikon: typeof Zap }[] = [
  { ad: 'surus', ikon: Car },
  { ad: 'geri', ikon: Recycle },
  { ad: 'ac', ikon: PlugZap },
  { ad: 'dc', ikon: BatteryCharging },
];
const CEKISLER: Varyant['cekis'][] = ['arka', 'on', 'dortCeker'];
const SOKETLER: Varyant['soket'][] = ['arkaSol', 'arkaSag', 'onSol', 'onSag'];
const VARSAYILAN: Varyant = { cekis: 'arka', soket: 'arkaSol' };

/** Küçük seçim düğmesi (segmentli grup içinde). */
function Secenek({ secili, onClick, children }: { secili: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={secili}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300 ${
        secili
          ? 'border-green-500 bg-green-500 text-black'
          : 'border-gray-700 text-gray-300 hover:border-green-500 hover:text-green-400'
      }`}
    >
      {children}
    </button>
  );
}

/** three.js'i yüklemeden önce WebGL desteğini kontrol eder. */
function webglVarMi(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

type Durum = 'yukleniyor' | 'hazir' | 'webglYok' | 'hata';

type Ozellikler = {
  /** Başlangıç yerleşimi (araç sayfasında kaynaktaki çekiş / soket yeri). */
  varyant?: Varyant;
  /** Patlatılmış görünümde yerleşim / soket seçim düğmeleri gösterilsin mi (deneme sayfasında evet). */
  varyantSecimi?: boolean;
  /** Varyant seçimi kapalıyken düğmelerin yerine gösterilecek açıklama. */
  yerlesimAciklamasi?: string;
  /** Adım 14: görünüm / akış / parça / yerleşim seçimi adres çubuğunda saklansın (yenileyince, paylaşınca aynı görünüm). */
  adresteSakla?: boolean;
  /** Kartlardaki "teklif al" bağlantısının hedefi (araç sayfasında araç bilgisiyle). */
  teklifYolu?: string;
  /** F adım 16: araç sayfasında akış kartına eklenen, o araca ait kaynaklı bilgi (yalnızca kaynakta olan akışlar). */
  akisEki?: Partial<Record<AkisTuru, { metin: string; kaynak?: string }>>;
};

const PARCALAR = PARCA_SIRASI.map(([ad]) => ad) as ParcaAdi[];
type AdresDurumu = {
  gorunum?: 'parcalar' | 'ic';
  akis?: AkisTuru;
  adim?: number;
  parca?: ParcaAdi;
  varyant?: Varyant;
  renk?: BoyaRengi;
};
/** Adım 26: adım adım anlatımda bir adımın ekranda kalma süresi (ms). */
const ADIM_SURESI = 4500;
const icinde = <T extends string>(liste: readonly T[], d: string | null): T | undefined =>
  d !== null && (liste as readonly string[]).includes(d) ? (d as T) : undefined;

/** Adresteki ?gorunum=parcalar&akis=ac&parca=obc&cekis=on&soket=onSag değerlerini okur; geçersizleri yok sayar. */
function adresiOku(varyantSecimi: boolean, varsayilan: Varyant): AdresDurumu {
  if (typeof window === 'undefined') return {};
  const p = new URLSearchParams(window.location.search);
  const d: AdresDurumu = { gorunum: icinde(['parcalar', 'ic'] as const, p.get('gorunum')) };
  if (d.gorunum === 'parcalar') {
    d.akis = icinde(AKISLAR.map((a) => a.ad), p.get('akis'));
    // Adım 26: ?adim=2 → kartın 2. maddesi (adreste 1'den başlar)
    const adim = Number(p.get('adim'));
    if (d.akis && Number.isInteger(adim) && adim >= 1 && adim <= 4) d.adim = adim - 1;
    if (!d.akis) d.parca = icinde(PARCALAR, p.get('parca'));
  }
  // Adım 41: ?renk=beyaz (gövde rengi)
  d.renk = icinde(BOYA_SIRASI, p.get('renk'));
  if (varyantSecimi) {
    const cekis = icinde(CEKISLER, p.get('cekis'));
    const soket = icinde(SOKETLER, p.get('soket'));
    if (cekis || soket) d.varyant = { cekis: cekis ?? varsayilan.cekis, soket: soket ?? varsayilan.soket };
  }
  return d;
}

const ADRES_ANAHTARLARI = ['gorunum', 'akis', 'adim', 'parca', 'cekis', 'soket', 'renk'];

/**
 * Temsili 3D araç görünümü: 360° çevirme, içeri girme, patlatılmış görünüm, parça kartları,
 * enerji akışı animasyonları. three.js yalnızca bu bileşen ekrana gelince ayrı parça olarak yüklenir.
 * Kullanıldığı yerler: /deneme/arac-3d, /araclar/:slug. Yol haritası: docs/arac-3d-plan.md.
 */
export default function Arac3dGorunum({
  varyant: baslangic,
  varyantSecimi = true,
  yerlesimAciklamasi,
  adresteSakla = false,
  teklifYolu = KURULUM_YOLU,
  akisEki,
}: Ozellikler) {
  const t = useT();
  const m = t.arac3d;
  const dil = useDil();
  const kapRef = useRef<HTMLDivElement>(null);
  const sahneRef = useRef<Sahne | null>(null);
  const [durum, setDurum] = useState<Durum>('yukleniyor');
  const [mod, setMod] = useState<Mod>('dis');
  const [secili, setSecili] = useState<ParcaAdi | null>(null);
  const [akis, setAkis] = useState<AkisTuru | null>(null);
  // Adım 26: akış kartında seçili madde (0'dan; null = tüm akış) ve otomatik ilerleme
  const [adim, setAdim] = useState<number | null>(null);
  const [oynuyor, setOynuyor] = useState(false);
  const bekleyenAdim = useRef<number | null>(null);
  const akisKartiRef = useRef<HTMLElement>(null);
  // Adım 27: sahnedeki parça etiketleri seçili dilde
  const kisaAdlarRef = useRef(m.kisaAdlar);
  kisaAdlarRef.current = m.kisaAdlar;
  useEffect(() => {
    sahneRef.current?.etiketAdlari(m.kisaAdlar);
  }, [m.kisaAdlar, durum]);
  // Adım 14: adresten geri yüklenecek görünüm (yalnızca ilk açılışta okunur)
  const [adres] = useState<AdresDurumu>(() => (adresteSakla ? adresiOku(varyantSecimi, baslangic ?? VARSAYILAN) : {}));
  const bekleyen = useRef<AdresDurumu | null>(adres.gorunum ? adres : null);
  const [varyant, setVaryant] = useState<Varyant>(adres.varyant ?? baslangic ?? VARSAYILAN);
  // Sahne yalnızca bir kez kurulur; başlangıç yerleşimi o anki değerle verilir
  const ilkVaryant = useRef(adres.varyant ?? baslangic ?? VARSAYILAN);
  // Adım 41: gövde rengi (yalnızca Blender modeli yüklendiyse seçilebilir)
  const [renk, setRenk] = useState<BoyaRengi>(adres.renk ?? VARSAYILAN_BOYA);
  const ilkRenk = useRef(renk);
  const [renkVar, setRenkVar] = useState(false);

  useEffect(() => {
    const kap = kapRef.current;
    if (!kap) return;
    if (!webglVarMi()) {
      setDurum('webglYok');
      return;
    }
    let iptal = false;
    // three.js ayrı bir parça olarak yalnızca burada yüklenir — adım 10: sahne ekrana girince
    // (araç sayfasında 3D sayfanın altında; ilk açılışta ~170 kB gzip indirilmesin)
    const yukle = () =>
      Promise.all([
        import('../arac3d/sahne'),
        // Blender modeli; indirilemezse kodla üretilen araçla devam edilir
        import('../arac3d/modelArac').then((m) => m.modelYukle()).catch(() => undefined),
      ])
        .then(([{ sahneKur }, model]) => {
          if (iptal) return;
          sahneRef.current = sahneKur(kap, {
            model,
            varyant: ilkVaryant.current,
            boyaRengi: BOYA_RENKLERI[ilkRenk.current],
            etiketAdlari: kisaAdlarRef.current,
            hazir: () => setDurum('hazir'),
            modDegisti: setMod,
            parcaSecildi: setSecili,
            akisDegisti: (t) => {
              setAkis(t);
              // Yeni akış (ya da yerleşim değişince yeniden kurulan akış) tümüyle başlar
              setAdim(t ? bekleyenAdim.current : null);
              bekleyenAdim.current = null;
              setOynuyor(false);
            },
          });
          setRenkVar(sahneRef.current.renkDestekli);
        })
        .catch(() => {
          if (!iptal) setDurum('hata');
        });
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver === 'undefined') yukle();
    else {
      io = new IntersectionObserver(
        ([g]) => {
          if (!g.isIntersecting) return;
          io?.disconnect();
          yukle();
        },
        { rootMargin: '0px' },
      );
      io.observe(kap);
    }
    return () => {
      iptal = true;
      io?.disconnect();
      sahneRef.current?.kapat();
      sahneRef.current = null;
    };
  }, []);

  // Esc ile araçtan çık / seçimi kaldır / aracı birleştir; patlatılmış görünümde ← → ile parçalar arasında gezin
  useEffect(() => {
    if (mod !== 'ic' && mod !== 'parca') return;
    const tus = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const hedef = e.target as HTMLElement | null;
      if (hedef && /^(INPUT|TEXTAREA|SELECT)$/.test(hedef.tagName)) return;
      const s = sahneRef.current;
      if (!s) return;
      if (e.key === 'Escape') {
        if (mod === 'ic') s.disariCik();
        else if (akis) s.akis(null);
        else if (secili) s.parcaSec(null);
        else s.parcalar(false);
      } else if (mod === 'parca' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        s.parcaKaydir(e.key === 'ArrowRight' ? 1 : -1);
      }
    };
    window.addEventListener('keydown', tus);
    return () => window.removeEventListener('keydown', tus);
  }, [mod, secili, akis]);

  // Adım 14: adresteki görünüme sırayla geç (sahne hazır → parçaları aç → akış / parça seç)
  useEffect(() => {
    const b = bekleyen.current;
    const s = sahneRef.current;
    if (!b || !s || durum !== 'hazir') return;
    if (b.gorunum === 'ic') {
      if (mod === 'dis') s.iceriGir();
      bekleyen.current = null;
    } else if (mod === 'dis') s.parcalar(true);
    else if (mod === 'parca') {
      if (b.akis) {
        bekleyenAdim.current = b.adim ?? null;
        s.akis(b.akis);
      } else if (b.parca) s.parcaSec(b.parca);
      bekleyen.current = null;
    }
  }, [durum, mod]);

  // Adım 14: seçimleri adres çubuğuna yaz (geçmişe yeni kayıt eklemeden; diğer parametreler korunur)
  useEffect(() => {
    if (!adresteSakla || durum !== 'hazir' || bekleyen.current || mod === 'gecis') return;
    const p = new URLSearchParams(window.location.search);
    for (const k of ADRES_ANAHTARLARI) p.delete(k);
    if (mod === 'ic') p.set('gorunum', 'ic');
    if (mod === 'parca') {
      p.set('gorunum', 'parcalar');
      if (akis) {
        p.set('akis', akis);
        if (adim !== null) p.set('adim', String(adim + 1));
      } else if (secili) p.set('parca', secili);
    }
    if (varyantSecimi && (varyant.cekis !== VARSAYILAN.cekis || varyant.soket !== VARSAYILAN.soket)) {
      p.set('cekis', varyant.cekis);
      p.set('soket', varyant.soket);
    }
    if (renkVar && renk !== VARSAYILAN_BOYA) p.set('renk', renk);
    const q = p.toString();
    const yeni = `${window.location.pathname}${q ? `?${q}` : ''}${window.location.hash}`;
    if (yeni !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(window.history.state, '', yeni);
    }
  }, [adresteSakla, durum, mod, akis, adim, secili, varyant, varyantSecimi, renk, renkVar]);

  const bilgi = secili ? PARCA_BILGILERI[dil][secili] : null;
  const akisBilgi = akis ? AKIS_BILGILERI[dil][akis] : null;
  const adimSayisi = akisBilgi?.adimlar.length ?? 0;

  // Adım 26: seçili adımı sahneye ilet (parçalar ve akış yolları öne çıkar)
  useEffect(() => {
    if (akis) sahneRef.current?.akisAdimi(adim);
  }, [akis, adim]);

  // Adım 26: masaüstünde kart kendi içinde kayar → seçili madde kartın görünen alanına gelsin
  // (yalnızca kartın içi kaydırılır; mobilde sayfa kaydırılmaz, ziyaretçi sahneye bakıyor olabilir)
  useEffect(() => {
    const kart = akisKartiRef.current;
    if (adim === null || !kart || !window.matchMedia('(min-width: 640px)').matches) return;
    const d = kart.querySelectorAll<HTMLElement>('[data-akis-adimi]')[adim];
    if (!d) return;
    const ust = d.getBoundingClientRect().top - kart.getBoundingClientRect().top + kart.scrollTop;
    if (ust < kart.scrollTop || ust + d.offsetHeight > kart.scrollTop + kart.clientHeight) {
      kart.scrollTo({ top: Math.max(0, ust - 12), behavior: 'smooth' });
    }
  }, [adim]);

  // Adım 26: "Adım adım izle" — maddeler sırayla öne çıkar, sondan başa sarar
  useEffect(() => {
    if (!oynuyor || !adimSayisi) return;
    const z = window.setTimeout(() => setAdim((a) => (a === null ? 0 : (a + 1) % adimSayisi)), ADIM_SURESI);
    return () => window.clearTimeout(z);
  }, [oynuyor, adim, adimSayisi]);
  const adimAdimDegistir = () => {
    if (oynuyor) setOynuyor(false);
    else {
      setOynuyor(true);
      // Başlarken ilk adım (ya da seçili adım) hemen görünsün
      setAdim((a) => a ?? 0);
      // Mobilde kart sahnenin altında: izlemek için sahneye kaydır (kart yanda değilse)
      const kap = kapRef.current?.parentElement;
      if (kap && window.matchMedia('(max-width: 639px)').matches) {
        const azHareket = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        kap.scrollIntoView({ block: 'start', behavior: azHareket ? 'auto' : 'smooth' });
      }
    }
  };
  const varyantSec = (v: Varyant) => {
    setVaryant(v);
    sahneRef.current?.varyant(v);
  };

  return (
    <>
    <div className="relative mt-8">
      <div className="relative scroll-mt-20 rounded-2xl border border-gray-800 bg-black overflow-hidden aspect-[4/5] sm:aspect-[16/9]">
        <div
          ref={kapRef}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
          role="img"
          aria-label={m.sahneEtiketi}
        />

        {/* Sürekli görünen uyarı etiketi (değişmez kural) */}
        <p className="pointer-events-none absolute left-3 top-3 right-14 sm:right-auto sm:max-w-[70%] rounded-lg bg-black/70 px-3 py-1.5 text-xs text-gray-300 border border-gray-700 backdrop-blur-sm">
          <span className="font-semibold text-green-400">{m.temsili}</span> — {m.temsiliAciklama}
        </p>

        {durum === 'hazir' && (mod === 'dis' || mod === 'parca') && (
          <button
            type="button"
            onClick={() => sahneRef.current?.sifirla()}
            title={m.sifirla}
            className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-lg border border-gray-700 bg-black/70 px-2.5 sm:px-3 py-2 sm:py-1.5 text-xs font-semibold text-gray-200 hover:border-green-500 hover:text-green-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only">{m.sifirla}</span>
          </button>
        )}

        {/* Parçaları göster / Aracı birleştir */}
        {durum === 'hazir' && (mod === 'dis' || mod === 'parca') && (
          <button
            type="button"
            onClick={() => sahneRef.current?.parcalar(mod === 'dis')}
            aria-pressed={mod === 'parca'}
            aria-keyshortcuts={mod === 'parca' ? 'Escape' : undefined}
            className={`absolute bottom-16 sm:bottom-3 inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300 ${
              mod === 'parca'
                ? 'right-3 bg-green-500 text-black hover:bg-green-400'
                : 'left-3 sm:left-auto sm:right-36 border border-green-500/70 bg-black/70 text-green-400 hover:bg-green-500/10'
            }`}
          >
            <Boxes className="h-4 w-4" />
            {mod === 'parca' ? m.birlestir : m.parcalariGoster}
          </button>
        )}

        {/* İçeri gir / Dışarı çık (klavye ve dokunmatik için de düğme) */}
        {durum === 'hazir' && (mod === 'dis' || mod === 'ic') && (
          <button
            type="button"
            onClick={() => (mod === 'ic' ? sahneRef.current?.disariCik() : sahneRef.current?.iceriGir())}
            aria-keyshortcuts={mod === 'ic' ? 'Escape' : undefined}
            className="absolute bottom-16 sm:bottom-3 right-3 inline-flex items-center gap-2 rounded-lg bg-green-500 px-3.5 py-2 text-sm font-bold text-black hover:bg-green-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
          >
            {mod === 'ic' ? <LogOut className="h-4 w-4" /> : <DoorOpen className="h-4 w-4" />}
            {mod === 'ic' ? m.disariCik : m.iceriGir}
          </button>
        )}

        {durum === 'yukleniyor' && (
          <div className="absolute inset-0 flex items-center justify-center" role="status" aria-live="polite">
            <div className="h-10 w-10 rounded-full border-2 border-gray-800 border-t-green-500 animate-spin" />
            <span className="sr-only">{t.ortak.yukleniyor}</span>
          </div>
        )}

        {(durum === 'webglYok' || durum === 'hata') && (
          <div className="absolute inset-0 flex flex-col items-center justify-center overflow-y-auto">
            <Arac3dYedek varyant={varyant} etiketler={m.parcaAdlari} />
            <p className="mt-4 mb-4 px-6 text-center text-sm text-gray-300 max-w-md">
              {durum === 'webglYok' ? m.webglYok : m.hata}
            </p>
          </div>
        )}

        {/* Adım 26: mobilde akış kartı sahnenin altında kalır → seçili adım sahnenin içinde de yazılı */}
        {durum === 'hazir' && mod === 'parca' && akisBilgi && adim !== null && (
          <p
            className="sm:hidden pointer-events-none absolute bottom-3 left-3 right-3 rounded-xl border border-green-500/40 bg-black/80 px-3 py-1.5 text-xs text-gray-200"
            aria-hidden
            data-adim-yazisi
          >
            {/* İç öğe kırpılır: dış öğenin dolgusunda 3. satırın ucu görünmesin */}
            <span className="line-clamp-2">
              <span className="font-bold text-green-400">
                {adim + 1}/{adimSayisi}
              </span>{' '}
              {akisBilgi.adimlar[adim]}
            </span>
          </p>
        )}
        {durum === 'hazir' && mod !== 'gecis' && (
          <p
            className={`${mod === 'parca' && akis && adim !== null ? 'hidden sm:block ' : ''}pointer-events-none absolute bottom-3 left-3 sm:left-1/2 sm:-translate-x-1/2 right-3 sm:right-auto sm:w-max sm:max-w-[60%] text-center rounded-full bg-black/70 px-3 py-1 text-xs text-gray-400 border border-gray-800`}
            aria-live="polite"
          >
            {mod === 'ic' ? m.ipucuIc : mod === 'parca' ? (secili ? m.ipucuParcaSecili : m.ipucuParca) : m.ipucu}
          </p>
        )}
      </div>

      {/* Parça bilgi kartı: masaüstünde sahnenin sağında, mobilde sahnenin altında */}
      {mod === 'parca' && secili && bilgi && (
        <section
          className="mt-4 sm:mt-0 sm:absolute sm:right-3 sm:top-14 sm:w-80 sm:max-h-[calc(100%-8rem)] overflow-y-auto rounded-2xl border border-gray-700 bg-gray-950/90 sm:backdrop-blur-sm p-4 shadow-xl"
          aria-live="polite"
          aria-labelledby="parca-karti-baslik"
        >
          <div className="flex items-start gap-2">
            <span
              className="mt-1.5 h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: PARCA_RENGI[secili] }}
              aria-hidden
            />
            <h2 id="parca-karti-baslik" className="flex-1 text-base font-bold text-white">
              {m.parcaAdlari[secili]}
            </h2>
            <button
              type="button"
              onClick={() => sahneRef.current?.parcaSec(null)}
              title={m.kartKapat}
              aria-label={m.kartKapat}
              className="-mr-1 -mt-1 rounded-md p-1.5 text-gray-400 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-sm text-gray-200">{bilgi.ozet}</p>
          {secili === 'soket' && <SoketPimleri />}
          <ul className="mt-3 space-y-1.5 text-sm text-gray-400 list-disc pl-5 marker:text-green-500">
            {bilgi.maddeler.map((md) => (
              <li key={md}>{md}</li>
            ))}
          </ul>
          {TEKLIF_PARCALARI.includes(secili) && (
            <Link
              to={teklifYolu}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-green-400 hover:text-green-300 hover:underline"
            >
              {m.kartTeklif}
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          <p className="mt-3 text-xs text-gray-500">{m.kartNotu}</p>
          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => sahneRef.current?.parcaKaydir(-1)}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-700 px-2.5 py-1.5 text-xs font-semibold text-gray-300 hover:border-green-500 hover:text-green-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              {m.oncekiParca}
            </button>
            <button
              type="button"
              onClick={() => sahneRef.current?.parcaKaydir(1)}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-700 px-2.5 py-1.5 text-xs font-semibold text-gray-300 hover:border-green-500 hover:text-green-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
            >
              {m.sonrakiParca}
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* Enerji akışı kartı: parça kartıyla aynı yerde */}
      {mod === 'parca' && akis && akisBilgi && (
        <section
          ref={akisKartiRef}
          className="mt-4 sm:mt-0 sm:absolute sm:right-3 sm:top-14 sm:w-80 sm:max-h-[calc(100%-8rem)] overflow-y-auto rounded-2xl border border-gray-700 bg-gray-950/90 sm:backdrop-blur-sm p-4 shadow-xl"
          aria-live="polite"
          aria-labelledby="akis-karti-baslik"
        >
          <div className="flex items-start gap-2">
            <Zap className="mt-0.5 h-4 w-4 shrink-0 text-green-400" aria-hidden />
            <h2 id="akis-karti-baslik" className="flex-1 text-base font-bold text-white">
              {akisBilgi.baslik}
            </h2>
            <button
              type="button"
              onClick={() => sahneRef.current?.akis(null)}
              title={m.akisDurdur}
              aria-label={m.akisDurdur}
              className="-mr-1 -mt-1 rounded-md p-1.5 text-gray-400 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {/* Adım 26: maddeler düğme — dokununca o adımın parçaları ve akış yolları sahnede öne çıkar */}
          <ol className="mt-3 space-y-1 text-sm text-gray-300">
            {akisBilgi.adimlar.map((a, i) => {
              const aktif = adim === i;
              const sonuk = adim !== null && !aktif;
              return (
                <li key={a}>
                  <button
                    type="button"
                    data-akis-adimi
                    aria-pressed={aktif}
                    onClick={() => {
                      setOynuyor(false);
                      setAdim(aktif ? null : i);
                    }}
                    className={`-mx-1.5 flex w-[calc(100%+0.75rem)] gap-2 rounded-lg border px-1.5 py-1 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300 ${
                      aktif ? 'border-green-500/60 bg-green-500/10 text-white' : 'border-transparent hover:bg-gray-800/60'
                    } ${sonuk ? 'text-gray-400' : ''}`}
                  >
                    <span
                      className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        aktif ? 'bg-green-500 text-black' : 'bg-gray-800 text-green-400'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span>{a}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={adimAdimDegistir}
              aria-pressed={oynuyor}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-700 px-2.5 py-1.5 text-xs font-semibold text-gray-200 hover:border-green-500 hover:text-green-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
            >
              {oynuyor ? <Pause className="h-3.5 w-3.5" aria-hidden /> : <Play className="h-3.5 w-3.5" aria-hidden />}
              {oynuyor ? m.adimDuraklat : m.adimAdimIzle}
            </button>
            {adim !== null && (
              <button
                type="button"
                onClick={() => {
                  setOynuyor(false);
                  setAdim(null);
                }}
                className="rounded-lg px-2 py-1.5 text-xs font-semibold text-gray-400 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
              >
                {m.adimTumu}
              </button>
            )}
          </div>
          {adim === null && !oynuyor && <p className="mt-1.5 text-xs text-gray-500">{m.adimIpucu}</p>}
          {(akis === 'ac' || akis === 'dc') && <SoketPimleri akim={akis} />}
          {akisEki?.[akis] && (
            <p className="mt-3 rounded-lg border border-green-500/30 bg-green-500/5 p-2.5 text-xs text-gray-200" data-akis-eki>
              {akisEki[akis]?.metin}
              {akisEki[akis]?.kaynak && <span className="mt-1 block text-gray-400">{akisEki[akis]?.kaynak}</span>}
            </p>
          )}
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400">
            {/* Adım 25: AC şarj dışındaki akışlarda soğutma sıvısı da dolaşır */}
            {(akis === 'ac' ? (['ac', 'dc'] as const) : (['ac', 'dc', 'sogutma'] as const)).map((k) => (
              <span key={k} className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: AKIM_RENGI[k] }} aria-hidden />
                {k === 'ac' ? m.akimAc : k === 'dc' ? m.akimDc : m.akimSogutma}
              </span>
            ))}
          </p>
          {akis === 'ac' && (
            <Link
              to={teklifYolu}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-green-400 hover:text-green-300 hover:underline"
            >
              {m.kartTeklif}
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          <p className="mt-3 text-xs text-gray-500">{akisBilgi.not}</p>
        </section>
      )}
    </div>

    {/* Adım 41: gövde rengi (dışarıdan bakarken / içeride; patlatılmış görünümde gövde gizli) */}
    {durum === 'hazir' && renkVar && mod !== 'parca' && (
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2" role="group" aria-label={m.renkBaslik}>
        <span className="text-sm font-semibold text-white">{m.renkBaslik}</span>
        <div className="flex flex-wrap gap-2">
          {BOYA_SIRASI.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRenk(r);
                sahneRef.current?.boyaRengi(BOYA_RENKLERI[r]);
              }}
              aria-pressed={renk === r}
              title={m.renkAdlari[r]}
              className={`inline-flex items-center gap-1.5 rounded-full border py-1 pl-1 pr-2.5 text-xs font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300 ${
                renk === r ? 'border-green-500 text-white' : 'border-gray-700 text-gray-400 hover:border-gray-500 hover:text-gray-200'
              }`}
            >
              <span
                className="h-5 w-5 rounded-full border border-white/25"
                style={{ background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.45), transparent 55%), ${boyaCss(r)}` }}
                aria-hidden
              />
              {m.renkAdlari[r]}
            </button>
          ))}
        </div>
      </div>
    )}

    {/* Patlatılmış görünüm: animasyonlar ve yerleşim varyantları */}
    {mod === 'parca' && (
      <section className="mt-4 rounded-2xl border border-gray-800 bg-gray-950/60 p-4 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-white">{m.akisBaslik}</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {AKISLAR.map(({ ad, ikon: Ikon }) => (
              <Secenek key={ad} secili={akis === ad} onClick={() => sahneRef.current?.akis(akis === ad ? null : ad)}>
                <Ikon className="h-4 w-4" aria-hidden />
                {m.akisAdlari[ad]}
              </Secenek>
            ))}
          </div>
        </div>
        {varyantSecimi ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h2 className="text-sm font-semibold text-white">{m.yerlesimBaslik}</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {CEKISLER.map((c) => (
                  <Secenek key={c} secili={varyant.cekis === c} onClick={() => varyantSec({ ...varyant, cekis: c })}>
                    {m.cekisAdlari[c]}
                  </Secenek>
                ))}
              </div>
              <p className="mt-2 text-xs text-gray-400">{CEKIS_BILGILERI[dil][varyant.cekis]}</p>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">{m.soketBaslik}</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {SOKETLER.map((k) => (
                  <Secenek key={k} secili={varyant.soket === k} onClick={() => varyantSec({ ...varyant, soket: k })}>
                    {m.soketAdlari[k]}
                  </Secenek>
                ))}
              </div>
            </div>
          </div>
        ) : (
          yerlesimAciklamasi && <p className="text-xs text-gray-400">{yerlesimAciklamasi}</p>
        )}
      </section>
    )}

    {/* Patlatılmış görünüm lejantı (renkler sahnedeki vurgu renkleriyle aynı); her satır bir seçim düğmesi */}
    {mod === 'parca' && (
      <section className="mt-4 rounded-2xl border border-gray-800 bg-gray-950/60 p-4" aria-label={m.lejantBaslik}>
        <h2 className="text-sm font-semibold text-white">{m.lejantBaslik}</h2>
        <p className="mt-1 text-xs text-gray-500">{m.lejantIpucu}</p>
        <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-1">
          {PARCA_SIRASI.map(([ad, renk]) => (
            <li key={ad}>
              <button
                type="button"
                onClick={() => sahneRef.current?.parcaSec(secili === ad ? null : ad)}
                aria-pressed={secili === ad}
                className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-green-300 ${
                  secili === ad ? 'bg-gray-800 text-white' : 'text-gray-300 hover:bg-gray-900 hover:text-white'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: renk }}
                  aria-hidden
                />
                {m.parcaAdlari[ad]}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-gray-500">{m.yerlesimNotu}</p>
      </section>
    )}
    </>
  );
}
