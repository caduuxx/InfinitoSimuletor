"""Rebuild the finishes of Lantern Hollow Library and its apartment."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import sys

spec = spec_from_file_location("whitlock_glb", Path(__file__).with_name("remodel-whitlock.py"))
glb = module_from_spec(spec)
spec.loader.exec_module(glb)

WOOD = (.72,.59,.47)
BURGUNDY = (.34,.19,.20)
BOOK_COLORS = {
    (.63,.25,.25),(.79,.65,.29),(.23,.35,.54),(.42,.29,.48),(.29,.48,.29)
}


def architecture(model, floor):
    model.finish(0,"Tijolo antigo da biblioteca",(.77,.72,.68),"brick")
    model.finish(1,"Arenito da fachada",(.55,.49,.41))
    model.finish(3,"Reboco marfim",(.77,.72,.63))
    model.finish(4,"Portas de nogueira",(.64,.52,.43),"wood")
    stone = model.material("Peitoris de arenito",(.87,.80,.67),"stone")
    rail = model.material("Frisos e rodapés de nogueira",WOOD,"wood")
    panel = model.material("Lambril vinho",BURGUNDY)
    moulding = model.material("Moldura do lambril",(.44,.25,.23))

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
    model.save("Arremates da biblioteca")


def furniture(model):
    parts = list(model.parts())
    if not parts:
        return
    book_ids = set()
    altered = False
    for index,material in enumerate(model.doc["materials"]):
        pbr = material["pbrMetallicRoughness"]
        rgba = pbr.get("baseColorFactor",[1,1,1,1])
        if rgba[3] != 1:
            continue
        r,g,b = rgb = tuple(round(x,2) for x in rgba[:3])
        if rgb in BOOK_COLORS:
            book_ids.add(index)
            model.finish(index,"Lombada de tecido",(r*.84,g*.83,b*.80))
            altered = True
        elif rgb in {(.42,.26,.15),(.54,.35,.23),(.35,.23,.13),(.29,.18,.11)}:
            model.finish(index,"Nogueira encerada",(.80,.68,.55),"wood")
            altered = True
    if not altered:
        return
    books = [(lo,hi) for material,lo,hi in parts if material in book_ids and
             .14 < hi[1]-lo[1] < .67 and min(hi[0]-lo[0],hi[2]-lo[2]) < .19]
    if books:
        gilt = model.material("Filetes dourados nas lombadas",(.60,.43,.23))
        for (x0,y0,z0),(x1,y1,z1) in books:
            axis_x = x1-x0 > z1-z0
            y = y1-(y1-y0)*.24
            edge = .003
            lo = (x0-(0 if axis_x else edge),y,z0-(edge if axis_x else 0))
            hi = (x1+(0 if axis_x else edge),y+.012,z1+(edge if axis_x else 0))
            model.box(gilt,lo,hi)
    model.save("Filetes das lombadas")


for path in sorted(Path(sys.argv[1]).glob("map03-*.glb")):
    number = int(path.stem[-3:])
    model = glb.Model(path,"lanternLibraryRemodel")
    if model.remodeled:
        continue
    if number in (3,502):
        architecture(model,.31 if number==502 else .11)
    elif number in (2,501):
        model.finish(0,"Assoalho de nogueira",(.86,.75,.66),"wood")
        if number==2:
            model.finish(1,"Piso de pedra do saguão",(.86,.83,.75),"stone")
            model.finish(3,"Piso de madeira das salas",(.80,.69,.59),"wood")
        else:
            model.finish(1,"Ladrilho do apartamento",(.90,.87,.82),"stone")
            model.finish(2,"Parquet do apartamento",(.86,.75,.63),"wood")
        model.save()
    elif number==1:
        model.finish(1,"Calçada em placas de ardósia",(.81,.82,.80),"stone")
        model.save()
    elif 15<=number<=58 or 506<=number<=509:
        furniture(model)
