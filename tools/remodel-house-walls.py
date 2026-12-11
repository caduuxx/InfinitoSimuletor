"""Model trim around the original house walls, keeping the openings and object IDs."""
from pathlib import Path
import json
import struct
import sys

from PIL import Image, ImageDraw
from random import Random
from io import BytesIO

root = Path(sys.argv[1])
rng = Random(106)
image = Image.new("RGB", (256, 256))
draw = ImageDraw.Draw(image)
for y in range(256):
    value = 126 + rng.randrange(-22, 21)
    draw.line((0,y,255,y), fill=(value, int(value*.77), int(value*.56)))
for _ in range(185):
    x,y = rng.randrange(256), rng.randrange(256)
    draw.line((x,y,x+rng.randint(8,110),y), fill=(93,67,47))
png = BytesIO()
image.save(png, format="PNG")
wood = png.getvalue()


def remodel(data):
    magic, version, _ = struct.unpack_from("<4sII", data)
    size, kind = struct.unpack_from("<I4s", data, 12)
    assert (magic, version, kind) == (b"glTF", 2, b"JSON")
    doc = json.loads(data[20:20+size])
    if any(n.get("name") == "Rodapés e frisos" for n in doc["nodes"]):
        return data
    binary = bytearray(data[28+size:])
    points, normals, uv = [], [], []

    def box(x0,y0,z0,x1,y1,z1):
        corners=[(x,y,z) for y in (y0,y1) for x,z in ((x0,z0),(x1,z0),(x1,z1),(x0,z1))]
        for face, normal in (
            ((7,6,5,4),(0,1,0)),((0,1,2,3),(0,-1,0)),
            ((0,4,5,1),(0,0,-1)),((1,5,6,2),(1,0,0)),
            ((2,6,7,3),(0,0,1)),((3,7,4,0),(-1,0,0)),
        ):
            for i in (0,1,2,0,2,3):
                v=corners[face[i]]
                points.append(v)
                normals.append(normal)
                uv.append(((v[2] if normal[0] else v[0])*.68,
                           v[1]*3.0+v[2]*.07))

    meshes = doc["meshes"]
    accessors = doc["accessors"]
    for node in doc["nodes"]:
        if "mesh" not in node:
            continue
        matrix=node["matrix"]
        if matrix[:12] != [1,0,0,0,0,1,0,0,0,0,1,0]:
            continue
        primitive=meshes[node["mesh"]]["primitives"][0]
        if primitive["material"] != 0:
            continue
        bounds=accessors[primitive["attributes"]["POSITION"]]
        x0,y0,z0=(a+b for a,b in zip(bounds["min"], matrix[12:15]))
        x1,y1,z1=(a+b for a,b in zip(bounds["max"], matrix[12:15]))
        if max(x1-x0,z1-z0)<.30:
            continue
        along_x=x1-x0>z1-z0

        def band(low, high, edge):
            # Extend only the broad faces. Door and window openings retain their width.
            box(x0-(0 if along_x else edge), low, z0-(edge if along_x else 0),
                x1+(0 if along_x else edge), high, z1+(edge if along_x else 0))

        if abs(y0)<.025:
            band(.028,.117,.027)
            band(.117,.137,.016)
        if 2.45<y1<2.56:
            band(y1-.045,y1+.026,.032)

    def view(blob, vertex=False):
        binary.extend(b"\0"*(-len(binary)%4))
        result=dict(buffer=0,byteOffset=len(binary),byteLength=len(blob))
        if vertex:
            result["target"]=34962
        doc["bufferViews"].append(result)
        binary.extend(blob)
        return len(doc["bufferViews"])-1

    attributes={}
    for label, values, width in (("POSITION",points,3),("NORMAL",normals,3),("TEXCOORD_0",uv,2)):
        fmt=f"<{len(values)*width}f"
        item=dict(bufferView=view(struct.pack(fmt,*(x for row in values for x in row)),True),
                  componentType=5126,count=len(values),type=f"VEC{width}")
        if label=="POSITION":
            item.update(min=list(map(min,zip(*values))),max=list(map(max,zip(*values))))
        attributes[label]=len(accessors)
        accessors.append(item)
    images=doc.setdefault("images",[])
    images.append(dict(bufferView=view(wood),mimeType="image/png"))
    samplers=doc.setdefault("samplers",[])
    samplers.append(dict(wrapS=10497,wrapT=10497))
    textures=doc.setdefault("textures",[])
    textures.append(dict(source=len(images)-1,sampler=len(samplers)-1))
    legacy=doc["materials"]
    legacy[0]["pbrMetallicRoughness"]["baseColorFactor"]=[.68,.61,.51,1]
    legacy[1]["pbrMetallicRoughness"]["baseColorFactor"]=[.27,.25,.21,1]
    legacy.append(dict(name="Nogueira dos rodapés e frisos",pbrMetallicRoughness={
        "baseColorFactor":[.81,.73,.66,1],"baseColorTexture":{"index":len(textures)-1},
        "roughnessFactor":.68,"metallicFactor":0}))
    meshes.append(dict(primitives=[dict(attributes=attributes,material=len(legacy)-1)]))
    parent=doc["scenes"][doc.get("scene",0)]["nodes"][0]
    doc["nodes"][parent]["children"].append(len(doc["nodes"]))
    doc["nodes"].append(dict(name="Rodapés e frisos",mesh=len(meshes)-1))
    doc["buffers"][0]["byteLength"]=len(binary)
    document=json.dumps(doc,separators=(",",":")).encode()
    document+=b" "*(-len(document)%4)
    binary+=b"\0"*(-len(binary)%4)
    return (struct.pack("<4sII",magic,version,28+len(document)+len(binary))
            +struct.pack("<I4s",len(document),b"JSON")+document
            +struct.pack("<I4s",len(binary),b"BIN\0")+binary)


for index in range(1,12):
    path=root/f"map01-{index:03}.glb"
    path.write_bytes(remodel(path.read_bytes()))
