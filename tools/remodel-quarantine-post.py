"""Update the quarantine checkpoint's booth, paving and work surfaces."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import sys

spec = spec_from_file_location("lantern_glb", Path(__file__).with_name("remodel-whitlock.py"))
glb = module_from_spec(spec)
spec.loader.exec_module(glb)


def booth(model):
    model.finish(0,"Chapa galvanizada do posto",(.64,.71,.69))
    model.finish(1,"Arremates em grafite",(.24,.29,.29))
    model.finish(2,"Porta de madeira pintada",(.50,.55,.49),"wood")
    panel = model.material("Painel inferior verde acinzentado",(.29,.39,.35))
    frame = model.material("Perfis da cabine",(.36,.42,.40))
    for material,(x0,y0,z0),(x1,y1,z1) in model.parts():
        if material!=0:
            continue
        dx,dz=x1-x0,z1-z0
        length=max(dx,dz)
        if length<.40 or min(dx,dz)>.65:
            continue

        def band(bottom,top,depth,finish,start=0,end=None):
            end=length if end is None else end
            if dx>dz:
                low,high=(x0+start,bottom,z0-depth),(x0+end,top,z1+depth)
            else:
                low,high=(x0-depth,bottom,z0+start),(x1+depth,top,z0+end)
            model.box(finish,low,high)

        if 2.45<y1<2.55:
            band(y1-.06,y1+.034,.035,frame)
        if abs(y0)<.03 and y1>1.2:
            band(.15,.87,.012,panel,.02,length-.02)
            band(.84,.91,.025,frame)
            count=max(1,round(length/.48))
            for index in range(1,count):
                x=length*index/count
                band(.17,.84,.021,frame,x-.013,x+.013)
    model.save("Painéis e perfis da cabine")


for path in sorted(Path(sys.argv[1]).glob("map09-*.glb")):
    number=int(path.stem[-3:])
    model=glb.Model(path,"quarantinePostRemodel")
    if model.remodeled:
        continue
    if number==2:
        model.finish(0,"Piso da cabine em madeira",(.78,.73,.64),"wood")
        model.finish(1,"Limiar em concreto",(.75,.77,.73),"stone")
        model.save()
    elif number==3:
        booth(model)
    elif 4<=number<=12 or number==22:
        changed=False
        paving={(.42,.42,.38),(.56,.53,.48),(.48,.48,.45)}
        timber={(.42,.35,.28),(.48,.42,.35),(.54,.35,.23),(.29,.18,.11)}
        for index,material in enumerate(model.doc["materials"]):
            rgba=material["pbrMetallicRoughness"].get("baseColorFactor",[1,1,1,1])
            if rgba[3]!=1:
                continue
            color=tuple(round(value,2) for value in rgba[:3])
            if color in paving:
                model.finish(index,"Concreto das áreas externas",(.85,.84,.79),"stone")
                changed=True
            elif color in timber:
                model.finish(index,"Madeira de serviço",(.74,.65,.54),"wood")
                changed=True
        if changed:
            model.save()
