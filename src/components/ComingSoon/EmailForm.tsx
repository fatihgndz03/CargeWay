import { useState } from 'react';
import { Link } from '../DilLink';
import { Send, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { useSpamKorumasi, sinirAsildi } from '../../lib/spamKorumasi';
import TuzakAlani from '../TuzakAlani';
import { supabase } from '../../lib/supabase';
import { useDil, useT } from '../../i18n';

type Status = 'idle' | 'loading' | 'success' | 'error' | 'duplicate' | 'limit';

export default function EmailForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [onay, setOnay] = useState(false);
  const t = useT();
  const dil = useDil();
  const y = t.yakinda;
  const spam = useSpamKorumasi(2000);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !onay) return;

    if (!supabase) {
      setStatus('error');
      setTimeout(() => setStatus('idle'), 4000);
      return;
    }

    setStatus('loading');

    // Bot tuzağı: şüpheli gönderim kaydedilmez, başarı gösterilir (lib/spamKorumasi)
    if (spam.supheli()) {
      setStatus('success');
      setEmail('');
      setOnay(false);
      return;
    }

    const { error } = await supabase
      .from('email_subscribers')
      .insert({ email: email.trim().toLowerCase(), source: `coming_soon_${dil}` });

    if (!error) {
      setStatus('success');
      setEmail('');
      setOnay(false);
    } else if (error.code === '23505') {
      setStatus('duplicate');
    } else if (sinirAsildi(error)) {
      setStatus('limit');
    } else {
      setStatus('error');
    }

    if (error?.code !== '23505') {
      setTimeout(() => setStatus('idle'), 4000);
    }
  };

  return (
    <div className="w-full max-w-md">
      <p className="text-center text-zinc-400 text-sm mb-4 tracking-wide">
        {y.epostaBaslik}
      </p>

      {status === 'success' ? (
        <div className="flex items-center gap-3 justify-center bg-green-500/10 border border-green-500/30 rounded-xl px-6 py-4 text-green-400">
          <CheckCircle className="w-5 h-5 shrink-0" />
          <span className="text-sm font-medium">{y.basari}</span>
        </div>
      ) : status === 'duplicate' ? (
        <div className="flex items-center gap-3 justify-center bg-zinc-800/60 border border-zinc-700 rounded-xl px-6 py-4 text-zinc-400">
          <CheckCircle className="w-5 h-5 shrink-0 text-green-500" />
          <span className="text-sm font-medium">{y.kayitli}</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <TuzakAlani deger={spam.tuzak} degistir={spam.setTuzak} />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ornek@email.com"
            required
            disabled={status === 'loading'}
            className="w-full bg-zinc-900/80 border border-zinc-700 text-white placeholder-zinc-600 rounded-xl px-5 py-4 pr-14 text-sm focus:outline-none focus:border-green-500/70 focus:ring-1 focus:ring-green-500/30 transition-all duration-200 disabled:opacity-60"
          />
          <button
            type="submit"
            aria-label={y.gonder}
            disabled={status === 'loading' || !email.trim() || !onay}
            className="absolute right-2 flex items-center justify-center w-10 h-10 rounded-lg bg-green-500 hover:bg-green-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 shadow-md shadow-green-500/20 active:scale-95"
          >
            {status === 'loading' ? (
              <Loader2 className="w-4 h-4 text-black animate-spin" />
            ) : (
              <Send className="w-4 h-4 text-black" />
            )}
          </button>
        </form>
      )}

      {status !== 'success' && status !== 'duplicate' && (
        <label className="mt-3 flex items-start gap-2.5 text-left text-xs leading-relaxed text-zinc-500 cursor-pointer">
          <input
            type="checkbox"
            checked={onay}
            onChange={(e) => setOnay(e.target.checked)}
            required
            className="mt-0.5 h-4 w-4 shrink-0 accent-green-500"
          />
          <span>
            {y.onayOnce}{' '}
            <Link to="/kvkk" className="text-zinc-400 underline hover:text-green-400">
              {y.onayLink}
            </Link>
            {y.onaySonra}
          </span>
        </label>
      )}

      {(status === 'error' || status === 'limit') && (
        <div className="flex items-center gap-2 mt-3 text-red-400 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{status === 'limit' ? y.cokFazla : y.hata}</span>
        </div>
      )}
    </div>
  );
}
