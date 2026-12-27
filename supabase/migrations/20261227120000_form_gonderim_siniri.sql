/*
  # Form gönderim sınırı (spam koruması)

  Formlar (teklif, iş ortaklığı, e-posta bülteni) Supabase'e anon anahtarla doğrudan yazar; anon anahtar tarayıcıda
  görünür olduğundan bir bot formu atlayıp tabloya art arda kayıt ekleyebilir. Bu migration her INSERT'ten önce
  basit sınırlar uygular:

  - kurulum_talepleri / is_ortagi_basvurulari: aynı telefon numarasıyla 1 saatte en çok 3 kayıt;
    tablo genelinde 10 dakikada en çok 30 kayıt.
  - email_subscribers: tablo genelinde 10 dakikada en çok 30 kayıt (aynı adres zaten UNIQUE).

  Sınır aşılırsa kayıt eklenmez ve `cok_fazla_istek` mesajlı hata döner (formlar bunu "çok fazla deneme" olarak gösterir).
  Tetikleyici SECURITY DEFINER çalışır: anon rolü tablolardaki kayıtları okuyamaz, yalnızca sayım tetikleyici içinde yapılır.
  Sayılar site trafiğine göre değiştirilebilir (yeni migration ile).

  Bu migration önceki tüm migration'lardan SONRA uygulanmalıdır. Canlı veritabanına otomatik uygulanmaz.
*/

CREATE OR REPLACE FUNCTION form_gonderim_siniri()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  toplam int;
  ayni int;
BEGIN
  IF TG_TABLE_NAME = 'email_subscribers' THEN
    SELECT count(*) INTO toplam FROM email_subscribers WHERE subscribed_at > now() - interval '10 minutes';
    IF toplam >= 30 THEN
      RAISE EXCEPTION 'cok_fazla_istek' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
  END IF;

  IF TG_TABLE_NAME = 'kurulum_talepleri' THEN
    SELECT count(*) INTO toplam FROM kurulum_talepleri WHERE created_at > now() - interval '10 minutes';
    SELECT count(*) INTO ayni FROM kurulum_talepleri
      WHERE created_at > now() - interval '1 hour' AND telefon = NEW.telefon;
  ELSIF TG_TABLE_NAME = 'is_ortagi_basvurulari' THEN
    SELECT count(*) INTO toplam FROM is_ortagi_basvurulari WHERE created_at > now() - interval '10 minutes';
    SELECT count(*) INTO ayni FROM is_ortagi_basvurulari
      WHERE created_at > now() - interval '1 hour' AND telefon = NEW.telefon;
  ELSE
    RETURN NEW;
  END IF;

  IF toplam >= 30 OR ayni >= 3 THEN
    RAISE EXCEPTION 'cok_fazla_istek' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION form_gonderim_siniri() FROM PUBLIC;

CREATE INDEX IF NOT EXISTS email_subscribers_subscribed_idx ON email_subscribers (subscribed_at DESC);

DROP TRIGGER IF EXISTS kurulum_talepleri_gonderim_siniri ON kurulum_talepleri;
CREATE TRIGGER kurulum_talepleri_gonderim_siniri
  BEFORE INSERT ON kurulum_talepleri
  FOR EACH ROW EXECUTE FUNCTION form_gonderim_siniri();

DROP TRIGGER IF EXISTS is_ortagi_basvurulari_gonderim_siniri ON is_ortagi_basvurulari;
CREATE TRIGGER is_ortagi_basvurulari_gonderim_siniri
  BEFORE INSERT ON is_ortagi_basvurulari
  FOR EACH ROW EXECUTE FUNCTION form_gonderim_siniri();

DROP TRIGGER IF EXISTS email_subscribers_gonderim_siniri ON email_subscribers;
CREATE TRIGGER email_subscribers_gonderim_siniri
  BEFORE INSERT ON email_subscribers
  FOR EACH ROW EXECUTE FUNCTION form_gonderim_siniri();
