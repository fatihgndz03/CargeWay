# Seçilen görselleri hafif otomatik kontrastla <klasör>/01.webp (≤1600 px) + 01-k.webp (720 px) olarak kaydeder.
# Kullanım: python3 kaydet.py src/assets/fotograflar/araclar/<slug> a.webp b.webp ...
# ONEK=i: dosya adlarına önek (ör. i01.webp) — aynı klasörde ikinci kaynaktan gelen fotoğraflar (FotoKaynagi.ek).
# KONTRAST=0: otomatik kontrast uygulanmaz (model sayfasındaki web görselleri zaten düzeltilmiş).
import sys,os
from PIL import Image, ImageOps
hedef=sys.argv[1]; kaynaklar=sys.argv[2:]; onek=os.environ.get('ONEK','')
os.makedirs(hedef,exist_ok=True)
for n,f in enumerate(kaynaklar,1):
  im=Image.open(f).convert('RGB')
  if os.environ.get('KONTRAST','1')!='0': im=ImageOps.autocontrast(im,cutoff=0.3,preserve_tone=True)
  if im.width>1600: im=im.resize((1600,round(im.height*1600/im.width)),Image.LANCZOS)
  im.save(f'{hedef}/{onek}{n:02d}.webp','WEBP',quality=80,method=6)
  k=im.resize((720,round(im.height*720/im.width)),Image.LANCZOS) if im.width>720 else im
  k.save(f'{hedef}/{onek}{n:02d}-k.webp','WEBP',quality=78,method=6)
  print(hedef,n,im.size,os.path.getsize(f'{hedef}/{onek}{n:02d}.webp'))
