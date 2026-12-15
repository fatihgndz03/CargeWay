# tool-results klasöründeki RAW<i>_<p> parçalarını toplar, birleştirir, RGB webp'e çevirir
import sys,re,base64,glob,os,io
from PIL import Image, ImageCms
# araç çıktılarının kaydedildiği klasörler (oturum kimliği her çalışmada değişir)
TR_GLOB=os.environ.get('TR_GLOB','/root/.claude/projects/*/*/tool-results/*')
idx=int(sys.argv[1]); n=int(sys.argv[2]); out=sys.argv[3]; since=float(sys.argv[4]) if len(sys.argv)>4 else 0
parca={}
for f in sorted(glob.glob(TR_GLOB),key=os.path.getmtime):
  if os.path.getmtime(f)<since: continue
  t=open(f,errors='ignore').read()
  for p,b in re.findall(r'RAW%d_(\d+):([A-Za-z0-9+/=]+):END'%idx,t): parca[int(p)]=b
eksik=[p for p in range(n) if p not in parca]
if eksik: print('EKSIK',eksik); sys.exit(1)
data=b''.join(base64.b64decode(parca[p]) for p in range(n))
im=Image.open(io.BytesIO(data)); print(im.mode,im.size)
TERS=os.environ.get('TERS','1')=='1'
if im.mode=='CMYK':
  if TERS:
    from PIL import ImageChops
    im=ImageChops.invert(im)
  im=im.convert('RGB')
im=im.convert('RGB')
if im.width>1600: im=im.resize((1600,round(im.height*1600/im.width)),Image.LANCZOS)
os.makedirs(os.path.dirname(out),exist_ok=True); im.save(out,'WEBP',quality=80,method=6); print(out,os.path.getsize(out))
