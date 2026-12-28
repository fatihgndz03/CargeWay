import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './components/Header';
import { SHOW_COMING_SOON } from './lib/config';
import { DILLER, adrestenDil, useT, useYol, yol, type Dil } from './i18n';
import DilSaglayici from './i18n/DilSaglayici';
import { applyCanonical, applyAlternates, useSeo } from './lib/seo';

// Harita (Leaflet) ve alt sayfalar ayrı dosyalara bölünür.
const ComingSoon = lazy(() => import('./components/ComingSoon'));
const MapPage = lazy(() => import('./pages/Map'));
const StationDetailPage = lazy(() => import('./pages/StationDetail'));
const GuidesIndexPage = lazy(() => import('./pages/Guides').then((m) => ({ default: m.GuidesIndexPage })));
const GuidePage = lazy(() => import('./pages/Guides').then((m) => ({ default: m.GuidePage })));
const ProductsPage = lazy(() => import('./pages/Products'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetail'));
const InstallationPage = lazy(() => import('./pages/Installation'));
const PartnerPage = lazy(() => import('./pages/Partner'));
const VehiclesPage = lazy(() => import('./pages/Vehicles'));
const AracDetaySayfasi = lazy(() => import('./pages/AracDetaySayfasi'));
const AracSarjTablosu = lazy(() => import('./pages/AracSarjTablosu'));
const GunesEnerjisiSayfasi = lazy(() => import('./pages/GunesEnerjisi'));
// Araç verisi ana paketi büyütmesin diye ana sayfa da ayrı dosya (hazır HTML olduğu için içerik beklemez)
const AnaSayfa = lazy(() => import('./pages/AnaSayfa'));
const MarkaSayfasi = lazy(() => import('./pages/MarkaSayfasi'));
const NotFoundPage = lazy(() => import('./pages/NotFound'));
const KvkkPage = lazy(() => import('./pages/Legal').then((m) => ({ default: m.KvkkPage })));
const PrivacyPage = lazy(() => import('./pages/Legal').then((m) => ({ default: m.PrivacyPage })));
const ContactPage = lazy(() => import('./pages/Legal').then((m) => ({ default: m.ContactPage })));
const AracKarsilastir = lazy(() => import('./pages/AracKarsilastir'));
const UrunKarsilastir = lazy(() => import('./pages/UrunKarsilastir'));
const CookiesPage = lazy(() => import('./pages/Legal').then((m) => ({ default: m.CookiesPage })));
const TermsPage = lazy(() => import('./pages/Legal').then((m) => ({ default: m.TermsPage })));

/** Adres değişince canonical etiketini günceller ve (bölüm bağlantısı değilse) sayfanın başına döner. */
function RouteEffects() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const { dil, yol: ic } = adrestenDil(pathname);
    document.documentElement.lang = dil;
    applyCanonical(pathname);
    applyAlternates(DILLER.map((d) => ({ hreflang: d.hreflang, path: yol(ic, d.kod) })), yol(ic, 'tr'));
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function PageLoading() {
  const t = useT();
  return (
    <div className="bg-black min-h-screen flex items-center justify-center" role="status" aria-live="polite">
      <div className="h-10 w-10 rounded-full border-2 border-gray-800 border-t-green-500 animate-spin" />
      <span className="sr-only">{t.ortak.yukleniyor}</span>
    </div>
  );
}

function MapRoute() {
  useSeo(
    'Şarj Haritası — Türkiye EV şarj istasyonları | CargeWay',
    "Türkiye'deki elektrikli araç şarj istasyonlarını haritada bulun; AC/DC, güç, soket tipi ve operatöre göre filtreleyin."
  );
  return (
    <>
      <Header />
      <MapPage />
    </>
  );
}

/** Bir dilin tüm sayfaları. Türkçe önek olmadan, İngilizce /en, Azerbaycanca /az, İspanyolca /es, Almanca /de altında sunulur. */
function DilSayfalari({ dil }: { dil: Dil }) {
  return (
    <DilSaglayici dil={dil}>
      <Suspense fallback={<PageLoading />}>
        <RouteEffects />
        {SHOW_COMING_SOON ? (
          // Bakım modunda da yasal sayfalara ve iletişim/künyeye erişilebilmeli.
          <Routes>
            <Route path="kvkk" element={<KvkkPage />} />
            <Route path="gizlilik" element={<PrivacyPage />} />
            <Route path="cerezler" element={<CookiesPage />} />
            <Route path="kullanim-kosullari" element={<TermsPage />} />
            <Route path="iletisim" element={<ContactPage />} />
            <Route path="*" element={<ComingSoon />} />
          </Routes>
        ) : (
          <Routes>
            <Route index element={<AnaSayfa />} />
            <Route path="sarj-haritasi" element={<MapRoute />} />
            <Route path="istasyon/:slug" element={<StationDetailPage />} />
            <Route path="araclar" element={<VehiclesPage />} />
            <Route path="araclar/sarj-tablosu" element={<AracSarjTablosu />} />
            <Route path="araclar/karsilastir" element={<AracKarsilastir />} />
            <Route path="araclar/marka/:marka" element={<MarkaSayfasi />} />
            <Route path="araclar/:slug" element={<AracDetaySayfasi />} />
            <Route path="gunes-enerjisi" element={<GunesEnerjisiSayfasi />} />
            <Route path="sarj-unitesi-kurulumu" element={<InstallationPage />} />
            <Route path="is-ortagi-ol" element={<PartnerPage />} />
            <Route path="rehber" element={<GuidesIndexPage />} />
            <Route path="rehber/:slug" element={<GuidePage />} />
            <Route path="urunler" element={<ProductsPage />} />
            <Route path="urunler/karsilastir" element={<UrunKarsilastir />} />
            <Route path="urunler/:slug" element={<ProductDetailPage />} />
            <Route path="kvkk" element={<KvkkPage />} />
            <Route path="gizlilik" element={<PrivacyPage />} />
            <Route path="cerezler" element={<CookiesPage />} />
            <Route path="kullanim-kosullari" element={<TermsPage />} />
            <Route path="iletisim" element={<ContactPage />} />
            {/* Eski yazım hatalı adres */}
            <Route path="sarcj-haritasi" element={<EskiHaritaYonlendir />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        )}
      </Suspense>
    </DilSaglayici>
  );
}

function EskiHaritaYonlendir() {
  const lp = useYol();
  return <Navigate to={lp('/sarj-haritasi')} replace />;
}

function App() {
  return (
    <Routes>
      <Route path="/en/*" element={<DilSayfalari dil="en" />} />
      <Route path="/az/*" element={<DilSayfalari dil="az" />} />
      <Route path="/es/*" element={<DilSayfalari dil="es" />} />
      <Route path="/de/*" element={<DilSayfalari dil="de" />} />
      <Route path="/*" element={<DilSayfalari dil="tr" />} />
    </Routes>
  );
}

export default App;
