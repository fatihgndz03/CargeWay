# Bir araç çıktısı dosyasındaki tüm IMG:...:END bloklarını sırayla çıkarır
import json,sys,base64,re,os
f,outdir,prefix=sys.argv[1],sys.argv[2],sys.argv[3]
t=open(f).read()
try:
  d=json.loads(t); t=json.dumps(d)
except Exception: pass
os.makedirs(outdir,exist_ok=True)
bl=re.findall(r'IMG:([A-Za-z0-9+/=]+):END',t)
for i,b in enumerate(bl):
  p=f'{outdir}/{prefix}{i}.webp'; open(p,'wb').write(base64.b64decode(b)); print(p, len(b))
if not bl: print('YOK')
