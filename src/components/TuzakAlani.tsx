/** Formlardaki bot tuzağı alanı (bkz. lib/spamKorumasi). */
export default function TuzakAlani({ deger, degistir }: { deger: string; degistir: (v: string) => void }) {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', top: 'auto', width: 1, height: 1, overflow: 'hidden' }}>
      <label>
        Web sitesi
        <input type="text" name="website" tabIndex={-1} autoComplete="off" value={deger} onChange={(e) => degistir(e.target.value)} />
      </label>
    </div>
  );
}
