import sys
from PIL import Image
d=sys.argv[1];out=sys.argv[2];fs=sys.argv[3].split(',');cols=int(sys.argv[4]);w=int(sys.argv[5])
ims=[Image.open(f"{d}/f{int(f):04d}.jpg") for f in fs];h=int(ims[0].height*w/ims[0].width)
rows=(len(ims)+cols-1)//cols;M=Image.new('RGB',(cols*w,rows*h))
for i,im in enumerate(ims):M.paste(im.resize((w,h)),((i%cols)*w,(i//cols)*h))
M.save(out,quality=90)
