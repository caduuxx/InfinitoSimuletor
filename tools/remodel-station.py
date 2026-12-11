"""Refresh the station's facade, interiors and office furniture."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import sys

spec = spec_from_file_location("lantern_glb", Path(__file__).with_name("remodel-whitlock.py"))
glb = module_from_spec(spec)
spec.loader.exec_module(glb)


def architecture(model):
    model.finish(0,"Tijolo escuro da delegacia",(.68,.70,.71),"brick")
    model.finish(1,"Concreto aparente",(.47,.49,.48))
    model.finish(3,"Reboco claro",(.74,.78,.77))
    model.finish(4,"Portas de madeira escura",(.65,.58,.49),"wood")
    base = model.material("Rodapé de borracha",(.19,.22,.23))
    panel = model.material("Lambril azul petróleo",(.22,.34,.37))
    rail = model.material("Friso acetinado",(.36,.43,.44))
    stone = model.material("Peitoris e cornijas",(.82,.82,.78),"stone")
    for material, (x0,y0,z0), (x1,y1,z1) in model.parts():
        if material not in (0,3):
            continue
        dx,dz = x1-x0,z1-z0
        if max(dx,dz)<.45 or min(dx,dz)>.65:
            continue

        def band(bottom,top,depth,finish):
            xp,zp = (0,depth) if dx>dz else (depth,0)
            model.box(finish,(x0-xp,bottom,z0-zp),(x1+xp,top,z1+zp))

        if 3.35<y1<3.45:
            band(y1-.045,y1+.028,.033,stone if material==0 else rail)
        if abs(y0)<.03 and material==0 and .87<y1<.93:
            band(y1-.039,y1+.035,.060,stone)
        if abs(y0)<.03 and material==3 and y1>1.4:
            band(.135,1.02,.012,panel)
            band(.12,.232,.024,base)
            band(.99,1.048,.027,rail)
    model.save("Peitoris, rodapés e lambris da delegacia")


def desk(model):
    model.finish(0,"Tampo de madeira laminada",(.73,.67,.59),"wood")
    model.finish(1,"Estrutura grafite",(.24,.28,.29))
    edge = model.material("Perfil do tampo",(.29,.34,.35))
    for material, (x0,y0,z0), (x1,y1,z1) in model.parts():
        if material==0 and .70<y0<.74 and .75<y1<.79:
            model.box(edge,(x0,y0-.032,z0),(x1,y0+.008,z1))
    model.save("Perfis das mesas de trabalho")


for path in sorted(Path(sys.argv[1]).glob("map04-*.glb")):
    number = int(path.stem[-3:])
    model = glb.Model(path,"stationRemodel")
    if model.remodeled:
        continue
    if number==1:
        model.finish(1,"Calçada em placas de concreto",(.78,.83,.83),"stone")
        model.save()
    elif number==2:
        model.finish(0,"Piso mineral cinza",(.81,.85,.85),"stone")
        model.finish(1,"Lajotas do atendimento",(.90,.91,.88),"stone")
        model.finish(2,"Vinílico azul acinzentado",(.49,.59,.61))
        model.save()
    elif number==3:
        architecture(model)
    elif 4<=number<=11:
        model.finish(0,"Estofado azul petróleo",(.22,.34,.38))
        model.finish(1,"Estrutura de aço",(.28,.31,.32))
        model.save()
    elif 12<=number<=18:
        desk(model)
