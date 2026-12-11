"""Refresh the pump house and lower landing without changing their routes."""
from importlib.util import module_from_spec, spec_from_file_location
from io import BytesIO
from pathlib import Path
from random import Random
import sys

from PIL import Image

spec = spec_from_file_location("lantern_glb", Path(__file__).with_name("remodel-whitlock.py"))
glb = module_from_spec(spec)
spec.loader.exec_module(glb)


def mineral_texture(seed, palette, grain):
    random = Random(seed)
    size = 256
    image = Image.new("RGB",(size,size))
    field = Image.frombytes("L",(24,24),bytes(random.randrange(256) for _ in range(24*24)))
    field = field.resize((size,size),Image.Resampling.BICUBIC)
    pixels = []
    for shade in field.getdata():
        delta = (shade-128)*.26+random.uniform(-grain,grain)
        pixels.append(tuple(max(0,min(255,int(channel+delta))) for channel in palette))
    image.putdata(pixels)
    output = BytesIO()
    image.save(output,format="PNG")
    return output.getvalue()


glb.TEXTURES["pump_concrete"] = mineral_texture(62,(154,152,144),12)
glb.TEXTURES["wet_rock"] = mineral_texture(14,(129,131,122),16)
glb.TEXTURES["oxidized_metal"] = mineral_texture(43,(143,120,94),9)
concrete = ("Concreto gasto da casa de bombas",(.87,.87,.85),"pump_concrete")
rock = ("Rocha úmida do primeiro patamar",(.83,.84,.81),"wet_rock")
wood = ("Madeira antiga do passadiço",(.79,.69,.60),"wood")
metal = ("Metal oxidado das bombas",(.84,.82,.77),"oxidized_metal")


def recolor(model, finishes):
    changed = False
    for index, material in enumerate(model.doc["materials"]):
        color = material["pbrMetallicRoughness"].get("baseColorFactor",[1,1,1,1])
        choice = finishes.get(tuple(round(value,2) for value in color[:3]))
        if color[3]==1 and choice:
            model.finish(index,*choice)
            changed = True
    return changed


def bridge(model):
    model.finish(0,*rock)
    model.finish(1,*rock)
    model.finish(2,*wood)
    seams = model.material("Juntas entre as tábuas",(.22,.17,.12))
    for material,(x0,y0,z0),(x1,y1,z1) in model.parts():
        if material!=2 or not (1.3<x1-x0<1.6 and 2.5<z1-z0<3):
            continue
        position = z0+.23
        while position<z1-.10:
            model.box(seams,(x0+.015,y1-.001,position),(x1-.015,y1+.002,position+.012))
            position += .23
    model.save("Juntas do passadiço sobre a água")


for path in sorted(Path(sys.argv[1]).glob("map12-*.glb")):
    number = int(path.stem[-3:])
    model = glb.Model(path,"pumpHouseRemodel")
    if model.remodeled:
        continue
    if number==502:
        model.finish(0,"Piso mineral do patamar",(.88,.84,.77),"pump_concrete")
        model.finish(2,*rock)
        model.save()
    elif number==503:
        bridge(model)
    elif 504<=number<=512:
        if recolor(model,{(.48,.45,.42):rock,(.48,.42,.35):rock,
                          (.42,.39,.35):concrete,(.42,.29,.16):wood}):
            model.save()
    elif number==513:
        if recolor(model,{(.42,.44,.46):metal,(.42,.44,.47):metal,
                          (.42,.39,.35):concrete,(.54,.42,.23):wood}):
            model.save()
    elif 2<=number<=9:
        if recolor(model,{(.54,.54,.52):concrete,(.48,.45,.41):concrete,
                          (.42,.42,.38):concrete,(.48,.48,.45):rock,
                          (.29,.42,.48):metal,(.54,.58,.60):metal,
                          (.35,.27,.19):wood,(.35,.29,.22):wood,
                          (.42,.29,.16):wood}):
            model.save()
