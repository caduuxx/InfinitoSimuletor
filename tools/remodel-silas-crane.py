"""Remodel Silas Crane’s house with weathered timber and stone."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import sys

spec = spec_from_file_location("whitlock_glb", Path(__file__).with_name("remodel-whitlock.py"))
glb = module_from_spec(spec)
spec.loader.exec_module(glb)

WOOD = (.62,.48,.37)
SAGE = (.43,.34,.27)


def architecture(model, floor):
    model.finish(0,"Tábuas envelhecidas da fachada",(.75,.66,.56),"wood")
    model.finish(1,"Arenito da fachada",(.55,.49,.41))
    model.finish(3,"Reboco envelhecido",(.76,.70,.61))
    model.finish(4,"Portas de carvalho",(.55,.46,.36),"wood")
    stone = model.material("Peitoris de arenito",(.75,.72,.68),"stone")
    rail = model.material("Frisos e rodapés de carvalho",WOOD,"wood")
    panel = model.material("Lambril marrom",SAGE)
    moulding = model.material("Moldura do lambril",(.50,.42,.34))

    for material,(x0,y0,z0),(x1,y1,z1) in model.parts():
        if material not in (0,3):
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
            band(y1-.05,y1+.035,.033,stone if material==0 else rail)
        if material==0 and abs(y0)<.03:
            band(floor+.015,floor+.14,.026,stone)
            if .87<y1<.93:
                band(y1-.033,y1+.041,.06,stone)
        if material==3 and abs(y0)<.03 and y1>1.4:
            band(floor+.035,1.00,.010,panel,.02,width-.02)
            band(floor+.025,floor+.135,.025,rail)
            band(.98,1.055,.028,rail)
            cells = max(1,round(width/.91))
            for i in range(1,cells):
                x = width*i/cells
                band(floor+.14,.98,.017,moulding,x-.018,x+.018)
    model.save("Arremates da casa")


for path in sorted(Path(sys.argv[1]).glob("map08-*.glb")):
    number = int(path.stem[-3:])
    model = glb.Model(path,"silasCraneRemodel")
    if model.remodeled:
        continue
    if number==2:
        model.finish(0,"Assoalho envelhecido",(.83,.72,.59),"wood")
        model.finish(1,"Lajotas da cozinha",(.84,.81,.73),"stone")
        model.finish(2,"Tábuas dos quartos",(.74,.65,.53),"wood")
        model.finish(3,"Cerâmica terracota",(.85,.65,.54),"stone")
        model.save()
    elif number==3:
        architecture(model,.11)
    elif 4<=number<=12:
        changed = False
        for i, material in enumerate(model.doc["materials"]):
            rgba = material["pbrMetallicRoughness"].get("baseColorFactor",[1,1,1,1])
            color = tuple(round(v,2) for v in rgba[:3])
            if rgba[3]!=1:
                continue
            if color in {(.48,.42,.35),(.42,.35,.28)}:
                model.finish(i,"Madeira gasta da varanda",(.76,.67,.56),"wood")
                changed = True
            elif color in {(.56,.53,.48),(.54,.52,.47)}:
                model.finish(i,"Pedra do acesso",(.80,.78,.73),"stone")
                changed = True
        if changed:
            model.save()
    elif 22<=number<=34:
        woods = {(.48,.30,.17),(.35,.23,.13),(.54,.35,.23),(.29,.18,.11),
                 (.42,.26,.15),(.42,.29,.20),(.48,.29,.20),(.29,.23,.16)}
        for i, material in enumerate(model.doc["materials"]):
            rgba = material["pbrMetallicRoughness"].get("baseColorFactor",[1,1,1,1])
            if rgba[3]==1 and tuple(round(v,2) for v in rgba[:3]) in woods:
                model.finish(i,"Madeira antiga do mobiliário",(.72,.60,.47),"wood")
        if model.textures:
            model.save()
