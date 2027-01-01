import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react';
import { useLocation } from 'react-router-dom';
import { Link } from './DilLink';
import { BookOpen, Car, Map as HaritaSimgesi, Menu, Newspaper, PlugZap, Search, Sun, Wrench, X, Zap } from 'lucide-react';
import { adrestenDil, useDil, useT } from '../i18n';
import DilSecici from './DilSecici';
import TemaDugmesi from './TemaDugmesi';
import { useKarsilastirma } from '../lib/karsilastirma';

// Site içi arama (28 Aralık 2026): dizin ve pencere yalnızca açılınca yüklenir.
const AramaPenceresi = lazy(() => import('./arama/AramaPenceresi'));
// Karşılaştırma çubuğu: yalnızca seçim varken yüklenir (araç / ürün verisi ilk yüklemeye girmesin).
const KarsilastirmaCubugu = lazy(() => import('./karsilastirma/KarsilastirmaCubugu'));

type Simge = ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
interface MenuOgesi {
  label: string;
  /** Dar alanlarda (1024–1279 px üst çubuk, telefon alt çubuğu) kısa ad. */
  kisa: string;
  href: string;
  simge: Simge;
}

/** Geçerli sayfa bu menü öğesine mi ait (ör. /araclar/nio-es6 → Araçlar). */
function aktifMi(ic: string, href: string) {
  if (href.includes('#')) return false;
  return ic === href || ic.startsWith(`${href}/`);
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const t = useT();
  const dil = useDil();
  const { pathname } = useLocation();
  const { yol: ic } = adrestenDil(pathname);
  // Kullanıcı kararı (10 Aralık 2026): ağırlık araç modelleri, şarj üniteleri ve güneş enerjisi (GES) →
  // menüde bu sırayla önde; diğer öğeler kalır. Haberler ve rehberler Türkiye'ye özel, yalnızca Türkçe.
  // 28 Aralık 2026: öğeler simgeli; 1024 px'ten itibaren üst çubukta, telefonda ekranın altındaki sabit çubukta.
  const anaOgeler: MenuOgesi[] = [
    { label: t.ust.araclar, kisa: t.ust.araclar, href: '/araclar', simge: Car },
    { label: t.ust.urunler, kisa: t.ust.urunler, href: '/urunler', simge: PlugZap },
    { label: t.ust.gunes, kisa: t.ust.gunesKisa, href: '/gunes-enerjisi', simge: Sun },
    { label: t.ust.kurulum, kisa: t.ust.kurulum, href: '/sarj-unitesi-kurulumu', simge: Wrench },
    { label: t.ust.harita, kisa: t.ust.haritaKisa, href: '/sarj-haritasi', simge: HaritaSimgesi },
  ];
  const ekOgeler: MenuOgesi[] =
    dil === 'tr'
      ? [
          { label: t.ust.haberler, kisa: t.ust.haberler, href: '/#haberler', simge: Newspaper },
          { label: t.ust.rehber, kisa: t.ust.rehber, href: '/rehber', simge: BookOpen },
        ]
      : [];
  const hashHref = (h: string) => (dil === 'tr' ? h : `/${dil}${h.slice(1)}`);
  const [aramaAcik, setAramaAcik] = useState(false);
  const secimVar = useKarsilastirma('arac').liste.length + useKarsilastirma('urun').liste.length > 0;
  // Ctrl / ⌘ + K ya da (bir alana yazılmıyorken) "/" aramayı açar
  useEffect(() => {
    const tus = (e: KeyboardEvent) => {
      const hedef = e.target as HTMLElement | null;
      const yaziyor = !!hedef && (hedef.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(hedef.tagName));
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !yaziyor)) {
        e.preventDefault();
        setAramaAcik(true);
      }
    };
    document.addEventListener('keydown', tus);
    return () => document.removeEventListener('keydown', tus);
  }, []);
  useEffect(() => setAramaAcik(false), [pathname]);

  // Odak planı adım 103 (30 Aralık 2026) — tablet düzeni denemesi: 640–1023 px'te alt çubuk yerine sol kenarda simgeli
  // menü şeridi (Material 3 "navigation rail"). Varsayılan değişmez; site sahibi karar verene kadar yalnızca
  // ?duzen=ray ile açılır (bu tarayıcıda hatırlanır), ?duzen=alt ile kapanır.
  const [ray, setRay] = useState(false);
  useEffect(() => {
    const istenen = new URLSearchParams(window.location.search).get('duzen');
    let secim: string | null = istenen;
    try {
      if (istenen === 'ray') localStorage.setItem('cw-duzen', 'ray');
      else if (istenen === 'alt') localStorage.removeItem('cw-duzen');
      secim = localStorage.getItem('cw-duzen');
    } catch {
      // depolama kapalıysa yalnızca bu adres için geçerli
    }
    const acik = secim === 'ray';
    setRay(acik);
    document.documentElement.classList.toggle('ray-duzen', acik);
  }, [pathname]);

  const ustBaglanti = (item: MenuOgesi, ekSinif = '') => {
    const aktif = aktifMi(ic, item.href);
    const sinif = `flex items-center gap-1.5 px-2.5 py-2 text-sm whitespace-nowrap rounded-lg transition-all duration-200 font-medium ${
      aktif ? 'text-green-400 bg-green-500/10' : 'text-gray-400 hover:text-green-400 hover:bg-green-500/10'
    } ${ekSinif}`;
    const icerik = (
      <>
        <item.simge className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="xl:hidden">{item.kisa}</span>
        <span className="hidden xl:inline">{item.label}</span>
      </>
    );
    return item.href.includes('#') ? (
      <a key={item.href} href={hashHref(item.href)} className={sinif}>
        {icerik}
      </a>
    ) : (
      <Link key={item.href} to={item.href} aria-current={aktif ? 'page' : undefined} className={sinif}>
        {icerik}
      </Link>
    );
  };

  // ☰ menüsü: ana bölümler her genişlikte görünür (üst ya da alt çubuk); ☰ yalnızca 1280 px altında üst çubuğa
  // sığmayan ek öğeler için (TR: Haberler, Rehber). Ek öğe yoksa (EN / AZ / ES / DE) ☰ gösterilmez.
  const menuGerekli = ekOgeler.length > 0;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-md border-b border-green-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 sm:gap-3 h-18 py-4">
            <Link to="/" className="flex items-center gap-2 group shrink-0">
              <div className="w-9 h-9 bg-green-500 rounded-lg flex items-center justify-center group-hover:bg-green-400 transition-colors">
                <Zap className="w-5 h-5 text-black" fill="currentColor" />
              </div>
              <span className="text-white text-lg sm:text-xl font-bold tracking-tight max-[389px]:sr-only">
                Carge<span className="text-green-500">Way</span>
              </span>
            </Link>

            <nav aria-label={t.ust.anaBolumler} className="hidden lg:flex items-center gap-0.5">
              {anaOgeler.map((item) => ustBaglanti(item))}
              {ekOgeler.map((item) => ustBaglanti(item, 'hidden xl:flex'))}
            </nav>

            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => setAramaAcik(true)}
                aria-label={t.arama.baslik}
                title={`${t.arama.baslik} (Ctrl + K)`}
                className="flex h-8 items-center gap-2 rounded-lg border border-gray-800 px-2 text-gray-300 transition-colors hover:border-gray-700 hover:text-white"
              >
                <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                                              </button>
              <TemaDugmesi />
              <DilSecici />
              <Link
                to="/sarj-haritasi"
                className="hidden xl:block px-5 py-2 whitespace-nowrap bg-green-500 hover:bg-green-400 text-black text-sm font-semibold rounded-lg transition-all duration-200 shadow-lg shadow-green-500/20 hover:shadow-green-400/30"
              >
                {t.ortak.haritayiAc}
              </Link>
              {menuGerekli && (
                <button
                  aria-label={menuOpen ? t.ust.menuKapat : t.ust.menuAc}
                  aria-expanded={menuOpen}
                  className="xl:hidden p-1 text-gray-400 hover:text-white transition-colors"
                  onClick={() => setMenuOpen(!menuOpen)}
                >
                  {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              )}
            </div>
          </div>
        </div>

        {menuOpen && menuGerekli && (
          <div className="xl:hidden bg-black border-t border-green-500/20 px-4 py-4 space-y-1">
            {ekOgeler.map((item) => {
              const sinif =
                'flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-green-400 hover:bg-green-500/10 rounded-lg transition-all font-medium';
              const icerik = (
                <>
                  <item.simge className="h-5 w-5 text-green-500/80" aria-hidden="true" />
                  {item.label}
                </>
              );
              return item.href.includes('#') ? (
                <a key={item.href} href={hashHref(item.href)} onClick={() => setMenuOpen(false)} className={sinif}>
                  {icerik}
                </a>
              ) : (
                <Link key={item.href} to={item.href} onClick={() => setMenuOpen(false)} className={sinif}>
                  {icerik}
                </Link>
              );
            })}
          </div>
        )}
      </header>

      {secimVar && (
        <Suspense fallback={null}>
          <KarsilastirmaCubugu />
        </Suspense>
      )}
      {aramaAcik && (
        <Suspense fallback={null}>
          <AramaPenceresi onKapat={() => setAramaAcik(false)} />
        </Suspense>
      )}

      {/* Telefon / tablet: ana bölümler ekranın altında, simgeli sabit çubuk (28 Aralık 2026) */}
      <nav
        aria-label={t.ust.anaBolumler}
        className={`lg:hidden ${ray ? 'sm:hidden' : ''} fixed bottom-0 inset-x-0 z-50 border-t border-green-500/20 bg-black/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]`}
      >
        <ul className="grid grid-cols-5">
          {anaOgeler.map((item) => {
            const aktif = aktifMi(ic, item.href);
            return (
              <li key={item.href}>
                <Link
                  to={item.href}
                  aria-current={aktif ? 'page' : undefined}
                  className={`flex h-16 flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium leading-tight transition-colors ${
                    aktif ? 'text-green-400' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <span
                    className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${aktif ? 'bg-green-500/15' : ''}`}
                  >
                    <item.simge className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="max-w-full truncate">{item.kisa}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Tablet (640–1023 px) deneme düzeni: sol kenarda simgeli menü şeridi (adım 103) */}
      {ray && (
        <nav
          aria-label={t.ust.anaBolumler}
          className="hidden sm:flex lg:hidden fixed left-0 top-18 bottom-0 z-40 w-20 flex-col items-stretch gap-1 border-r border-green-500/20 bg-black/95 backdrop-blur-md pt-4"
        >
          {anaOgeler.map((item) => {
            const aktif = aktifMi(ic, item.href);
            return (
              <Link
                key={item.href}
                to={item.href}
                aria-current={aktif ? 'page' : undefined}
                className={`flex flex-col items-center gap-1 px-1 py-2 text-[11px] font-medium leading-tight transition-colors ${
                  aktif ? 'text-green-400' : 'text-gray-400 hover:text-white'
                }`}
              >
                <span
                  className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors ${aktif ? 'bg-green-500/15' : ''}`}
                >
                  <item.simge className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="max-w-full truncate">{item.kisa}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </>
  );
}
