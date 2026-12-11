"""Sculpt low-poly vegetation crowns within the original GLB bounds."""
import json
import math
from pathlib import Path
import struct
import sys

def update(path):
    source=path.read_bytes()
    length=struct.unpack_from("<I",source,12)[0]
    doc=json.loads(source[20:20+length])
    if doc["asset"].get("extras",{}).get("sculptedFoliage"):
        return 0
    binary=bytearray(source[28+length:])
    access=doc["accessors"]
    views=doc["bufferViews"]

    def vectors(index):
        data=access[index]
        view=views[data["bufferView"]]
        offset=view.get("byteOffset",0)+data.get("byteOffset",0)
        stride=view.get("byteStride",12)
        return data,offset,stride,[struct.unpack_from("<3f",binary,offset+i*stride)
                                   for i in range(data["count"])]

    candidates={}
    excluded=set()
    for mesh in doc["meshes"]:
        for p in mesh["primitives"]:
            attrs=p["attributes"]
            pos=attrs["POSITION"]
            shape=access[pos]
            low,high=shape["min"],shape["max"]
            spans=[b-a for a,b in zip(low,high)]
            material=doc["materials"][p["material"]]
            mat=material.get("pbrMetallicRoughness",{})
            r,g,b,a=mat.get("baseColorFactor",[1,1,1,1])
            foliage=(g>r*1.14 and g>b*1.20 or
                     mat.get("roughnessFactor",0)>=.94 and r>g>=b*1.55 and r<.85)
            if (not foliage or a!=1 or mat.get("metallicFactor",0)>.05
                    or "baseColorTexture" in mat or not 100<=shape["count"]<=1500
                    or min(spans)<.28 or max(spans)>min(spans)*1.55
                    or shape["componentType"]!=5126 or "NORMAL" not in attrs):
                excluded.add(pos)
                continue
            candidates[pos]=p["material"]

    changed=set()
    for index,material in candidates.items():
        if index in excluded:
            continue
        shape,offset,stride,points=vectors(index)
        low,high=shape["min"],shape["max"]
        center=[(a+b)/2 for a,b in zip(low,high)]
        scale=[(b-a)/2 for a,b in zip(low,high)]
        unit=[[(x-y)/r for x,y,r in zip(p,center,scale)] for p in points]
        if sum(.87<math.sqrt(sum(k*k for k in v))<1.13 for v in unit)<.90*len(unit):
            continue
        sculpted=[]
        for x,y,z in unit:
            # Several broad lobes break the perfect silhouette. Pole and seam vertices stay aligned.
            radius=1+.135*math.cos(6.7*x+4.1*y+5.6*z)*math.cos(4.8*x-5.2*y+3.1*z)
            radius+=.072*math.sin(10.0*x+4.4*y-7*z)
            sculpted.append([x*radius,y*radius,z*radius])
        lower=list(map(min,zip(*sculpted)))
        upper=list(map(max,zip(*sculpted)))
        for i,v in enumerate(sculpted):
            result=[a+(x-lo)/(hi-lo)*(b-a)
                    for x,a,b,lo,hi in zip(v,low,high,lower,upper)]
            struct.pack_into("<3f",binary,offset+i*stride,*result)
        changed.add(material)
    if not changed:
        return 0
    doc["asset"].setdefault("extras",{})["sculptedFoliage"]=True
    for index in changed:
        material=doc["materials"][index]["pbrMetallicRoughness"]
        r,g,b,a=material["baseColorFactor"]
        material["baseColorFactor"]=[r*.85,g*.83,b*.88,a]
        material["roughnessFactor"]=1
    data=json.dumps(doc,separators=(",",":")).encode()
    data+=b" "*(-len(data)%4)
    path.write_bytes(struct.pack("<4sII",b"glTF",2,28+len(data)+len(binary))
                     +struct.pack("<I4s",len(data),b"JSON")+data
                     +struct.pack("<I4s",len(binary),b"BIN\0")+binary)
    return 1

for folder in sorted(Path(sys.argv[1]).glob("Mapa*")):
    if not 1<=int(folder.name[-2:])<=12:
        continue
    print(folder.name,sum(update(p) for p in folder.glob("*.glb")))
