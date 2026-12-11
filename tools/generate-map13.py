"""Build the editable Map 13 assets. Requires Python 3 and Pillow."""
from collections import defaultdict
from io import BytesIO
from pathlib import Path
import json
import math
import random
import struct

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1] / "src/main/resources/Maps/Mapa13"
ROOT.mkdir(parents=True, exist_ok=True)
rng = random.Random(13)
TAU = math.tau
palette = {}
objects = []


def material(name, color, image=None):
    palette[name] = (color, image)
    return name


def grain(name, color, amplitude):
    size = 128
    fields = []
    for cells, weight in ((4,.20),(10,.20),(21,.17),(38,.16)):
        samples = [[rng.uniform(-1,1) for _ in range(cells)] for _ in range(cells)]
        fields.append((samples,cells,weight))

    def noise(x, y, samples, cells):
        u,v=x*cells/size,y*cells/size
        a,b=int(u),int(v)
        u,v=u-a,v-b
        u,v=u*u*(3-2*u),v*v*(3-2*v)
        lo=samples[b][a]*(1-u)+samples[b][(a+1)%cells]*u
        hi=samples[(b+1)%cells][a]*(1-u)+samples[(b+1)%cells][(a+1)%cells]*u
        return lo*(1-v)+hi*v

    image = Image.new("RGB", (size, size))
    pixels = []
    for y in range(size):
        for x in range(size):
            shade = sum(weight*noise(x,y,samples,cells) for samples,cells,weight in fields)
            shade += rng.uniform(-.27,.27)
            pixels.append(tuple(max(0,min(255,int(c+amplitude*shade))) for c in color))
    image.putdata(pixels)
    return material(name, (1, 1, 1), image)


stone = grain("Pedra úmida", (111, 99, 85), 43)
rock = [grain("Rocha " + str(i), (76+i*9, 73+i*8, 68+i*7), 48) for i in range(4)]
wood = [grain("Madeira " + str(i), (108+i*13, 69+i*9, 39+i*6), 42) for i in range(3)]
iron = grain("Metal oxidado", (126, 93, 68), 88)
water = grain("Água", (38, 70, 74), 33)
cut = material("Sulco", (.085, .067, .05))
rim = material("Borda da gravação", (.58, .48, .33))
black = material("Ferro escuro", (.15, .12, .10))
amber = material("Vidro âmbar", (1, .72, .24))
blue = material("Luz da fenda", (.20, .66, .83))
bronze = grain("Bronze", (156, 117, 74), 46)
bowl_in = grain("Interior", (104, 86, 68), 49)
bowl_lip = material("Aro gasto", (.68, .51, .32))
fracture = material("Rachadura", (.075, .047, .032))
shadow = material("Escuridão da caverna", (.024, .028, .032))
foam = material("Reflexo na corrente", (.29, .47, .49))


class Mesh:
    def __init__(self):
        self.faces = defaultdict(list)

    def tri(self, material, a, b, c, uv=None):
        u = [b[i]-a[i] for i in range(3)]
        v = [c[i]-a[i] for i in range(3)]
        n = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]]
        length = math.sqrt(sum(x*x for x in n))
        if length < 1e-9:
            return
        for i, p in enumerate((a, b, c)):
            tex = uv[i] if uv else ((p[0]+p[1]*.38)*.64, (p[2]+p[1]*.61)*.64)
            self.faces[material].append((*p, *(x/length for x in n), *tex))

    def quad(self, m, a, b, c, d, uv=None):
        self.tri(m, a, b, c, None if uv is None else uv[:3])
        self.tri(m, a, c, d, None if uv is None else (uv[0], uv[2], uv[3]))


def slab(mesh, m, x0, x1, z0, z1, y=0):
    mesh.quad(m, (x0,y,z1), (x1,y,z1), (x1,y,z0), (x0,y,z0))


def box(mesh,m,x,y,z,w,h,d,angle=0):
    co, si = math.cos(angle), math.sin(angle)
    points = [(x+u*co-v*si, y+t, z+u*si+v*co)
              for t in (0,h) for u,v in ((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))]
    for a,b,c,e in ((7,6,5,4),(0,1,2,3),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)):
        mesh.quad(m, *(points[k] for k in (a,b,c,e)))


def strip(mesh,m,a,b,width,y):
    dx,dz = b[0]-a[0],b[1]-a[1]
    l=math.hypot(dx,dz)
    nx,nz=-dz/l*width/2,dx/l*width/2
    mesh.quad(m,(a[0]+nx,y,a[1]+nz),(b[0]+nx,y,b[1]+nz),
              (b[0]-nx,y,b[1]-nz),(a[0]-nx,y,a[1]-nz))


def arc(mesh,m,x,z,r,width,y,start=0,end=TAU,steps=100):
    def p(i, radius):
        a=start+(end-start)*i/steps
        return x+radius*math.cos(a),y,z+radius*math.sin(a)
    for i in range(steps):
        mesh.quad(m,p(i,r+width/2),p(i,r-width/2),p(i+1,r-width/2),p(i+1,r+width/2))


def out(number,name,mesh,at=(0,0,0),hidden=False):
    data=bytearray()
    views,accessors,materials,images,textures,primitives=[],[],[],[],[],[]

    def view(blob,target=None):
        while len(data)%4:
            data.append(0)
        entry=dict(buffer=0,byteOffset=len(data),byteLength=len(blob))
        if target:
            entry["target"]=target
        views.append(entry)
        data.extend(blob)
        return len(views)-1

    for key, vertices in mesh.faces.items():
        color,image=palette[key]
        pbr=dict(baseColorFactor=[*color,1],metallicFactor=0,roughnessFactor=.78)
        if image is not None:
            png=BytesIO()
            image.save(png,format="PNG")
            images.append(dict(bufferView=view(png.getvalue()),mimeType="image/png"))
            textures.append(dict(sampler=0,source=len(images)-1))
            pbr["baseColorTexture"]=dict(index=len(textures)-1)
        materials.append(dict(name=key,pbrMetallicRoughness=pbr,doubleSided=True))
        attributes={}
        for label,start,width in (("POSITION",0,3),("NORMAL",3,3),("TEXCOORD_0",6,2)):
            values=[v[start:start+width] for v in vertices]
            entry=dict(bufferView=view(struct.pack("<"+"f"*width*len(values),*(q for v in values for q in v)),34962),
                       componentType=5126,count=len(values),type=f"VEC{width}")
            if label=="POSITION":
                entry.update(min=list(map(min,zip(*values))),max=list(map(max,zip(*values))))
            attributes[label]=len(accessors)
            accessors.append(entry)
        primitives.append(dict(attributes=attributes,material=len(materials)-1))
    gltf=dict(asset=dict(version="2.0"),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name=name)],
              meshes=[dict(primitives=primitives)],materials=materials,bufferViews=views,
              accessors=accessors,buffers=[dict(byteLength=len(data))])
    if images:
        gltf.update(images=images,textures=textures,samplers=[dict(wrapS=10497,wrapT=10497)])
    doc=json.dumps(gltf,ensure_ascii=True,separators=(",",":")).encode()
    doc+=b" "*(-len(doc)%4)
    data+=b"\0"*(-len(data)%4)
    filename=f"map13-{number:03}.glb"
    (ROOT/filename).write_bytes(struct.pack("<4sII",b"glTF",2,28+len(doc)+len(data)) +
                                struct.pack("<I4s",len(doc),b"JSON")+doc+
                                struct.pack("<I4s",len(data),b"BIN\0")+data)
    objects.append(dict(type="GLB",name=name,fileName=filename,size=1,x=at[0],y=at[1],z=at[2],
                        rotationX=0,rotationY=0,rotationZ=0,rotationW=1,scale=1,hidden=hidden))


def boulder(mesh,x,z,w,d,h,base=0):
    count=7
    rings=[]
    phase=rng.uniform(0,TAU)
    for layer, (height, taper) in enumerate(((0,1),(.43,1.02),(.79,.88),(1,.63))):
        ring=[]
        for i in range(count):
            a=TAU*i/count+phase
            k=taper*rng.uniform(.88,1.08)
            ring.append((x+math.cos(a)*w*.5*k,base+h*(height+rng.uniform(-.045,.045)),
                         z+math.sin(a)*d*.5*k))
        rings.append(ring)
    for row, (bottom,top) in enumerate(zip(rings,rings[1:])):
        for i in range(count):
            j=(i+1)%count
            m=rock[rng.randrange(0,4)]
            mesh.quad(m,bottom[i],top[i],top[j],bottom[j])
    for i in range(1,count-1):
        mesh.tri(rock[2],rings[-1][0],rings[-1][i+1],rings[-1][i])


def ledge(mesh,a,b,h,depth=1.25):
    distance=math.dist(a,b)
    angle=math.atan2(b[1]-a[1],b[0]-a[0])
    x,z=(a[0]+b[0])/2,(a[1]+b[1])/2
    box(mesh,rock[0],x,-.10,z,distance+.12,h*.67,depth*.70,angle)
    count=max(1,round(distance/1.05))
    for i in range(count+1):
        t=i/count
        boulder(mesh,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,depth*1.42,depth*1.46,
                h*rng.uniform(.76,1.08),-.10)


floor=Mesh()
slab(floor,stone,-8.75,7.95,-6.65,3.35)
slab(floor,stone,-7.85,-4.35,6.5,9)
slab(floor,stone,5.4,8.35,3.35,9)
out(1,"Piso da câmara e acessos",floor)

shell=Mesh()
for a,b,h in [
    ((-8.5,3.2),(-8.55,-5.3),2.0),((-8.55,-5.3),(-7.25,-6.6),2.4),
    ((-7.25,-6.6),(-1.12,-6.65),2.8),((1.15,-6.65),(7.3,-6.65),2.8),
    ((7.3,-6.65),(9.15,-5.3),2.4),((9.15,-5.3),(9.15,2.65),1.9),
    ((-8.5,3.24),(-7.04,3.24),.82),((-5.16,3.24),(5.5,3.24),.82),
    ((-7.85,6.55),(-7.85,8.95),.64),((-4.36,6.55),(-4.36,8.95),.64),
    ((-7.85,6.46),(-7.03,6.46),.7),((-5.16,6.46),(-4.36,6.46),.7),
    ((5.46,3.45),(5.46,8.96),.85),((8.32,2.65),(8.32,8.96),.95),
    ((-7.85,9.02),(-4.36,9.02),.55),((5.46,9.02),(8.32,9.02),.55),
]:
    ledge(shell,a,b,h,.58 if a[1]>=3.2 or abs(a[0])<.51 and abs(b[0])<.51 else 1.36)
# The dark rear wall closes the opening for tokens while leaving the slit visible.
box(shell,rock[0],.03,-.1,-7.27,2.38,2.9,.28)
for x in (-.65,.72):
    boulder(shell,x,-6.63,1.06,1.12,2.55,-.05)
    boulder(shell,x*.75,-6.40,.64,.70,.71,-.02)
ledge(shell,(7.89,-4.96),(7.89,3.05),.55,.42)
out(2,"Paredes de rocha e margens",shell)

bridge=Mesh()
for i in range(27):
    box(bridge,wood[i%3],-6.1,-.15,3.25+i*.127,1.91,.15,.123)
slab(bridge,wood[1],-7.05,-5.15,3.18,6.6,-.016)
for x in (-7.03,-5.17):
    for z in (3.29,4.35,5.46,6.57):
        box(bridge,wood[0],x,0,z,.12,.94,.13)
    for h in (.15,.79):
        box(bridge,wood[1],x,h,4.92,.085,.135,3.34)
out(3,"Passarela de madeira",bridge)

stream=Mesh()
slab(stream,water,-9.1,5.47,3.31,6.59,-.27)
slab(stream,water,7.91,8.85,-4.96,3.32,-.11)
out(4,"Água rasa das margens",stream)

door=Mesh()
for x in (5.79,7.95):
    box(door,iron,x,0,5.48,.19,1.99,.22)
box(door,iron,6.87,1.87,5.48,2.35,.15,.22)
for x in (5.62,8.12):
    box(door,rock[1],x,-.03,5.45,.36,1.84,.63)
# The leaf is secured along the right jamb, leaving a 1.9 m opening.
box(door,iron,7.91,.06,6.35,.12,1.77,1.74)
box(door,black,7.836,1.33,6.54,.04,.27,.44)
for i in range(4):
    box(door,iron,7.809,1.36+i*.057,6.54,.035,.014,.37)
box(door,black,7.823,.92,6.99,.12,.09,.12)
for y in (.25,1.48):
    box(door,black,7.86,y,5.54,.19,.13,.21)
out(5,"Porta baixa de manutenção (aberta)",door)

ritual=Mesh()
cx,cz=.35,-.65
radius=2.8
seats=[(cx+radius*math.cos(a),cz+radius*math.sin(a)) for a in (-TAU/4,5*TAU/12,TAU/12)]
for a in (-TAU/4,TAU/12,5*TAU/12):
    start,end=a+.31,a+TAU/3-.31
    arc(ritual,cut,cx,cz,radius,.081,.014,start,end,38)
    arc(ritual,rim,cx,cz,radius+.052,.023,.013,start,end,38)
for x,z in seats:
    arc(ritual,cut,x,z,.72,.09,.016)
    arc(ritual,rim,x,z,.78,.037,.014)
    arc(ritual,cut,x,z,.60,.025,.013)
out(6,"Círculo ritual e três encaixes",ritual)


def bowl(cracked):
    mesh=Mesh()
    profile=[(.0,.035),(.30,.035),(.48,.13),(.59,.30),(.58,.355),(.523,.345),
             (.48,.235),(.35,.127),(.15,.092),(.0,.092)]
    for j, ((ra,ya),(rb,yb)) in enumerate(zip(profile,profile[1:])):
        for i in range(52):
            def point(radius,y,k):
                a=TAU*k/52
                return radius*math.cos(a),y,radius*math.sin(a)
            mesh.quad(bowl_lip if j in (3,4) else bronze if j<4 else bowl_in,
                      point(ra,ya,i),point(rb,yb,i),point(rb,yb,i+1),point(ra,ya,i+1))
    if cracked:
        path=[(.023,.098,.025),(.145,.100,-.019),(.259,.119,-.094),(.346,.144,-.061),
              (.408,.188,-.153),(.456,.247,-.174),(.482,.307,-.196),(.519,.363,-.218),(.554,.352,-.217)]
        for a,b in zip(path,path[1:]):
            dx,dz=b[0]-a[0],b[2]-a[2]
            length=math.hypot(dx,dz)
            u,v=-dz/length,dx/length
            def edge(p,offset,y):
                return p[0]+u*offset,p[1]+y,p[2]+v*offset
            mesh.quad(bowl_lip,edge(a,.071,.020),edge(b,.071,.020),
                      edge(b,-.071,.020),edge(a,-.071,.020))
            mesh.quad(fracture,edge(a,.047,.022),edge(b,.047,.022),
                      edge(b,-.047,.022),edge(a,-.047,.022))
    return mesh


for number,name,point,cracked in (
    (7,"Tigela intacta",seats[0],False),
    (8,"Tigela rachada",seats[1],True),
    (9,"Terceira tigela (nicho lateral)",(6.9,-4.58),False),
):
    out(number,name,bowl(cracked),(point[0],.02,point[1]))

fixtures=Mesh()
lights=[]
for x,y,z in ((-7.65,1.55,-3.77),(-7.2,1.06,3.08),(7.31,1.70,-4.48),
              (8.02,1.92,5.52),(-5.0,1.05,7.87)):
    box(fixtures,black,x,y-.05,z,.29,.055,.29)
    box(fixtures,amber,x,y,z,.18,.30,.18)
    box(fixtures,black,x,y+.30,z,.29,.06,.29)
    for dx in (-.11,.11):
        for dz in (-.11,.11):
            box(fixtures,black,x+dx,y,z+dz,.03,.33,.03)
    lights.append(dict(x=x,y=y+.17,z=z,color=0xffae55,intensity=1.32,radius=5.5))
for i in range(8):
    z=-7.08+i*.066
    x=.025+math.sin(i*2.1)*.069
    box(fixtures,blue,x,.18+i*.21,z,.102+.024*(i%3),.27,.07)
lights.append(dict(x=.03,y=1.03,z=-6.30,color=0x49abdb,intensity=.80,radius=3.7))
out(10,"Lanternas âmbar e fenda azul",fixtures)

labels=Mesh()
font=ImageFont.truetype("DejaVuSans-Bold.ttf",37)
small=ImageFont.truetype("DejaVuSans.ttf",24)


def sign(name,subtitle,x,z,w,d):
    im=Image.new("RGB",(512,144),(37,32,27))
    draw=ImageDraw.Draw(im)
    draw.rounded_rectangle((3,3,508,140),radius=13,outline=(152,121,79),width=4)
    draw.text((256,54),name,font=font,fill=(243,212,155),anchor="mm")
    draw.text((256,105),subtitle,font=small,fill=(224,196,150),anchor="mm")
    key=material(name,(1,1,1),im)
    labels.quad(key,(x-w/2,.025,z+d/2),(x+w/2,.025,z+d/2),(x+w/2,.025,z-d/2),(x-w/2,.025,z-d/2),
                ((0,1),(1,1),(1,0),(0,0)))


sign("PASSARELA","Chegada do primeiro patamar",-6.10,8.6,3.0,.84)
sign("PORTA BAIXA","Chegada da manutenção",6.86,8.6,2.76,.78)
sign("DESAPARECIDOS","Parede de nomes e marcas",-6.85,-2.70,3.06,.86)
out(11,"Identificação das entradas e da parede",labels)

marks=Mesh()
for i in range(9):
    z=-4.62+i*.30
    y=.65+(i%3)*.22
    box(marks,wood[1],-7.80,y,z,.055,.19,.25)
    for j in range(3):
        box(marks,rim,-7.764,y+.035+j*.042,z,.015,.013,.14-j*.018)
out(12,"Placas da parede dos desaparecidos",marks)

current=Mesh()
for i in range(90):
    x=rng.uniform(-8.65,5.13)
    z=rng.uniform(3.45,6.42)
    strip(current,foam,(x,z),(x+rng.uniform(.07,.37),z+rng.uniform(-.03,.03)),.019,-.258)
for i in range(22):
    x=rng.uniform(8.01,8.66)
    z=rng.uniform(-4.7,3.0)
    strip(current,foam,(x,z),(x+.017,z+rng.uniform(.095,.24)),.016,-.098)
out(13,"Reflexos da corrente",current)

bedrock=Mesh()
slab(bedrock,shadow,-55,55,-55,55,-1.25)
for a,b in (((-9.05,3.27),(-9.05,6.6)),((-9.05,6.62),(-7.85,6.62)),
            ((-4.36,6.62),(5.41,6.62))):
    ledge(bedrock,a,b,.38,.66)
out(14,"Leito de pedra sob a câmara",bedrock)

angle=math.atan2(24,14.2)
camera=dict(x=0,y=24,z=15.6,rotationX=0,rotationY=math.cos(angle/2),
            rotationZ=-math.sin(angle/2),rotationW=0)
title="Mapa 13 — Câmara das Três Tigelas"
def save(name, value):
    (ROOT/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")

save("scene.json",dict(version=1,name=title,camera=camera,tokensVisible=True,tokens=[],objects=objects,
                       terrain=dict(width=20,depth=20,surface="DARK",gridVisible=False),
                       environment=dict(preset="NIGHT",indoorLights=True,shadows=True,weather="CLEAR",fog="OFF")))
save("lights.json",dict(exterior=[],ground=lights,upper=[]))
