import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Başlık yazı tipini (Archivo) önceden yükler (27 Aralık 2026, Lighthouse): yazı tipi geç gelince başlıklar genişleyip
 * sayfayı aşağı itiyordu (CLS). Dosya adı içerik özetli olduğu için derlemedeki adı HTML'e yazılır.
 */
function yaziTipiOnYukle(): Plugin {
  return {
    name: 'cargeway-yazi-tipi-on-yukle',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const dosyalar = Object.keys(ctx.bundle ?? {}).filter((d) => /\/archivo-latin-[\w-]+\.woff2$/.test(d));
        return dosyalar.map((d) => ({
          tag: 'link',
          attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${d}`, crossorigin: '' },
          injectTo: 'head' as const,
        }));
      },
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), yaziTipiOnYukle()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
