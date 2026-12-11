"""Replace the house's timber finish while preserving its floor geometry."""
import json
from io import BytesIO
from pathlib import Path
from random import Random
import struct
import sys
from PIL import Image, ImageDraw

path=Path(sys.argv[1])
source=path.read_bytes()
size=struct.unpack_from("<I",source,12)[0]
doc=json.loads(source[20:20+size])
if not doc["asset"].get("extras",{}).get("walnutFloor"):
    binary=bytearray(source[28+size:])
    rng=Random(67)
    image=Image.new("RGB",(512,512))
    draw=ImageDraw.Draw(image)
    for row in range(8):
        y0=row*64
        joint=45+(row*137)%426
        for x0,x1 in ((0,joint),(joint+2,512)):
            base=rng.randrange(101,140)
            for y in range(y0,y0+64):
                light=base+rng.randrange(-10,12)
                draw.line((x0,y,x1-1,y),fill=(light,int(light*.73),int(light*.53)))
            draw.line((x0,y0,x1-1,y0),fill=(60,43,32),width=2)
            draw.line((x0,y0+2,x1-1,y0+2),fill=(150,111,78))
        draw.line((joint,y0,joint,y0+63),fill=(62,42,28),width=2)
    buffer=BytesIO()
    image.save(buffer,format="PNG")
    encoded=buffer.getvalue()
    mat=doc["materials"][0]["pbrMetallicRoughness"]
    tex=doc["textures"][mat["baseColorTexture"]["index"]]
    target=doc["images"][tex["source"]]
    doc["bufferViews"].append(dict(buffer=0,byteOffset=len(binary),byteLength=len(encoded)))
    target["bufferView"]=len(doc["bufferViews"])-1
    binary+=encoded
    binary+=b"\0"*(-len(binary)%4)
    doc["buffers"][0]["byteLength"]=len(binary)
    doc["asset"].setdefault("extras",{})["walnutFloor"]=True
    raw=json.dumps(doc,separators=(",",":")).encode()
    raw+=b" "*(-len(raw)%4)
    path.write_bytes(struct.pack("<4sII",b"glTF",2,28+len(raw)+len(binary))
                     +struct.pack("<I4s",len(raw),b"JSON")+raw
                     +struct.pack("<I4s",len(binary),b"BIN\0")+binary)
