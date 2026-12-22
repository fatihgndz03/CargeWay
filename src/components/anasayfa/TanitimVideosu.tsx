import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useT } from '../../i18n';

/**
 * Yazısız tanıtım animasyonu (Blender, CargeWay için üretildi; marka / logo içermez, kapanışta yalnızca CargeWay logosu).
 * Görünür alana girince sessiz ve döngüde oynar; "hareketi azalt" tercihinde kendiliğinden başlamaz.
 */
export default function TanitimVideosu() {
  const h = useT().ana;
  const video = useRef<HTMLVideoElement>(null);
  const [oynuyor, setOynuyor] = useState(false);
  const [elleDurdu, setElleDurdu] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const g = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !elleDurdu) v.play().catch(() => undefined);
        else if (!e.isIntersecting) v.pause();
      },
      { threshold: 0.35 },
    );
    g.observe(v);
    return () => g.disconnect();
  }, [elleDurdu]);

  const degistir = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      setElleDurdu(false);
      v.play().catch(() => undefined);
    } else {
      setElleDurdu(true);
      v.pause();
    }
  };

  return (
    <section id="nasil-calisiyoruz" className="scroll-mt-16 border-t border-gray-800 bg-black py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12 lg:px-8">
        <div>
          <h2 className="text-balance text-3xl font-black text-white sm:text-5xl">{h.videoBaslik}</h2>
          <p className="mt-4 max-w-xl text-lg text-gray-300">{h.videoMetin}</p>
        </div>
        <div className="relative overflow-hidden rounded-2xl border border-gray-800 bg-gray-950 shadow-[0_0_60px_-20px_rgba(34,197,94,0.35)]">
          <video
            ref={video}
            className="block aspect-video w-full"
            poster="/video/tanitim-kapak.jpg"
            muted
            loop
            playsInline
            preload="none"
            aria-label={h.videoAciklama}
            onPlay={() => setOynuyor(true)}
            onPause={() => setOynuyor(false)}
          >
            <source src="/video/tanitim.mp4" type="video/mp4" />
          </video>
          <button
            type="button"
            onClick={degistir}
            aria-label={oynuyor ? h.videoDurdur : h.videoOynat}
            className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur hover:border-green-400 hover:text-green-400"
          >
            {oynuyor ? <Pause className="h-4 w-4" fill="currentColor" /> : <Play className="h-4 w-4" fill="currentColor" />}
          </button>
        </div>
      </div>
    </section>
  );
}
