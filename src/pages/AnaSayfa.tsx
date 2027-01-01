import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import EvdeSure from '../components/anasayfa/EvdeSure';
import HaritaBolumu from '../components/anasayfa/HaritaBolumu';
import AracSeridi from '../components/anasayfa/AracSeridi';
import UrunSeridi from '../components/anasayfa/UrunSeridi';
import GunesVeKurulum from '../components/anasayfa/GunesVeKurulum';
import Haberler from '../components/anasayfa/Haberler';
import { useDil, useT } from '../i18n';
import { useSeo } from '../lib/seo';
import { useBelirme } from '../lib/useBelirme';

/**
 * Ana sayfa. Bölüm sırası site sahibinin onayıyla (22 Aralık 2026): araç seçimi, harita, araçlar, ürünler,
 * güneş enerjisi, kurulum teklifi; Türkçede haberler.
 */
export default function AnaSayfa() {
  const { hash } = useLocation();
  const t = useT();
  const dil = useDil();
  useSeo(t.seo.anaBaslik, t.seo.anaAciklama);
  // Adım 104: aşağıdaki bölümler kaydırınca yumuşakça belirir (dil değişince yeniden kurulur)
  useBelirme(dil);
  // Başka bir sayfadan /#bolum bağlantısıyla gelindiğinde ilgili bölüme kaydır
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [hash]);
  return (
    <div className="min-h-screen bg-black">
      <Header />
      <main>
        <EvdeSure />
        <HaritaBolumu />
        <AracSeridi />
        <UrunSeridi />
        <GunesVeKurulum />
        {/* Haberler Türkiye kaynaklı ve Türkçe; EN/AZ sürümünde gösterilmez */}
        {dil === 'tr' && <Haberler />}
      </main>
      <Footer />
    </div>
  );
}
