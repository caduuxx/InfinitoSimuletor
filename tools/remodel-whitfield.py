"""Remodel the Whitfield residence and its exterior finishes."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import sys

spec = spec_from_file_location("whitlock_glb", Path(__file__).with_name("remodel-whitlock.py"))
glb = module_from_spec(spec)
spec.loader.exec_module(glb)

WOOD = (.79,.66,.52)
SAGE = (.38,.49,.40)


def architecture(model, floor):
    model.finish(0,"Tijolo antigo da casa",(.89,.81,.74),"brick")
    model.finish(1,"Arenito da fachada",(.55,.49,.41))
    model.finish(3,"Reboco marfim",(.84,.79,.71))
    model.finish(4,"Portas de carvalho",(.64,.52,.43),"wood")
    stone = model.material("Peitoris de arenito",(.87,.80,.67),"stone")
    rail = model.material("Frisos e rodapés de carvalho",WOOD,"wood")
    panel = model.material("Lambril verde sálvia",SAGE)
    moulding = model.material("Moldura do lambril",(.47,.56,.46))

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

        if 3.35 < y1 < 3.45:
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


for path in sorted(Path(sys.argv[1]).glob("map06-*.glb")):
    number = int(path.stem[-3:])
    model = glb.Model(path,"whitfieldRemodel")
    if model.remodeled:
        continue
    if number==2:
        model.finish(0,"Assoalho de carvalho",(.90,.80,.68),"wood")
        model.finish(1,"Piso claro da entrada",(.94,.92,.85),"stone")
        model.finish(2,"Cerâmica verde suave",(.60,.73,.67),"stone")
        model.finish(3,"Pedra da área de serviço",(.84,.85,.82),"stone")
        model.finish(4,"Madeira dos quartos",(.86,.76,.66),"wood")
        model.finish(5,"Cerâmica terracota",(.89,.69,.56),"stone")
        model.save()
    elif number==3:
        architecture(model,.11)
    elif number in (4,6,7):
        shades = {(.42,.45,.48),(.54,.51,.47),(.54,.48,.41)}
        for i, material in enumerate(model.doc["materials"]):
            rgb = material["pbrMetallicRoughness"].get("baseColorFactor",[1,1,1,1])
            if rgb[3]==1 and tuple(round(x,2) for x in rgb[:3]) in shades:
                model.finish(i,"Pavimento externo de pedra",(.84,.82,.76),"stone")
        if model.textures:
            model.save()
    elif 20<=number<=35:
        shades = {(.42,.35,.25),(.54,.35,.23),(.48,.30,.17),(.35,.23,.13),
                  (.43,.27,.15),(.42,.23,.13),(.35,.18,.09),(.23,.12,.06)}
        for i, material in enumerate(model.doc["materials"]):
            rgb = material["pbrMetallicRoughness"].get("baseColorFactor",[1,1,1,1])
            if rgb[3]==1 and tuple(round(x,2) for x in rgb[:3]) in shades:
                model.finish(i,"Carvalho do mobiliário",(.81,.70,.57),"wood")
        if model.textures:
            model.save()
