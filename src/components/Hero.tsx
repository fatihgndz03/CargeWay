import { useState, type FormEvent } from 'react';
import { useNavigate } from '../lib/useDilNavigate';
import { Crosshair, PlugZap, Search, ShoppingBag, Zap } from 'lucide-react';
import { Link } from './DilLink';
import { useT } from '../i18n';

export default function Hero() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const t = useT();
  const h = t.hero;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/sarj-haritasi?q=${encodeURIComponent(q)}` : '/sarj-haritasi');
  };

  return (
    <section className="relative min-h-[85vh] bg-black flex items-center overflow-hidden pt-18">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-green-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-green-400/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-green-500/3 rounded-full blur-3xl" />

        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'linear-gradient(rgba(74,222,128,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(74,222,128,0.5) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-full mb-8">
            <Zap className="w-4 h-4 text-green-400" />
            <span className="text-green-400 text-sm font-medium">{h.rozet}</span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-tight mb-6">
            {h.baslik1}
            <br />
            <span className="text-green-500 relative">
              {h.vurgu}
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 400 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M2 8C80 3 160 1 200 2C240 3 320 5 398 9" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" opacity="0.5"/>
              </svg>
            </span>{' '}
            {h.baslik2}
          </h1>

          <p className="text-lg sm:text-xl text-gray-400 leading-relaxed mb-10 max-w-2xl">
            {h.aciklama}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 mb-10">
            <Link
              to="/urunler"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-green-500 hover:bg-green-400 text-black font-bold rounded-xl transition-colors shadow-xl shadow-green-500/25 text-lg"
            >
              <ShoppingBag className="w-5 h-5" /> {h.urunlerDugme}
            </Link>
            <Link
              to="/sarj-unitesi-kurulumu"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-green-500/50 text-green-400 hover:bg-green-500/10 font-bold rounded-xl transition-colors text-lg"
            >
              <PlugZap className="w-5 h-5" /> {h.kurulumDugme}
            </Link>
          </div>

          <p className="text-sm font-semibold text-gray-400 mb-3">{h.aramaUst}</p>
          <form onSubmit={onSubmit} role="search" className="max-w-2xl">
            <div className="flex flex-col sm:flex-row gap-3">
              <label className="relative flex-1">
                <span className="sr-only">{h.aramaEtiket}</span>
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={h.aramaYer}
                  className="w-full pl-12 pr-4 py-3 bg-gray-900 border border-gray-700 focus:border-green-500 focus:outline-none rounded-xl text-white placeholder-gray-500"
                />
              </label>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-xl transition-colors"
              >
                {h.aramaDugme}
              </button>
            </div>
            <button
              type="button"
              onClick={() => navigate('/sarj-haritasi?konum=1')}
              className="mt-4 inline-flex items-center gap-2 text-green-400 hover:text-green-300 font-semibold"
            >
              <Crosshair className="w-4 h-4" />
              {h.konum}
            </button>
          </form>
        </div>
      </div>

    </section>
  );
}
