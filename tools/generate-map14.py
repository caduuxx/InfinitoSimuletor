"""Build the editable Map 14 assets. Requires Python 3 and Pillow."""
from collections import defaultdict
from io import BytesIO
from pathlib import Path
import json
import math
import random
import struct

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1] / "src/main/resources/Maps/Mapa14"
ROOT.mkdir(parents=True, exist_ok=True)
rng = random.Random(14)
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
    filename=f"map14-{number:03}.glb"
    (ROOT/filename).write_bytes(struct.pack("<4sII",b"glTF",2,28+len(doc)+len(data)) +
                                struct.pack("<I4s",len(doc),b"JSON")+doc+
                                struct.pack("<I4s",len(data),b"BIN\0")+data)
    objects.append(dict(type="GLB",name=name,fileName=filename,size=1,x=at[0],y=at[1],z=at[2],
                        rotationX=0,rotationY=0,rotationZ=0,rotationW=1,scale=1,hidden=hidden))


stone=grain("Basalto", (66,67,70),34)
trim=grain("Moldura", (100,96,88),28)
floor=grain("Porcelanato escuro", (113,106,97),26)
oak=grain("Nogueira", (127,86,57),34)
oak_dark=grain("Madeira escura", (92,66,51),31)
steel=grain("Aço escovado", (76,83,86),25)
cloth=grain("Couro", (119,73,53),26)
cloth_light=material("Almofada",(.50,.35,.23))
white=material("Linho médico",(.82,.84,.80))
sheet=material("Lençol verde",(.35,.50,.46))
gold=material("Dourado",(.81,.52,.20))
paper=material("Papel",(.83,.75,.57))
photo=material("Fotografia",(.38,.40,.40))
black=material("Metal escuro",(.13,.14,.15))
glass=material("Vidro cinza",(.30,.42,.47))
seam=material("Junta de pedra",(.095,.083,.073))
warm=material("Difusor âmbar",(1,.68,.25))
neutral=material("Difusor branco",(.91,.98,1))
wine=grain("Tapete bordô",(89,54,49),20)
moss=grain("Tapete de estudo",(53,58,53),21)
leaves=[material("Folhagem "+str(i),(.16+i*.045,.24+i*.045,.13+i*.025)) for i in range(3)]
books=[material("Lombada "+str(i),v) for i,v in enumerate(
    ((.35,.20,.17),(.22,.28,.23),(.42,.33,.22),(.23,.27,.34),(.43,.36,.33)))]
font=ImageFont.truetype("DejaVuSans-Bold.ttf",35)

def facing(x,z,out_name,y=.025):
    image=Image.new("RGB",(512,90),(30,30,34))
    d=ImageDraw.Draw(image)
    d.rectangle((5,5,507,85),outline=(140,103,55),width=3)
    d.text((256,45),out_name,font=font,fill=(235,205,157),anchor="mm")
    mat=material(out_name,(1,1,1),image)
    m=Mesh()
    m.quad(mat,(x-1.57,y,z+.28),(x+1.57,y,z+.28),(x+1.57,y,z-.28),(x-1.57,y,z-.28),
           ((0,1),(1,1),(1,0),(0,0)))
    return m

def merge(target,source):
    for key, verts in source.faces.items():
        target.faces[key].extend(verts)

next_part=20
def prop(name,mesh,x,z,y=0,angle=0,hidden=False):
    global next_part
    out(next_part,name,mesh,(x,y,z),hidden)
    objects[-1]["rotationY"]=math.sin(angle/2)
    objects[-1]["rotationW"]=math.cos(angle/2)
    next_part+=1
    return objects[-1]

def instance(template,name,x,z,y=0,angle=0):
    entry=dict(template,name=name,x=x,y=y,z=z,rotationY=math.sin(angle/2),rotationW=math.cos(angle/2))
    objects.append(entry)

ground=Mesh()
regions=[
    (-9,9,-3.85,8.6,floor),(-8.83,8.83,-10.45,-3.85,oak_dark),
    (-16,-9,-7.9,.54,steel),(-16,-9,.54,8.6,floor),
    (9,16,-7.9,.54,floor),(9,16,.54,8.6,oak_dark),
    (-3,3,8.6,12.2,floor),(-2.6,2.6,12.2,14.5,stone),
]
for x0,x1,z0,z1,mat in regions:
    slab(ground,mat,x0,x1,z0,z1)
    spacing=.92 if mat==oak_dark else 1.42
    x=x0+spacing
    while x<x1-.08:
        strip(ground,seam,(x,z0),(x,z1),.015,.005)
        x+=spacing
    z=z0+spacing
    while z<z1-.08:
        strip(ground,seam,(x0,z),(x1,z),.015,.005)
        z+=spacing
out(1,"Piso da Base da Fênix",ground)

def wall(mesh,a,b,height=2.25):
    x,z=(a[0]+b[0])/2,(a[1]+b[1])/2
    length=math.dist(a,b)
    angle=math.atan2(b[1]-a[1],b[0]-a[0])
    box(mesh,stone,x,0,z,length,height,.29,angle)
    box(mesh,trim,x,height-.09,z,length+.025,.095,.39,angle)
    box(mesh,oak_dark,x,.08,z,length,.09,.33,angle)

walls=Mesh()
for a,b,h in [
    ((-16,-7.9),(-8.83,-7.9),1.95),((8.83,-7.9),(16,-7.9),1.95),
    ((-16,-7.9),(-16,8.6),1.36),((16,-7.9),(16,8.6),1.36),
    ((-16,8.6),(-3,8.6),1.08),((3,8.6),(16,8.6),1.08),
    ((-3,8.6),(-3,12.2),1.39),((3,8.6),(3,12.2),1.39),
    ((-3,12.2),(-1.25,12.2),1.16),((1.25,12.2),(3,12.2),1.16),
    ((-8.83,-10.45),(8.83,-10.45),2.55),
    ((-8.83,-10.45),(-8.83,-3.85),2.03),((8.83,-10.45),(8.83,-3.85),2.03),
    ((-8.83,-3.85),(-1.38,-3.85),1.39),((1.38,-3.85),(8.83,-3.85),1.39),
    ((-16,.54),(-9,.54),1.45),((9,.54),(16,.54),1.45),
]:
    wall(walls,a,b,h)
for x in (-9,9):
    for z0,z1 in ((-3.85,-2.55),(-.34,3.38),(5.60,8.6)):
        wall(walls,(x,z0),(x,z1),1.48)
for x in (-8.65,-4.65,4.65,8.65):
    box(walls,trim,x,0,-10.15,.34,2.55,.40)
out(2,"Estrutura de pedra e vãos das portas",walls)

doors=Mesh()
for x,z,width in ((0,-3.85,2.76),(0,12.2,2.50)):
    sign=-1
    for side in (-1,1):
        jamb=x+side*(width/2+.05)
        box(doors,oak_dark,jamb,0,z,.13,1.55,.42)
        box(doors,oak,jamb,.08,z-sign*.54,.115,1.40,1.07)
        box(doors,gold,jamb-side*.074,.74,z-sign*.92,.05,.065,.058)
for x in (-9,9):
    side=math.copysign(1,x)
    for z0,z1 in ((-2.55,-.34),(3.38,5.60)):
        for z in (z0-.04,z1+.04):
            box(doors,oak_dark,x,0,z,.46,1.51,.15)
        box(doors,oak,x+side*.53,.07,z0+.09,1.05,1.37,.105)
out(3,"Portas duplas e portas das alas (abertas)",doors)

outside=Mesh()
slab(outside,material("Entorno",(.026,.032,.037)),-70,70,-65,65,-.45)
for x in (-4.3,4.3):
    slab(outside,stone,x-1.58,x+1.58,8.6,9.05,-.09)
out(4,"Entorno da sede",outside)

rugs=Mesh()
for x,z,w,d,mat in ((0,3.1,5.52,5.10,wine),(0,-6.53,11.2,3.94,wine),
                     (12.7,4.95,5.38,5.52,moss),(0,10.59,3.25,1.46,wine)):
    slab(rugs,mat,x-w/2,x+w/2,z-d/2,z+d/2,.012)
    for offset in (.10,.17):
        a,b=x-w/2+offset,x+w/2-offset
        c,e=z-d/2+offset,z+d/2-offset
        for start,end in (((a,c),(b,c)),((b,c),(b,e)),((b,e),(a,e)),((a,e),(a,c))):
            strip(rugs,trim,start,end,.025,.018)
for radius in (1.44,1.78,2.20):
    arc(rugs,trim,12.70,4.95,radius,.023,.023)
for shift in (0,TAU/6):
    pts=[(12.70+2.03*math.cos(k*TAU/3+shift),4.95+2.03*math.sin(k*TAU/3+shift)) for k in range(3)]
    for j in range(3):
        strip(rugs,trim,pts[j],pts[(j+1)%3],.022,.025)
out(5,"Tapetes e círculo de estudo",rugs)

def furniture_table(w,d,h,top=oak,legs=oak_dark):
    m=Mesh()
    box(m,top,0,h-.12,0,w,.12,d)
    box(m,legs,0,h-.23,0,w-.20,.13,d-.16)
    for x in (-w/2+.15,w/2-.15):
        for z in (-d/2+.13,d/2-.13):
            box(m,legs,x,.02,z,.10,h-.18,.10)
    return m

def chair_mesh():
    m=Mesh()
    for x in (-.23,.23):
        for z in (-.21,.21):
            box(m,black,x,0,z,.067,.45,.067)
        box(m,oak_dark,x,.41,.23,.075,.46,.06)
    box(m,cloth,0,.42,0,.55,.13,.52)
    box(m,cloth,0,.60,.235,.55,.29,.095)
    return m

def couch_mesh(w):
    m=Mesh()
    box(m,oak_dark,0,0,0,w-.12,.17,.79)
    box(m,cloth,0,.15,0,w,.32,.86)
    box(m,cloth,0,.34,.31,w,.53,.20)
    for x in (-w/2+.104,w/2-.104):
        box(m,cloth,x,.30,-.01,.20,.35,.82)
    n=max(1,round(w/.68))
    for i in range(n):
        x=(i+.5)*((w-.42)/n)-(w-.42)/2
        box(m,cloth,x,.43,-.08,(w-.48)/n,.13,.63)
        box(m,cloth_light,x,.57,.20,.20,.17,.105,(i%2-.5)*.34)
    return m

def tank(m,mat,x,y,z,r,h):
    for i in range(14):
        a,b=i*TAU/14,(i+1)*TAU/14
        p=(x+math.cos(a)*r,z+math.sin(a)*r)
        q=(x+math.cos(b)*r,z+math.sin(b)*r)
        m.quad(mat,(p[0],y,p[1]),(p[0],y+h,p[1]),(q[0],y+h,q[1]),(q[0],y,q[1]))
        m.tri(mat,(x,y+h,z),(q[0],y+h,q[1]),(p[0],y+h,p[1]))

def plant(m,x,z,y=0,r=.24):
    tank(m,oak_dark,x,y,z,r,r*1.43)
    for i in range(9):
        a=i*TAU/9
        px,pz=x+math.cos(a)*r*1.10,z+math.sin(a)*r*1.10
        box(m,leaves[i%3],px,y+r*(1.44+.22*(i%3)),pz,r*.78,r*(1.25+.21*(i%4)),r*.44,a)

lobby=furniture_table(2.05,.70,1.04)
box(lobby,oak_dark,0,.15,.24,2.04,.78,.13)
box(lobby,gold,0,.24,.312,1.78,.034,.023)
box(lobby,black,.18,1.04,-.01,.42,.29,.083)
box(lobby,paper,-.54,1.044,.16,.25,.018,.14,-.16)
prop("Balcão da recepção",lobby,.72,10.25)
for x,z in ((-2.49,11.35),(2.43,11.30),(-7.7,-2.93),(7.88,-2.93),(-7.92,-8.88),(7.96,-8.92)):
    m=Mesh()
    plant(m,0,0,r=.26)
    prop("Vaso da sede",m,x,z)

prop("Sofá central",couch_mesh(2.10),0,1.25)
prop("Sofá esquerdo",couch_mesh(2.48),-1.87,3.22,angle=math.pi/2)
prop("Sofá direito",couch_mesh(2.48),1.87,3.22,angle=-math.pi/2)
prop("Mesa baixa do salão",furniture_table(1.06,1.48,.44),0,3.36)
seat=None
for side in (-1,1):
    for z in (2.20,5.0):
        x=side*5.62
        prop("Mesa coletiva",furniture_table(2.88,.92,.76),x,z)
        for dz in (-.73,.73):
            for dx in (-.96,0,.96):
                angle=0 if dz>0 else math.pi
                if seat is None:
                    seat=prop("Cadeira coletiva",chair_mesh(),x+dx,z+dz,angle=angle)
                else:
                    instance(seat,"Cadeira coletiva",x+dx,z+dz,angle=angle)
coffee=furniture_table(3.48,.68,.98,steel)
box(coffee,oak_dark,0,.13,.15,3.39,.75,.44)
box(coffee,black,-.93,.98,-.02,.54,.39,.35)
box(coffee,gold,-.93,1.26,.165,.36,.044,.02)
for i in range(5):
    tank(coffee,white,.12+i*.22,1.0,.02,.066,.09)
prop("Balcão de café",coffee,5.35,-2.81)

def locker(count):
    m=Mesh()
    for i in range(count):
        x=(i-(count-1)/2)*.52
        box(m,steel,x,0,0,.494,1.88,.57)
        box(m,black,x,1.11,.297,.22,.13,.025)
        for j in range(3):
            box(m,steel,x,1.14+j*.032,.313,.16,.012,.012)
        box(m,trim,x+.14,.78,.31,.034,.15,.038)
    return m

prop("Armários metálicos de equipamento",locker(9),-12.60,-7.38)
prop("Armários laterais de equipamento",locker(7),-15.50,-3.78,angle=math.pi/2)
for x,z in ((-13.18,-4.32),(-11.04,-4.32),(-14.01,-6.10)):
    m=Mesh()
    for i in (-.49,.49):
        box(m,steel,0,0,i,.89,.74,.90)
        box(m,trim,0,.68,i,.91,.066,.91)
        box(m,black,0,.41,i+.459,.21,.082,.035)
    prop("Caixas de missão",m,x,z)

for z in (2.53,6.62):
    m=furniture_table(2.56,.91,.94,steel)
    for i in range(4):
        box(m,black,-.90+i*.57,.947,.04,.30,.10,.23)
        box(m,trim,-.90+i*.57,1.03,.04,.17,.032,.14)
    prop("Bancada de preparação",m,-12.37,z)
rack=Mesh()
box(rack,oak_dark,0,.25,0,4.50,1.34,.39)
for i in range(10):
    x=-2.04+i*.45
    box(rack,steel,x,.35,.22,.075,1.15,.10)
    box(rack,black,x,.47,.29,.21,.085,.13)
    box(rack,trim,x,1.12,.29,.21,.06,.13)
prop("Suportes de equipamento de missão",rack,-13.05,.96)

def bed():
    m=furniture_table(.86,2.02,.66,steel,steel)
    box(m,white,0,.66,0,.86,.13,2.02)
    box(m,sheet,0,.78,.22,.84,.045,1.40)
    box(m,white,0,.80,-.68,.59,.14,.36)
    return m
for x in (11.62,14.18):
    prop("Maca de atendimento",bed(),x,-3.66)
curtain=Mesh()
for z in (-5.33,-2.46):
    box(curtain,steel,0,0,z,.081,1.94,.081)
box(curtain,steel,0,1.93,-3.90,.068,.065,2.93)
for i in range(17):
    box(curtain,white,(i%2)*.04,.31,-5.30+i*.173,.055,1.59,.18)
prop("Cortina médica divisória",curtain,12.88,0)
prop("Armários de material médico",locker(7),13.10,-7.40)
exam=furniture_table(1.29,.63,.94,white,steel)
for i in range(3):
    tank(exam,white,-.35+i*.22,.94,.06,.068,.18)
prop("Carrinho de atendimento",exam,14.97,-.44)

def bookcase(w):
    m=Mesh()
    box(m,oak_dark,0,0,-.19,w,1.99,.08)
    for x in (-w/2+.052,w/2-.052):
        box(m,oak,x,0,0,.10,2.02,.49)
    for level in (.10,.51,.91,1.31,1.71,1.96):
        box(m,oak,0,level,0,w,.065,.49)
        if level>=1.96:
            continue
        for i in range(int((w-.18)/.125)):
            x=-w/2+.15+i*.125
            if rng.random()>.13:
                box(m,rng.choice(books),x,level+.065,rng.uniform(-.04,.09),
                    rng.uniform(.075,.107),rng.uniform(.16,.30),.19)
    return m
for x in (10.75,12.85,14.95):
    prop("Estante dos feiticeiros",bookcase(1.90),x,.99)
for x in (-6.56,6.56):
    prop("Estante do gabinete",bookcase(2.30),x,-9.98)

study=furniture_table(2.17,1.47,.86)
for x,z in ((-.67,-.39),(.73,.37),(-.71,.34)):
    box(study,paper,x,.87,z,.28,.028,.36,.21)
for x in (-.45,.23):
    tank(study,gold,x,.86,-.12,.12,.22)
    tank(study,glass,x,.98,-.12,.061,.22)
prop("Mesa de estudos e artefatos",study,12.70,4.95)
for z in (3.98,5.94):
    instance(seat,"Cadeira de estudos",12.70,z,angle=0 if z>4.95 else math.pi)

meeting=furniture_table(5.92,1.46,.83)
prop("Mesa de reunião de Webber",meeting,0,-6.41)
for row,z in enumerate((-7.47,-5.34)):
    for x in (-2.34,-1.17,0,1.17,2.34):
        instance(seat,"Cadeira da mesa de reunião",x,z,angle=math.pi if row==0 else 0)
for x in (-3.31,3.31):
    instance(seat,"Cadeira da cabeceira",x,-6.41,angle=math.copysign(math.pi/2,x))
desk=furniture_table(3.44,1.03,.89,oak,oak_dark)
box(desk,oak_dark,0,.12,.40,3.31,.63,.126)
box(desk,gold,0,.24,.475,2.80,.028,.022)
box(desk,paper,.46,.899,.16,.54,.027,.37,-.05)
prop("Escrivaninha de Gabriel Webber",desk,0,-8.63)
instance(seat,"Poltrona de Gabriel Webber",0,-9.60,angle=math.pi)
for x in (-6.52,6.52):
    prop("Poltrona do gabinete",couch_mesh(.93),x,-6.53,angle=math.copysign(math.pi/2,x))
for x,z,angle in ((-2.2,-6.48,.09),(-1.2,-6.16,-.12),(1.33,-6.49,.18),(2.24,-6.17,-.2)):
    m=Mesh()
    box(m,paper,0,0,0,.32,.033,.28)
    box(m,photo,.018,.032,.01,.25,.012,.21)
    box(m,black,-.042,.043,.015,.12,.006,.16)
    box(m,trim,.062,.043,-.008,.064,.006,.085)
    prop("Dossiê e fotografias da reunião",m,x,z,.831,angle)

folder=Mesh()
image=Image.new("RGB",(256,176),(147,112,64))
d=ImageDraw.Draw(image)
d.rectangle((8,8,247,167),outline=(87,57,27),width=4)
d.text((128,88),"ROMA",font=font,fill=(48,33,23),anchor="mm")
folder_image=material("Etiqueta Roma",(1,1,1),image)
box(folder,paper,0,.002,0,.43,.025,.32)
box(folder,oak,0,.023,0,.47,.026,.36)
folder.quad(folder_image,(-.235,.050,.18),(.235,.050,.18),(.235,.050,-.18),(-.235,.050,-.18),
            ((0,1),(1,1),(1,0),(0,0)))
prop("Pasta de Roma",folder,.18,-6.44,.831,-.13,hidden=True)

# Inlaid gold phoenix silhouette. The lower plaque is angled toward the initial camera.
def phoenix_image():
    im=Image.new("RGB",(768,344),(34,29,26))
    d=ImageDraw.Draw(im)
    d.rounded_rectangle((11,11,757,333),radius=27,outline=(105,74,39),width=4)
    gold1=(208,159,75)
    gold2=(235,192,105)
    for side in (-1,1):
        for i in range(8):
            root=384+side*(28+i*4)
            y=193-i*4
            tip=384+side*(133+i*21)
            ty=151-i*14
            d.polygon(((root,y),(root+side*33,y-37),(tip,ty),
                       (tip-side*23,ty+36),(root+side*57,y+7)),fill=gold1 if i%2 else gold2)
    d.polygon(((384,109),(401,120),(413,123),(399,135),(408,151),(398,210),
               (420,245),(402,244),(384,275),(366,244),(348,245),(370,210),
               (360,156),(377,131),(374,119)),fill=gold2)
    d.line(((384,210),(384,265)),fill=(146,96,45),width=4)
    d.text((384,304),"ORDEM FÊNIX",font=font,fill=gold2,anchor="mm")
    return im
crest=Mesh()
crest_mat=material("Brasão dourado da Fênix",(1,1,1),phoenix_image())
box(crest,oak_dark,0,1.26,-.06,3.64,1.51,.14)
crest.quad(crest_mat,(-1.77,1.30,.028),(1.77,1.30,.028),(1.77,2.73,.028),(-1.77,2.73,.028),
           ((0,1),(1,1),(1,0),(0,0)))
prop("Brasão dourado da Fênix",crest,0,-10.23)

signs=Mesh()
for x,z,label in ((0,11.55,"RECEPÇÃO"),(0,7.67,"SALÃO DE CONVÍVIO"),
                  (0,-3.18,"GABINETE WEBBER"),(-11.38,-.63,"ARMAZÉM"),
                  (-11.38,7.91,"PREPARAÇÃO"),(11.30,-.61,"ENFERMARIA"),
                  (11.30,7.91,"FEITICEIROS")):
    merge(signs,facing(x,z,label))
out(6,"Identificação dos ambientes",signs)

lights=[]
lamps=Mesh()
for x,z,y,col,r in (
    (-2.59,10.92,1.47,0xffbc78,4.0),(2.60,10.92,1.47,0xffbc78,4.0),
    (-3.87,2.9,2.35,0xffbb78,7.5),(3.87,2.9,2.35,0xffbb78,7.5),
    (-2.10,-3.45,1.34,0xffab62,4.3),(2.10,-3.45,1.34,0xffab62,4.3),
    (-5.23,-9.55,1.94,0xffba77,6.1),(5.23,-9.55,1.94,0xffba77,6.1),
    (0,-6.39,2.76,0xffcc91,8.1),(-12.75,-3.13,2.20,0xffd1a3,6.0),
    (-12.75,4.59,2.20,0xffc896,6.5),(12.58,-3.40,2.31,0xeaf3ff,7.25),
    (12.70,4.92,2.43,0xffbd77,5.4),(14.92,1.33,1.89,0xffa95e,3.0),
):
    lights.append(dict(x=x,y=y,z=z,color=col,intensity=1.50 if col==0xeaf3ff else 1.62,radius=r))
    if x in (-2.59,2.60,-2.10,2.10,-5.23,5.23,14.92):
        box(lamps,black,x,y-.09,z,.23,.42,.14)
        box(lamps,warm,x,y-.02,z+.07,.15,.24,.105)
box(lamps,steel,12.60,1.67,-7.64,2.34,.21,.15)
box(lamps,neutral,12.60,1.69,-7.55,2.14,.12,.06)
out(7,"Arandelas da base",lamps)

def view(y,z,target):
    angle=math.atan2(y,z-target)
    return dict(x=0,y=y,z=z,rotationX=0,rotationY=math.cos(angle/2),
                rotationZ=-math.sin(angle/2),rotationW=0)

camera=view(35,16.45,1.85)
environment=dict(preset="NIGHT",indoorLights=True,shadows=True,weather="CLEAR",fog="OFF")
def save(name,value):
    (ROOT/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
save("scene.json",dict(version=1,name="Mapa 14 - Base da Fênix",camera=camera,tokensVisible=True,
     tokens=[],objects=objects,terrain=dict(width=36,depth=32,surface="DARK",gridVisible=False),
     environment=environment,direction=dict(moments={
         "Reunião com Webber":dict(camera=view(11.3,-.8,-6.7),environment=environment),
         "Vista geral da base":dict(camera=camera,environment=environment),
     })))
save("lights.json",dict(exterior=[],ground=lights,upper=[]))
