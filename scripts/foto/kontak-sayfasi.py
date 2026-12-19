import sys,glob
from PIL import Image,ImageDraw
fs=sorted(glob.glob(sys.argv[1]+'/*.webp'));out=sys.argv[2]
ims=[Image.open(f).convert('RGB') for f in fs]
W=300;th=[i.resize((W,int(W*i.height/i.width))) for i in ims];H=max(t.height for t in th)+16
c=Image.new('RGB',(W*4,H*((len(th)+3)//4)),'white');d=ImageDraw.Draw(c)
for k,(t,f) in enumerate(zip(th,fs)):
  x,y=(k%4)*W,(k//4)*H;c.paste(t,(x,y+16));d.text((x+3,y+2),f.split('/')[-1]+' %dx%d'%ims[k].size,fill='black')
c.save(out)
