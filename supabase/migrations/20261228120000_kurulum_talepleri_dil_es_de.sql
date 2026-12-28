-- İspanyolca ve Almanca (site sahibinin kararı, 28 Aralık 2026): teklif formu `dil` alanında 'es' ve 'de' de kabul edilir.
-- 20261122120000 ile eklenen CHECK (dil IN ('tr','en','az')) kısıtı genişletilir. Uygulanana kadar form ES / DE
-- gönderimlerini 'en' olarak kaydeder (src/pages/Installation.tsx → kısıt hatasında yeniden deneme).
ALTER TABLE kurulum_talepleri DROP CONSTRAINT IF EXISTS kurulum_talepleri_dil_check;
ALTER TABLE kurulum_talepleri
  ADD CONSTRAINT kurulum_talepleri_dil_check CHECK (dil IN ('tr', 'en', 'az', 'es', 'de'));
