# Compares two folders of pictures pixel by pixel. python diff.py before after
import sys,glob,os
from PIL import Image,ImageChops
a,b=sys.argv[1:3];worst=0
for f in sorted(glob.glob(os.path.join(a,"*.png"))):
    n=os.path.basename(f);x=Image.open(f).convert("RGB");y=Image.open(os.path.join(b,n)).convert("RGB")
    if x.size!=y.size: print(n,"SIZE",x.size,y.size);worst=255;continue
    d=ImageChops.difference(x,y);h=d.convert("RGB").split();m=max(c.getextrema()[1] for c in h)
    l=ImageChops.lighter(ImageChops.lighter(h[0],h[1]),h[2]).histogram();t=sum(l)
    print(f"{n:28} max {m:3}  changed {100*(t-l[0])/t:.4f}%  over2 {100*sum(l[3:])/t:.4f}%  over16 {100*sum(l[17:])/t:.4f}%");worst=max(worst,m)
print("largest difference",worst)
