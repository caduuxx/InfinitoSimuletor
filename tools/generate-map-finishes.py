"""Regenerate the six tiled Lantern Hollow surfaces with Pillow."""
from PIL import Image,ImageDraw,ImageFilter
from pathlib import Path
from random import Random
import math
out=Path(__file__).resolve().parents[1]/'src/main/resources/Maps/Finishes'
out.mkdir(parents=True,exist_ok=True)
n=256
for name in ('foliage','wood','stone','fabric','metal','water'):
    rng=Random(31)
    dims=[4,11,23,46]
    samples=[[[rng.random()-.5 for _ in range(k)] for _ in range(k)] for k in dims]
    def noise(x,y,g,k):
        a,b=x*k/n,y*k/n
        u,v=math.floor(a),math.floor(b)
        fx,fy=a-u,b-v
        fx,fy=fx*fx*(3-2*fx),fy*fy*(3-2*fy)
        return ((1-fy)*((1-fx)*g[v%k][u%k]+fx*g[v%k][(u+1)%k])
                +fy*((1-fx)*g[(v+1)%k][u%k]+fx*g[(v+1)%k][(u+1)%k]))
    im=Image.new('L',(n,n))
    vals=[]
    for y in range(n):
        for x in range(n):
            a,b,c,d=[noise(x,y,g,k) for g,k in zip(samples,dims)]
            if name=='wood':
                grain=math.sin(y*math.tau/4.27 + 10*noise(x*.53,y,samples[0],4) + 2*b)
                t=242+21*a+12*b+8*grain+7*d
            elif name=='water':
                ripple=math.sin((x*.25+y)*math.tau/15+9*a+3*b)
                t=231+20*a+14*b+7*ripple+12*d
            elif name=='fabric':
                t=244+11*a+15*b+8*d+2*(math.cos(x*math.pi/2)+math.cos(y*math.pi/2))
            elif name=='metal':
                t=247+11*a+9*b+4*math.sin(y*math.tau/4)+7*d
            elif name=='foliage':
                t=218+32*a+31*b+27*c+21*d
            else:
                t=240+24*a+18*b+14*c+17*d
            vals.append(max(115,min(255,int(t+rng.uniform(-3,3)))))
    im.putdata(vals)
    if name=='foliage':
        d=ImageDraw.Draw(im)
        for i in range(480):
            x,y=rng.uniform(0,n),rng.uniform(0,n)
            a=rng.uniform(0,math.tau)
            s=rng.uniform(2.5,9.0)
            c=rng.randrange(173,250)
            for dx in (-n,0,n):
                for dy in (-n,0,n):
                    px,py=x+dx,y+dy
                    u,v=math.cos(a)*s,math.sin(a)*s
                    d.polygon(((px-u,py-v),(px+v*.32,py-u*.32),(px+u,py+v),(px-v*.34,py+u*.34)),fill=c)
        im=im.filter(ImageFilter.GaussianBlur(.68))
    im.convert('RGB').save(out/(name+'.png'),optimize=True)
