import sys,glob
from PIL import Image
d=sys.argv[1];fs=sorted(glob.glob(d+'/f*.jpg'));n=len(fs);cols=min(n,6)
w,h=Image.open(fs[0]).size;sc=300/w;tw,th=int(w*sc),int(h*sc)
M=Image.new('RGB',(cols*(tw+4),((n+cols-1)//cols)*(th+4)))
for i,f in enumerate(fs):M.paste(Image.open(f).resize((tw,th)),((i%cols)*(tw+4),(i//cols)*(th+4)))
M.save(d+'/m.jpg')
