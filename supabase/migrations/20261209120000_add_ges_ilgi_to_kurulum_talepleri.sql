/*
  # Kurulum taleplerine güneş paneli (GES) ilgisi

  Site sahibinin kararı (9 Aralık 2026): güneş paneli + şarj ünitesini birlikte kurmak ilk hedef.
  Teklif formunda "Güneş paneli (GES) de ilgimi çekiyor" seçeneği var.

  - ges_ilgi: boolean (varsayılan false)

  Form bu alanı YALNIZCA kutu işaretlendiğinde gönderir; bu migration uygulanmadan biri kutuyu
  işaretlerse o talep kaydedilemez. Bu yüzden form canlıya çıkmadan önce uygulanmalıdır.
  20261119120000_create_kurulum_talepleri.sql'den SONRA uygulanır. Canlı veritabanına otomatik uygulanmaz.
*/

ALTER TABLE kurulum_talepleri
  ADD COLUMN IF NOT EXISTS ges_ilgi boolean NOT NULL DEFAULT false;
