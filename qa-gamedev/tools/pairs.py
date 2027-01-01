# Default beside preview. python pairs.py <off folder> <on folder> <out.jpg> name[:x,y,w,h] ...   (crop in parts of the picture)
import sys
from PIL import Image
off,on,out=sys.argv[1:4];rows=[]
for item in sys.argv[4:]:
    name,_,crop=item.partition(":");pair=[Image.open(f"{d}/{name}").convert("RGB") for d in (off,on)]
    if crop:
        x,y,w,h=map(float,crop.split(","));pair=[i.crop((int(x*i.width),int(y*i.height),int((x+w)*i.width),int((y+h)*i.height))) for i in pair]
    k=800/pair[0].width;pair=[i.resize((800,int(i.height*k)),Image.LANCZOS) for i in pair]
    row=Image.new("RGB",(1610,pair[0].height));row.paste(pair[0],(0,0));row.paste(pair[1],(810,0));rows.append(row)
sheet=Image.new("RGB",(1610,sum(r.height+8 for r in rows)-8),"white");y=0
for r in rows:sheet.paste(r,(0,y));y+=r.height+8
sheet.save(out,quality=88)
