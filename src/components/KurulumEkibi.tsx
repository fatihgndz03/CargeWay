import { ArrowUp, Gauge, PlugZap, Sun, Thermometer } from 'lucide-react';
import { useT } from '../i18n';
import GesGalerisi from './galeri/GesGalerisi';

/**
 * Kurulum sayfası: anlaşmalı mühendislik firmasının tanıtımı (kullanıcı kararı, 9 Aralık 2026).
 *
 * Kaynak: firmanın kendi kataloğu (veriler dışında, kullanıcının yüklediği PDF). Kullanıcı isteğiyle
 * firma adı ve müşteri / proje adları YAZILMAZ; fotoğraflarda logo / telefon görünen kısım kırpıldı.
 * Rakamlar yalnızca katalogda yazanlardır (14 GES referansı, 16 trafo tesisi). Yeni rakam eklemeyin.
 * Fotoğraflar: src/data/gesReferanslari.ts (14 Aralık 2026: katalogdaki tüm GES referansları; tıklayınca büyür).
 */
const SIMGELER = [PlugZap, Gauge, Thermometer, Sun];

export default function KurulumEkibi({ formaDon }: { formaDon?: () => void }) {
  const t = useT();
  const k = t.kurulumEkibi;
  return (
    <section aria-labelledby="kurulum-ekibi-baslik" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
      <span className="text-green-500 text-sm font-semibold tracking-widest uppercase">{k.ust}</span>
      <h2 id="kurulum-ekibi-baslik" className="text-3xl sm:text-4xl font-black text-white mt-2 leading-tight max-w-3xl">
        {k.baslik}
      </h2>
      <p className="mt-4 text-gray-400 text-lg max-w-3xl">{k.giris}</p>

      <div className="mt-8 grid sm:grid-cols-3 gap-3">
        {k.rakamlar.map((r) => (
          <div key={r.metin} className="rounded-2xl border border-gray-800 bg-gray-950 p-5">
            <p className="text-3xl font-black text-green-400">{r.deger}</p>
            <p className="mt-1 text-sm text-gray-400">{r.metin}</p>
          </div>
        ))}
      </div>

      <ul className="mt-8 grid sm:grid-cols-2 gap-x-8 gap-y-5">
        {k.hizmetler.map((h, i) => {
          const Icon = SIMGELER[i] ?? PlugZap;
          return (
            <li key={h.baslik} className="flex gap-4">
              <div className="w-11 h-11 shrink-0 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                <Icon className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="font-semibold text-white">{h.baslik}</p>
                <p className="text-sm text-gray-400">{h.metin}</p>
              </div>
            </li>
          );
        })}
      </ul>

      <h3 className="mt-12 text-xl font-bold text-white">{k.galeriBaslik}</h3>
      <div className="mt-4">
        <GesGalerisi />
      </div>
      <p className="mt-4 text-xs text-gray-500 max-w-3xl">{k.not}</p>

      {formaDon && (
        <button
          type="button"
          onClick={formaDon}
          className="mt-8 inline-flex items-center gap-2 px-5 py-3 bg-green-500 hover:bg-green-400 text-black font-bold rounded-xl"
        >
          <ArrowUp className="w-4 h-4" /> {k.teklifeDon}
        </button>
      )}
    </section>
  );
}
