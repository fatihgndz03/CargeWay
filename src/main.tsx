import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { SHOW_COMING_SOON } from './lib/config';
import './index.css';

const kok = document.getElementById('root')!;
const uygulama = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

/**
 * Hazır HTML (scripts/on-uretim.mjs) yalnızca bu adres için üretildiyse kullanılır. Adreste süzgeç varsa (?marka=…),
 * başka bir sayfanın HTML'i geldiyse ya da bakım ekranı gösterilecekse sayfa baştan çizilir.
 */
const adres = window.location.pathname.replace(/\/+$/, '') || '/';
if (!SHOW_COMING_SOON && kok.dataset.yol === adres && !window.location.search) {
  hydrateRoot(kok, uygulama);
} else {
  kok.textContent = '';
  createRoot(kok).render(uygulama);
}
