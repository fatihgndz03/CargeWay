import { useEffect, useRef, useState } from 'react';

/**
 * Formlar için basit bot tuzağı (27 Aralık 2026). İki işaret:
 * - Gizli "web sitesi" alanı: insan görmez / doldurmaz; otomatik doldurucu botlar doldurur.
 * - Çok hızlı gönderim: form açıldıktan sonra `enAzMs` geçmeden gönderilirse.
 * Şüpheli gönderim veritabanına yazılmaz; bot başarı gördüğü için yeniden denemez.
 * Asıl sınır veritabanında: supabase/migrations/20261227120000_form_gonderim_siniri.sql.
 */
export function useSpamKorumasi(enAzMs = 3000) {
  const acilis = useRef(0);
  const [tuzak, setTuzak] = useState('');
  useEffect(() => {
    acilis.current = Date.now();
  }, []);
  const supheli = () => tuzak.trim() !== '' || acilis.current === 0 || Date.now() - acilis.current < enAzMs;
  return { tuzak, setTuzak, supheli };
}

/** Veritabanındaki gönderim sınırı aşıldığında dönen hata mı? */
export function sinirAsildi(hata: { message?: string } | null | undefined) {
  return !!hata?.message?.includes('cok_fazla_istek');
}
