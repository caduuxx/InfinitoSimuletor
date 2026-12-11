"""Remodel the Marked Property, including its outbuildings and yard."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import sys

spec = spec_from_file_location("whitlock_glb", Path(__file__).with_name("remodel-whitlock.py"))
glb = module_from_spec(spec)
spec.loader.exec_module(glb)

WOOD = (.68,.53,.38)
BURGUNDY = (.34,.40,.34)


def architecture(model, floor):
    model.finish(0,"Tábuas cinzentas do anexo",(.65,.64,.59),"wood")
    model.finish(1,"Arremate de pedra",(.43,.45,.40))
    model.finish(4,"Alvenaria envelhecida",(.73,.72,.66),"brick")
    model.finish(6,"Reboco desbotado",(.74,.72,.64))
    model.finish(3,"Portas de madeira escura",(.61,.52,.43),"wood")
    model.finish(7,"Piso de tábuas antigas",(.77,.68,.58),"wood")
    model.finish(9,"Assoalho da propriedade",(.75,.66,.54),"wood")
    stone = model.material("Peitoris de arenito",(.87,.80,.67),"stone")
    rail = model.material("Frisos e rodapés de nogueira",WOOD,"wood")
    panel = model.material("Lambril verde desbotado",BURGUNDY)
    moulding = model.material("Moldura do lambril",(.41,.45,.39))

    for material,(x0,y0,z0),(x1,y1,z1) in model.parts():
        if material not in (0,4,6):
            continue
        along_x = x1-x0 > z1-z0
        width, thickness = (x1-x0,z1-z0) if along_x else (z1-z0,x1-x0)
        if width < .48 or thickness > .65:
            continue

        def band(bottom,top,depth,finish,start=0,end=None):
            end = width if end is None else end
            if along_x:
                lo,hi = (x0+start,bottom,z0-depth),(x0+end,top,z1+depth)
            else:
                lo,hi = (x0-depth,bottom,z0+start),(x1+depth,top,z0+end)
            model.box(finish,lo,hi)

        if 2.45 < y1 < 2.55:
            band(y1-.05,y1+.035,.033,stone if material in (0,4) else rail)
        if material in (0,4) and abs(y0)<.03:
            band(floor+.015,floor+.14,.026,stone)
            if .87<y1<.93:
                band(y1-.033,y1+.041,.06,stone)
        if material==6 and abs(y0)<.03 and y1>1.4:
            band(floor+.035,1.00,.010,panel,.02,width-.02)
            band(floor+.025,floor+.135,.025,rail)
            band(.98,1.055,.028,rail)
            cells = max(1,round(width/.91))
            for i in range(1,cells):
                x = width*i/cells
                band(floor+.14,.98,.017,moulding,x-.018,x+.018)
    model.save("Peitoris, frisos e rodapés da propriedade")


def recolor(model, finishes):
    changed = False
    for index, material in enumerate(model.doc["materials"]):
        rgba = material["pbrMetallicRoughness"].get("baseColorFactor",[1,1,1,1])
        choice = finishes.get(tuple(round(value,2) for value in rgba[:3]))
        if rgba[3]==1 and choice:
            model.finish(index,*choice)
            changed = True
    return changed



timber = ("Madeira gasta das cercas",(.73,.65,.56),"wood")
stone = ("Pedra dos acessos",(.80,.78,.72),"stone")
outside = {rgb:timber for rgb in {(.42,.35,.29),(.35,.29,.23),(.35,.27,.19),(.23,.17,.11)}}
outside.update({rgb:stone for rgb in {(.56,.53,.48),(.54,.52,.47),(.48,.45,.41)}})
inside = {rgb:("Madeira antiga do mobiliário",(.75,.65,.53),"wood")
          for rgb in {(.35,.23,.13),(.42,.26,.15),(.48,.30,.17),(.54,.42,.23),(.42,.29,.16)}}

def separate_ground_faces(model, material, initial_offset):
    matching = []
    for node in model.doc["nodes"]:
        if "mesh" not in node or "matrix" not in node:
            continue
        primitive = model.doc["meshes"][node["mesh"]]["primitives"][0]
        bounds = model.doc["accessors"][primitive["attributes"]["POSITION"]]
        dimensions = [high-low for low,high in zip(bounds["min"],bounds["max"])]
        if primitive["material"] == material and dimensions[1] < .12 and min(dimensions[0],dimensions[2])>4:
            matching.append(node)
    # These slabs overlap on the same plane. Stagger only their height by millimeters.
    for index,node in enumerate(matching):
        node["matrix"][13] -= initial_offset + index*.002



for path in sorted(Path(sys.argv[1]).glob("map11-*.glb")):
    number = int(path.stem[-3:])
    model = glb.Model(path,"markedPropertyRemodel")
    if model.remodeled:
        continue
    if number in (2,3,4):
        separate_ground_faces(model,0,{2:0,3:.003,4:0}[number])
        model.save()
    elif number==6:
        separate_ground_faces(model,1,0)
        recolor(model,outside)
        model.save()
    elif number==28:
        architecture(model,.11)
    elif 6<=number<=20:
        if recolor(model,outside):
            model.save()
    elif 29<=number<=34:
        if recolor(model,inside):
            model.save()
