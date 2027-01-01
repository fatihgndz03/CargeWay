import { useEffect } from 'react';

/**
 * Odak planı adım 104 (1 Ocak 2027) — kaydırınca bölümlerin yumuşak belirmesi (Scrolltide'dan yalnızca fikir; ek kütüphane
 * yok). `data-belir` taşıyan öğeler, ilk açılışta ekranın altında kalıyorsa gizlenir ve görünür alana girince belirir.
 * Hazır HTML'de ve JavaScript yoksa içerik hep görünür: sınıfları yalnızca bu etki ekler. "Hareketi azalt" ayarında ya da
 * IntersectionObserver yoksa hiçbir şey yapılmaz.
 */
export function useBelirme(bagimlilik?: unknown) {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const ogeler = [...document.querySelectorAll<HTMLElement>('[data-belir]')].filter(
      (el) => !el.classList.contains('belir-gorundu') && el.getBoundingClientRect().top > window.innerHeight,
    );
    if (ogeler.length === 0) return;
    const gozcu = new IntersectionObserver(
      (kayitlar) => {
        for (const k of kayitlar) {
          if (!k.isIntersecting) continue;
          k.target.classList.add('belir-gorundu');
          gozcu.unobserve(k.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );
    for (const el of ogeler) {
      el.classList.add('belir-hazir');
      gozcu.observe(el);
    }
    return () => {
      gozcu.disconnect();
      // Sayfadan ayrılırken gizli kalan öğe bırakılmaz
      for (const el of ogeler) el.classList.remove('belir-hazir');
    };
  }, [bagimlilik]);
}
