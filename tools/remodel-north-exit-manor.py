"""Remodel both stories and the porch of the North Exit manor."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import sys

spec = spec_from_file_location("whitlock_glb", Path(__file__).with_name("remodel-whitlock.py"))
glb = module_from_spec(spec)
spec.loader.exec_module(glb)

WOOD = (.68,.53,.38)
BURGUNDY = (.33,.21,.18)


def architecture(model, floor):
    model.finish(0,"Tábuas envelhecidas do casarão",(.75,.69,.59),"wood")
    model.finish(1,"Cantaria da fachada",(.55,.49,.41))
    model.finish(3,"Reboco marfim",(.78,.71,.59))
    model.finish(4,"Portas de nogueira",(.64,.52,.43),"wood")
    stone = model.material("Peitoris de arenito",(.87,.80,.67),"stone")
    rail = model.material("Frisos e rodapés de nogueira",WOOD,"wood")
    panel = model.material("Lambril castanho",BURGUNDY)
    moulding = model.material("Moldura do lambril",(.46,.31,.25))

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
    model.save("Cornijas, peitoris e lambris do casarão")


def recolor(model, finishes):
    changed = False
    for index, material in enumerate(model.doc["materials"]):
        rgba = material["pbrMetallicRoughness"].get("baseColorFactor",[1,1,1,1])
        choice = finishes.get(tuple(round(value,2) for value in rgba[:3]))
        if rgba[3]==1 and choice:
            model.finish(index,*choice)
            changed = True
    return changed


weathered_wood = ("Madeira envelhecida",(.74,.64,.53),"wood")
walnut = ("Nogueira do mobiliário",(.76,.64,.50),"wood")
stone = ("Pedra do acesso",(.79,.77,.72),"stone")
outside = {rgb:weathered_wood for rgb in {(.42,.35,.25),(.35,.29,.23),(.42,.35,.29),(.48,.42,.35)}}
outside.update({(.56,.53,.48):stone,(.54,.52,.47):stone})
inside = {rgb:walnut for rgb in {(.48,.30,.17),(.35,.23,.13),(.54,.35,.23),(.29,.18,.11),
                                 (.42,.26,.15),(.42,.29,.20),(.48,.38,.28),(.48,.42,.35)}}

for path in sorted(Path(sys.argv[1]).glob("map10-*.glb")):
    number = int(path.stem[-3:])
    model = glb.Model(path,"northExitManorRemodel")
    if model.remodeled:
        continue
    if number in (16,501):
        recolor(model,{(.42,.29,.20):("Assoalho restaurado",(.82,.70,.58),"wood"),
                       (.35,.29,.23):weathered_wood,
                       (.48,.42,.35):("Tábuas do corredor",(.79,.71,.60),"wood")})
        architecture(model,.11)
    elif 2<=number<=12 or number in (508,509):
        if recolor(model,outside):
            model.save()
    elif 18<=number<=24 or 502<=number<=507:
        if recolor(model,inside):
            model.save()
