"""Refresh the city hall's facade, interiors and furnishings."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import sys

spec = spec_from_file_location("lantern_glb", Path(__file__).with_name("remodel-whitlock.py"))
glb = module_from_spec(spec)
spec.loader.exec_module(glb)


def architecture(model):
    model.finish(0,"Tijolo escuro da prefeitura",(.80,.74,.66),"brick")
    model.finish(1,"Cantaria clara",(.55,.51,.43))
    model.finish(3,"Reboco claro",(.82,.78,.69))
    model.finish(4,"Portas de madeira escura",(.65,.58,.49),"wood")
    base = model.material("Rodapé em carvalho escuro",(.29,.22,.16),"wood")
    panel = model.material("Lambril verde institucional",(.25,.34,.29))
    rail = model.material("Friso em carvalho",(.54,.40,.28),"wood")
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
            length = max(dx,dz)
            divisions = max(1,round(length/.95))
            for i in range(1,divisions):
                position = i*length/divisions
                if dx>dz:
                    low,high=(x0+position-.016,.236,z0-.016),(x0+position+.016,.99,z1+.016)
                else:
                    low,high=(x0-.016,.236,z0+position-.016),(x1+.016,.99,z0+position+.016)
                model.box(rail,low,high)
    model.save("Peitoris, rodapés e lambris da prefeitura")


for path in sorted(Path(sys.argv[1]).glob("map05-*.glb")):
    number = int(path.stem[-3:])
    model = glb.Model(path,"cityHallRemodel")
    if model.remodeled:
        continue
    if number==1:
        model.finish(3,"Calçada em placas de pedra",(.78,.79,.78),"stone")
        model.finish(4,"Lajes da praça cívica",(.90,.85,.77),"stone")
        model.save()
    elif number==2:
        model.finish(0,"Assoalho de carvalho",(.84,.75,.65),"wood")
        model.finish(1,"Pedra do saguão",(.92,.88,.80),"stone")
        model.finish(3,"Madeira das salas",(.82,.73,.64),"wood")
        model.finish(5,"Lajes do acesso principal",(.84,.84,.80),"stone")
        model.save()
    elif number==3:
        architecture(model)
    elif 4<=number<=41:
        model.finish(0,"Estofado verde escuro",(.24,.34,.28))
        model.finish(1,"Estrutura grafite",(.25,.27,.25))
        model.save()
    elif 42<=number<=52:
        wood_shades = {(.42,.35,.28),(.48,.30,.17),(.35,.23,.13),(.54,.35,.23),(.78,.66,.47)}
        materials = model.doc["materials"]
        for index, material in enumerate(materials):
            color = material["pbrMetallicRoughness"].get("baseColorFactor",[1,1,1,1])
            if color[3]==1 and tuple(round(v,2) for v in color[:3]) in wood_shades:
                model.finish(index,"Carvalho do mobiliário",(.79,.67,.53),"wood")
        if model.textures:
            model.save()
