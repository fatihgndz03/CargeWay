/**
 * Derleme sırasında sayfaları hazır HTML'e çevirir (scripts/on-uretim.mjs kullanır; tarayıcı paketine girmez).
 * Tembel yüklenen sayfalar beklenir (`onAllReady`), böylece HTML sayfanın tam içeriğini taşır.
 */
import { StrictMode } from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { Writable } from 'node:stream';
import App from './App';
import { sunucuSeo, sunucuSeoSifirla } from './lib/seo';
import { adrestenDil, DILLER, yol } from './i18n';

/** `hatayiGec`: tarayıcı isteyen bölümü olan sayfada (harita) hata üretimi durdurmaz; yalnızca başlık bilgisi kullanılır. */
export function render(adres: string, hatayiGec = false): Promise<{ html: string; seo: typeof sunucuSeo; dil: string; alternatifler: { hreflang: string; path: string }[] }> {
  sunucuSeoSifirla();
  return new Promise((coz, reddet) => {
    let html = '';
    const cikti = new Writable({
      write(parca, _kodlama, bitti) {
        html += parca.toString();
        bitti();
      },
      final(bitti) {
        const { dil, yol: ic } = adrestenDil(adres);
        coz({
          html,
          seo: { ...sunucuSeo },
          dil,
          alternatifler: [
            ...DILLER.map((d) => ({ hreflang: d.hreflang as string, path: yol(ic, d.kod) })),
            { hreflang: 'x-default', path: yol(ic, 'tr') },
          ],
        });
        bitti();
      },
    });
    const { pipe } = renderToPipeableStream(
      <StrictMode>
        <StaticRouter location={adres}>
          <App />
        </StaticRouter>
      </StrictMode>,
      { onAllReady: () => pipe(cikti), onError: (e) => { if (!hatayiGec) reddet(e); }, onShellError: reddet },
    );
  });
}
