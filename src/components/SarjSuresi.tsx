import { useId, useState } from 'react';
import { ArrowRight, Clock } from 'lucide-react';
import { Link } from './DilLink';
import { bicim, useDil, type Dil } from '../i18n';

/**
 * F adım 22: araç sayfasında AC şarj süresi hesabı.
 * Yalnızca üretici kaynaklı iki değerden (batarya kWh, en yüksek AC kW) basit bir hesap yapar:
 *   süre ≈ batarya × (hedef − başlangıç) ÷ AC gücü
 * Ölçüm değildir; kayıplar, sıcaklık ve aracın şarj yönetimi hesaba katılmaz (metinde açıkça yazar).
 * Daha düşük wallbox güçleri bilerek sunulmaz: aracın tek fazda / düşük akımda alabildiği güç kaynaklarda yok,
 * "en küçüğü alınır" hesabı faz uyumsuzluğunda yanlış sonuç verir.
 * Metinler ana paket büyümesin diye burada (bileşen yalnızca tembel yüklenen araç sayfasında).
 */
const YEREL: Record<Dil, string> = { tr: 'tr-TR', en: 'en-GB', az: 'az-Latn-AZ' };

const METIN: Record<
  Dil,
  Record<
    | 'baslik'
    | 'aciklama'
    | 'baslangic'
    | 'hedef'
    | 'guc'
    | 'sonuc'
    | 'saat'
    | 'dakika'
    | 'formul'
    | 'notKayip'
    | 'notBrutNet'
    | 'notNet'
    | 'notBrut'
    | 'notAltyapi'
    | 'teklif',
    string
  >
> = {
  tr: {
    baslik: 'Evde AC şarj süresi (yaklaşık hesap)',
    aciklama:
      "Üretici kaynağındaki batarya kapasitesi ve en yüksek AC şarj gücüyle yapılan basit bir hesap; ölçüm değildir. Wallbox'ın ve evinizin elektrik altyapısının bu gücü sağladığı varsayılır.",
    baslangic: 'Başlangıç',
    hedef: 'Hedef',
    guc: 'AC şarj gücü (donanıma göre)',
    sonuc: '%{bas} → %{hed} yaklaşık',
    saat: '{s} sa',
    dakika: '{d} dk',
    formul: '{kwh} kWh × %{oran} = {enerji} kWh ÷ {kw} kW ≈ {sure}',
    notKayip:
      'Şarj kayıpları, batarya sıcaklığı ve aracın şarj yönetimi hesaba katılmadı; gerçek süre genellikle biraz daha uzundur.',
    notBrutNet:
      'Kaynakta kapasitenin brüt mü net (kullanılabilir) mü olduğu yazmıyor; kullanılabilir kapasite daha düşükse süre biraz kısalır.',
    notNet: 'Kaynaktaki kapasite net (kullanılabilir) değerdir.',
    notBrut: 'Kaynaktaki kapasite brüt değerdir; kullanılabilir kapasite daha düşük olduğu için süre biraz kısalır.',
    notAltyapi:
      'Bağlantınız bu gücü sağlamıyorsa (ör. tek fazlı hat ya da düşük sigorta) süre uzar. Aracın tek fazda alabildiği güç kaynakta yazmadığı için daha düşük güçler için süre hesaplamıyoruz.',
    teklif: 'Bu güç için kurulum teklifi al',
  },
  en: {
    baslik: 'Home AC charging time (rough estimate)',
    aciklama:
      "A simple calculation from the battery capacity and maximum AC charging power in the manufacturer's source; not a measurement. It assumes the wallbox and your home's electrical supply can deliver this power.",
    baslangic: 'Start',
    hedef: 'Target',
    guc: 'AC charging power (depends on trim)',
    sonuc: '{bas}% → {hed}% approximately',
    saat: '{s} h',
    dakika: '{d} min',
    formul: '{kwh} kWh × {oran}% = {enerji} kWh ÷ {kw} kW ≈ {sure}',
    notKayip:
      "Charging losses, battery temperature and the car's charge management are not included; real charging usually takes somewhat longer.",
    notBrutNet:
      'The source does not say whether the capacity is gross or net (usable); if the usable capacity is lower, the time is slightly shorter.',
    notNet: 'The capacity in the source is the net (usable) value.',
    notBrut: 'The capacity in the source is the gross value; the usable capacity is lower, so the time is slightly shorter.',
    notAltyapi:
      "If your connection can't deliver this power (e.g. a single-phase supply or a smaller fuse), charging takes longer. The power the car accepts on a single phase is not in the source, so we don't calculate times for lower powers.",
    teklif: 'Get an installation quote for this power',
  },
  az: {
    baslik: 'Evdə AC şarj müddəti (təxmini hesab)',
    aciklama:
      'İstehsalçının mənbəyindəki batareya tutumu və ən yüksək AC şarj gücü ilə edilən sadə hesabdır; ölçmə deyil. Wallbox-un və evinizin elektrik təchizatının bu gücü verdiyi qəbul edilir.',
    baslangic: 'Başlanğıc',
    hedef: 'Hədəf',
    guc: 'AC şarj gücü (komplektasiyaya görə)',
    sonuc: '%{bas} → %{hed} təxminən',
    saat: '{s} saat',
    dakika: '{d} dəq',
    formul: '{kwh} kWh × %{oran} = {enerji} kWh ÷ {kw} kW ≈ {sure}',
    notKayip:
      'Şarj itkiləri, batareyanın temperaturu və avtomobilin şarj idarəetməsi nəzərə alınmayıb; real müddət adətən bir az daha uzun olur.',
    notBrutNet:
      'Mənbədə tutumun brüt, yoxsa net (istifadə edilə bilən) olduğu yazılmayıb; istifadə edilə bilən tutum daha azdırsa, müddət bir az qısalır.',
    notNet: 'Mənbədəki tutum net (istifadə edilə bilən) dəyərdir.',
    notBrut: 'Mənbədəki tutum brüt dəyərdir; istifadə edilə bilən tutum daha az olduğu üçün müddət bir az qısalır.',
    notAltyapi:
      'Bağlantınız bu gücü vermirsə (məs. bir fazalı xətt və ya kiçik qoruyucu) müddət uzanır. Avtomobilin bir fazada qəbul etdiyi güc mənbədə yazılmadığı üçün daha aşağı güclər üçün müddət hesablamırıq.',
    teklif: 'Bu güc üçün quraşdırma təklifi al',
  },
};

/** Hesap yaklaşık olduğu için 5 dakikaya yuvarlanır. */
function sureMetni(saat: number, m: (typeof METIN)[Dil]): string {
  const toplam = Math.max(5, Math.round((saat * 60) / 5) * 5);
  const s = Math.floor(toplam / 60);
  const d = toplam % 60;
  return [s ? bicim(m.saat, { s }) : '', d ? bicim(m.dakika, { d }) : ''].filter(Boolean).join(' ');
}

interface Props {
  bataryaKwh: number;
  bataryaTuru?: 'net' | 'brut';
  /** Kaynaktaki en yüksek AC güçleri (donanıma göre birden fazla olabilir). */
  acKw: number[];
  teklifYolu: string;
}

export default function SarjSuresi({ bataryaKwh, bataryaTuru, acKw, teklifYolu }: Props) {
  const dil = useDil();
  const m = METIN[dil];
  const kimlik = useId();
  const [bas, setBas] = useState(10);
  const [hed, setHed] = useState(80);
  const [gucSira, setGucSira] = useState(acKw.length - 1);
  const kw = acKw[Math.min(gucSira, acKw.length - 1)];
  const sayi = (n: number, k = 2) => n.toLocaleString(YEREL[dil], { maximumFractionDigits: k });

  // TR/AZ: "%80", EN: "80%"
  const yuzde = (n: number) => (dil === 'en' ? `${n}%` : `%${n}`);
  const oran = hed - bas;
  const enerji = (bataryaKwh * oran) / 100;
  const sure = sureMetni(enerji / kw, m);

  const baslangicDegis = (v: number) => {
    setBas(v);
    if (hed < v + 5) setHed(Math.min(100, v + 5));
  };
  const hedefDegis = (v: number) => {
    setHed(v);
    if (bas > v - 5) setBas(Math.max(0, v - 5));
  };

  const kaydirici = (id: string, etiket: string, deger: number, min: number, max: number, degis: (v: number) => void) => (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm text-gray-400">
          {etiket}
        </label>
        <output htmlFor={id} className="text-sm font-semibold tabular-nums text-white">
          {yuzde(deger)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={5}
        value={deger}
        onChange={(e) => degis(Number(e.target.value))}
        className="mt-2 w-full accent-green-500"
      />
    </div>
  );

  return (
    <section className="mt-6 rounded-2xl border border-gray-800 bg-gray-950/60 p-5" aria-labelledby={`${kimlik}-baslik`}>
      <div className="flex items-start gap-3">
        <Clock className="mt-0.5 h-5 w-5 shrink-0 text-green-400" aria-hidden />
        <div className="min-w-0">
          <h2 id={`${kimlik}-baslik`} className="text-lg font-bold text-white">
            {m.baslik}
          </h2>
          <p className="mt-1 max-w-3xl text-sm text-gray-400">{m.aciklama}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
        <div className="space-y-5">
          {acKw.length > 1 && (
            <fieldset>
              <legend className="text-sm text-gray-400">{m.guc}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {acKw.map((g, i) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={i === gucSira}
                    onClick={() => setGucSira(i)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-semibold tabular-nums ${
                      i === gucSira
                        ? 'border-green-500 bg-green-500/15 text-green-300'
                        : 'border-gray-700 text-gray-300 hover:border-gray-500'
                    }`}
                  >
                    {sayi(g)} kW
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          {kaydirici(`${kimlik}-bas`, m.baslangic, bas, 0, 95, baslangicDegis)}
          {kaydirici(`${kimlik}-hed`, m.hedef, hed, 5, 100, hedefDegis)}
        </div>

        <div className="flex flex-col justify-center rounded-xl border border-green-500/30 bg-green-500/5 p-4" aria-live="polite">
          <p className="text-sm text-gray-300">{bicim(m.sonuc, { bas, hed })}</p>
          <p className="mt-1 text-3xl font-black tabular-nums text-white">≈ {sure}</p>
          <p className="mt-2 text-xs tabular-nums text-gray-400 break-words">
            {bicim(m.formul, { kwh: sayi(bataryaKwh), oran, enerji: sayi(enerji, 1), kw: sayi(kw), sure })}
          </p>
        </div>
      </div>

      <ul className="mt-5 space-y-1.5 text-sm text-gray-400 list-disc pl-5 marker:text-green-500">
        <li>{m.notKayip}</li>
        <li>{bataryaTuru === 'net' ? m.notNet : bataryaTuru === 'brut' ? m.notBrut : m.notBrutNet}</li>
        <li>{m.notAltyapi}</li>
      </ul>

      <Link
        to={teklifYolu}
        className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-green-400 hover:text-green-300 hover:underline"
      >
        {m.teklif}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </section>
  );
}
