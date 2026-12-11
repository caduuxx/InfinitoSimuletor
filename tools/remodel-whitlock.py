"""Remodel the university GLBs in place, preserving their anchors and scene objects."""
from collections import defaultdict
from io import BytesIO
import json
from pathlib import Path
from random import Random
import struct
import sys

from PIL import Image, ImageDraw

IDENTITY = [1,0,0,0,0,1,0,0,0,0,1,0]


def finish(kind, base):
    rng = Random(kind)
    size = 256
    image = Image.new("RGB", (size, size))
    draw = ImageDraw.Draw(image)
    rows = 5 if kind == "wood" else 3
    cols = 4 if kind == "brick" else 2
    for row in range(rows):
        top, bottom = row*size//rows, (row+1)*size//rows
        for col in range(cols):
            left, right = col*size//cols, (col+1)*size//cols
            shade = rng.randint(-16, 16)
            for y in range(top, bottom):
                grain = rng.randint(-11, 11) if kind == "wood" else 0
                for x in range(left, right):
                    delta = shade + grain + rng.randint(-8, 8)
                    image.putpixel((x, y), tuple(max(0,min(255,v+delta)) for v in base))
            edge = tuple(max(0,v-42) for v in base)
            draw.line((left,top,right-1,top),fill=edge,width=2)
            draw.line((left,top,left,bottom-1),fill=edge,width=2)
    result = BytesIO()
    image.save(result, format="PNG")
    return result.getvalue()


TEXTURES = {
    "brick": finish("brick",(181,127,108)),
    "stone": finish("stone",(167,160,146)),
    "wood": finish("wood",(147,117,87)),
}


class Model:
    def __init__(self, path, marker="whitlockRemodel"):
        self.marker = marker
        self.path = path
        source = path.read_bytes()
        size = struct.unpack_from("<I",source,12)[0]
        self.doc = json.loads(source[20:20+size])
        self.data = bytearray(source[28+size:])
        self.parts_by_material = defaultdict(list)
        self.textures = {}

    def view(self, blob, vertex=False):
        self.data.extend(b"\0"*(-len(self.data)%4))
        entry = dict(buffer=0,byteOffset=len(self.data),byteLength=len(blob))
        if vertex:
            entry["target"] = 34962
        self.data.extend(blob)
        views = self.doc["bufferViews"]
        views.append(entry)
        return len(views)-1

    def texture(self, kind):
        if kind not in self.textures:
            doc = self.doc
            images = doc.setdefault("images",[])
            tex = doc.setdefault("textures",[])
            samplers = doc.setdefault("samplers",[])
            images.append(dict(bufferView=self.view(TEXTURES[kind]),mimeType="image/png"))
            samplers.append(dict(wrapS=10497,wrapT=10497))
            tex.append(dict(source=len(images)-1,sampler=len(samplers)-1))
            self.textures[kind] = dict(index=len(tex)-1)
        return self.textures[kind]

    def finish(self, index, name, rgb, kind=None, roughness=.77):
        material = self.doc["materials"][index]
        material["name"] = name
        pbr = material["pbrMetallicRoughness"]
        pbr.update(baseColorFactor=[*rgb,1],roughnessFactor=roughness)
        if kind:
            original = pbr.get("baseColorTexture",{})
            pbr["baseColorTexture"] = {**original,**self.texture(kind)}
            material.pop("normalTexture",None)

    def material(self, name, rgb, kind=None):
        index = len(self.doc["materials"])
        self.doc["materials"].append(dict(pbrMetallicRoughness=dict(metallicFactor=0)))
        self.finish(index,name,rgb,kind)
        return index

    def parts(self):
        for node in self.doc["nodes"]:
            if "mesh" not in node or node.get("matrix",[])[:12] != IDENTITY:
                continue
            primitive = self.doc["meshes"][node["mesh"]]["primitives"][0]
            a = self.doc["accessors"][primitive["attributes"]["POSITION"]]
            position = node["matrix"][12:15]
            yield (primitive["material"],
                   tuple(x+y for x,y in zip(a["min"],position)),
                   tuple(x+y for x,y in zip(a["max"],position)))

    def box(self, material, low, high):
        x0,y0,z0 = low
        x1,y1,z1 = high
        corners = [(x,y,z) for y in (y0,y1) for x,z in ((x0,z0),(x1,z0),(x1,z1),(x0,z1))]
        for face,n in (
            ((7,6,5,4),(0,1,0)),((0,1,2,3),(0,-1,0)),
            ((0,4,5,1),(0,0,-1)),((1,5,6,2),(1,0,0)),
            ((2,6,7,3),(0,0,1)),((3,7,4,0),(-1,0,0)),
        ):
            for i in (0,1,2,0,2,3):
                x,y,z = corners[face[i]]
                u = z if n[0] else x
                v = z if n[1] else y
                self.parts_by_material[material].append((x,y,z,*n,u*.62,v*.72))

    def save(self, name=None):
        doc = self.doc
        primitives = []
        for material, vertices in self.parts_by_material.items():
            attributes = {}
            for key,start,width in (("POSITION",0,3),("NORMAL",3,3),("TEXCOORD_0",6,2)):
                values = [v[start:start+width] for v in vertices]
                info = dict(bufferView=self.view(struct.pack(f"<{len(values)*width}f",
                            *(x for v in values for x in v)),True),componentType=5126,
                            count=len(values),type=f"VEC{width}")
                if key=="POSITION":
                    info.update(min=list(map(min,zip(*values))),max=list(map(max,zip(*values))))
                attributes[key] = len(doc["accessors"])
                doc["accessors"].append(info)
            primitives.append(dict(attributes=attributes,material=material))
        if primitives:
            parent = next(i for i,node in enumerate(doc["nodes"]) if 0 in node.get("children", []))
            doc["nodes"][parent]["children"].append(len(doc["nodes"]))
            doc["nodes"].append(dict(name=name,mesh=len(doc["meshes"])))
            doc["meshes"].append(dict(name=name,primitives=primitives))
        doc["asset"].setdefault("extras",{})[self.marker] = True
        self.data.extend(b"\0"*(-len(self.data)%4))
        doc["buffers"][0]["byteLength"] = len(self.data)
        compact = json.dumps(doc,separators=(",",":")).encode()
        compact += b" "*(-len(compact)%4)
        self.path.write_bytes(struct.pack("<4sII",b"glTF",2,28+len(compact)+len(self.data))
                              +struct.pack("<I4s",len(compact),b"JSON")+compact
                              +struct.pack("<I4s",len(self.data),b"BIN\0")+self.data)

    @property
    def remodeled(self):
        return self.doc["asset"].get("extras",{}).get(self.marker,False)


def walls(model, floor):
    model.finish(0,"Tijolo queimado de Whitlock",(.84,.79,.73),"brick")
    model.finish(1,"Arremate mineral",(.44,.43,.40))
    model.finish(3,"Reboco quente",(.65,.60,.51))
    model.finish(4,"Porta em madeira escura",(.74,.62,.51),"wood")
    limestone = model.material("Cantaria dos vãos",(.88,.84,.77),"stone")
    oak = model.material("Frisos em carvalho",(.60,.49,.38),"wood")
    panel = model.material("Lambril verde Whitlock",(.22,.32,.28))
    panel_edge = model.material("Moldura verde",(.30,.39,.33))

    for material, (x0,y0,z0), (x1,y1,z1) in model.parts():
        if material not in (0,3) or abs(y0)>.03 and y1<3.35:
            continue
        along_x = x1-x0>z1-z0
        width, thickness = (x1-x0,z1-z0) if along_x else (z1-z0,x1-x0)
        if width<.46 or thickness>.65:
            continue

        def band(bottom, top, face, palette, inset=0, span=None):
            a,b = (0,width) if span is None else span
            if along_x:
                lo,hi=(x0+a+inset,bottom,z0-face),(x0+b-inset,top,z1+face)
            else:
                lo,hi=(x0-face,bottom,z0+a+inset),(x1+face,top,z0+b-inset)
            model.box(palette,lo,hi)

        if y1>3.35:
            band(y1-.055,y1+.026,.035,limestone if material==0 else oak)
        if material==0 and .86<y1<.93:
            band(y1-.045,y1+.035,.064,limestone)
        if abs(y0)<.03 and material==0:
            band(floor+.02,min(floor+.145,y1),.022,limestone)
        if abs(y0)<.03 and material==3 and y1>1.45:
            band(floor+.06,1.11,.012,panel,.025)
            band(floor+.03,floor+.15,.027,oak)
            band(1.08,1.16,.036,oak)
            count=max(1,round(width/.84))
            for i in range(1,count):
                center=width*i/count
                band(floor+.15,1.08,.019,panel_edge,span=(center-.016,center+.016))
    model.save("Cantaria, lambris e frisos")


def floors(model, upstairs):
    model.finish(0,"Lajotas de pedra envelhecida",(.87,.85,.82),"stone")
    model.finish(1,"Carvalho das salas",(.89,.78,.66),"wood")
    if upstairs:
        model.finish(2,"Detalhe em carvalho",(.76,.70,.61),"wood")
    else:
        model.finish(2,"Piso verde da recepção",(.25,.35,.31))
        model.finish(3,"Limiar em ardósia",(.27,.30,.30))
        model.finish(4,"Ladrilho cinza",(.88,.89,.89),"stone")
    model.save()


def campus(model):
    model.finish(6,"Pátio em lajes de pedra",(.91,.87,.79),"stone")
    model.save()


if __name__ == "__main__":
    ROOT = Path(sys.argv[1])
    for number in (1,2,3,501,502,*range(4,40),*range(503,548)):
        model = Model(ROOT/f"map02-{number:03}.glb")
        if model.remodeled:
            continue
        if number==1:
            campus(model)
        elif number in (2,501):
            floors(model,number==501)
        elif number in (3,502):
            walls(model,.31 if number==502 else .11)
        else:
            mats = model.doc["materials"]
            # This palette belongs to the catalog's matching school desk and chair.
            if len(mats)!=3 or tuple(round(x,3) for x in mats[0]["pbrMetallicRoughness"].get("baseColorFactor",[])[:3]) != (.690,.478,.235):
                continue
            model.finish(0,"Tampo em carvalho",(.87,.76,.65),"wood")
            model.finish(1,"Aço grafite",(.22,.24,.24))
            model.finish(2,"Assento verde",(.26,.34,.30))
            edge = model.material("Moldura do tampo",(.50,.39,.28),"wood")
            model.box(edge,(-.399,.691,-.273),(.399,.725,.273))
            model.save("Moldura do tampo")
