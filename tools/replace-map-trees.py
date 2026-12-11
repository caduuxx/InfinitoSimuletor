"""Match legacy trunks with their crowns and mark them for the shared pine model."""
import itertools
import json
from pathlib import Path
import struct
import sys

import numpy as np


def matrix_for_object(obj):
    x,y,z,w = (obj.get("rotation"+axis, axis=="W") for axis in "XYZW")
    scale = obj.get("scale",1)
    matrix = np.eye(4)
    matrix[:3,:3] = scale*np.array([
        [1-2*y*y-2*z*z,2*x*y-2*w*z,2*x*z+2*w*y],
        [2*x*y+2*w*z,1-2*x*x-2*z*z,2*y*z-2*w*x],
        [2*x*z-2*w*y,2*y*z+2*w*x,1-2*x*x-2*y*y],
    ])
    matrix[:3,3] = [obj[k] for k in "xyz"]
    return matrix


def read_model(path):
    raw = path.read_bytes()
    length = struct.unpack_from("<I",raw,12)[0]
    return json.loads(raw[20:20+length]), raw[28+length:]


def write_model(path, doc, binary):
    head = json.dumps(doc,separators=(",",":")).encode()
    head += b" "*(-len(head)%4)
    path.write_bytes(struct.pack("<4sII",b"glTF",2,28+len(head)+len(binary))
                     +struct.pack("<I4s",len(head),b"JSON")+head
                     +struct.pack("<I4s",len(binary),b"BIN\0")+binary)


class Part:
    def __init__(self, name, index, node, parent, world, accessor, rgb):
        self.name, self.index, self.node, self.parent = name,index,node,parent
        self.count, self.rgb = accessor["count"],rgb
        corners = np.array([(*corner,1) for corner in itertools.product(*zip(accessor["min"],accessor["max"]))])
        box = (world@corners.T).T[:, :3]
        self.low,self.high = box.min(axis=0),box.max(axis=0)
        self.center=(self.low+self.high)/2
        self.dimensions=self.high-self.low

    def trunk(self):
        x,y,z=self.dimensions
        regular=self.rgb==(.23,.16,.11)
        willow=self.name=="map07-012.glb" and self.index==5
        return self.count==124 and y>1.5 and .2<min(x,z)<1.2 and y>2.4*max(x,z) and (regular or willow)

    def crown(self):
        return self.count in (165,240) and min(self.dimensions)>1.3

    def mark_pine(self, top):
        ground = np.array([self.center[0],self.low[1],self.center[2],1])
        position = (np.linalg.inv(self.parent)@ground)[:3]
        parent_scale=np.linalg.norm(self.parent[:3,1])
        scale = (top-self.low[1]) / parent_scale
        self.node["name"] = "RpgPine"
        transform=np.eye(4)
        transform[:3,3]=position
        self.node["matrix"]=transform.flatten(order="F").tolist()
        self.node.setdefault("extras",{})["rpgPineHeight"]=float(scale)


def collect(name, doc, placement):
    def walk(index, parent):
        node = doc["nodes"][index]
        local = np.array(node.get("matrix",np.eye(4).flatten(order="F"))).reshape(4,4,order="F")
        world = parent@local
        if "mesh" in node:
            primitive = doc["meshes"][node["mesh"]]["primitives"][0]
            accessor=doc["accessors"][primitive["attributes"]["POSITION"]]
            pbr=doc["materials"][primitive["material"]]["pbrMetallicRoughness"]
            rgb=tuple(round(x,2) for x in pbr.get("baseColorFactor",[1]*4)[:3])
            yield Part(name,index,node,parent,world,accessor,rgb)
        for child in node.get("children",[]):
            yield from walk(child,world)
    for node in doc["scenes"][doc.get("scene",0)]["nodes"]:
        yield from walk(node,placement)


for folder in sorted(Path(sys.argv[1]).glob("Mapa*")):
    scene = folder/"building.json"
    if not scene.exists():
        scene = folder/"scene.json"
    if not scene.exists():
        continue
    files={}
    parts=[]
    for obj in json.loads(scene.read_text())["objects"]:
        name=obj.get("fileName")
        if not name or not name.endswith(".glb") or name in files:
            continue
        files[name]=read_model(folder/name)
        parts.extend(collect(name,files[name][0],matrix_for_object(obj)))
    trunks=[p for p in parts if p.trunk()]
    crowns=[p for p in parts if p.crown()]
    changed=set()
    for trunk in trunks:
        if trunk.name=="map07-012.glb":
            matched=[p for p in parts if
                     (p.name=="map07-012.glb" and p.index>=6) or
                     p.name in ("map07-013.glb","map07-014.glb","map07-015.glb") or
                     (p.name=="map07-016.glb" and p.index<5)]
        else:
            matched=[c for c in crowns if
                     abs(c.center[0]-trunk.center[0])<.25 and abs(c.center[2]-trunk.center[2])<.25 and
                     c.center[1]>trunk.high[1]-.65 and c.high[1]>trunk.high[1]+.7]
        if not matched:
            raise RuntimeError(f"Tronco sem copa: {folder.name} {trunk.name}:{trunk.index} {trunk.center}")
        trunk.mark_pine(max(p.high[1] for p in matched))
        changed.add(trunk.name)
        for crown in matched:
            crown.node["name"]="RpgLegacyCrown"
            changed.add(crown.name)
    for name in changed:
        write_model(folder/name,*files[name])
    print(folder.name,len(trunks))
