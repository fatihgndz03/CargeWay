import { useState } from 'react';
import { Play } from 'lucide-react';

/** YouTube video kimliği: 11 karakter, harf/rakam/-/_ (başka bir şey iframe adresine girmesin). */
const KIMLIK = /^[A-Za-z0-9_-]{11}$/;

/**
 * Tıklayınca yüklenen YouTube videosu. Oynat'a basılana kadar YouTube'a hiçbir istek gitmez
 * (önizleme görseli de YouTube'dan çekilmez); basınca youtube-nocookie.com (gizlilik geliştirilmiş mod) yüklenir.
 */
export default function YoutubeVideo({
  id,
  baslik,
  oynatMetni,
}: {
  id: string;
  baslik: string;
  oynatMetni: string;
}) {
  const [acik, setAcik] = useState(false);
  if (!KIMLIK.test(id)) return null;

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl border border-gray-800 bg-gray-950">
      {acik ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={baslik}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setAcik(true)}
          className="group absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-green-300"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500 text-black transition-transform group-hover:scale-105">
            <Play className="h-7 w-7 translate-x-0.5" aria-hidden />
          </span>
          <span className="text-sm font-semibold text-white">{oynatMetni}</span>
          <span className="max-w-md text-xs text-gray-400">{baslik}</span>
        </button>
      )}
    </div>
  );
}
