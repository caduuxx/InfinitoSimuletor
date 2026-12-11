"""Update the Willow Inn with painted joinery, pine floors and room finishes."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import sys

spec = spec_from_file_location("lantern_glb", Path(__file__).with_name("remodel-whitlock.py"))
glb = module_from_spec(spec)
spec.loader.exec_module(glb)


def finish_walls(model):
    model.finish(0,"Reboco creme da pousada",(.93,.87,.75))
    model.finish(1,"Batentes pintados",(.26,.38,.32))
    model.finish(4,"Portas de pinho escurecido",(.67,.55,.43),"wood")
    base = model.material("Rodapé de pinho",(.62,.49,.35),"wood")
    panel = model.material("Lambril verde-salgueiro",(.33,.46,.39))
    cap = model.material("Friso e arremate pintados",(.48,.56,.45))
    for material,(x0,y0,z0),(x1,y1,z1) in model.parts():
        if material != 0:
            continue
        dx,dz = x1-x0,z1-z0
        length = max(dx,dz)
        if length<.5 or min(dx,dz)>.65:
            continue

        def band(bottom,top,depth,finish,start=0,end=None):
            end = length if end is None else end
            if dx>dz:
                low,high = (x0+start,bottom,z0-depth),(x0+end,top,z1+depth)
            else:
                low,high = (x0-depth,bottom,z0+start),(x1+depth,top,z0+end)
            model.box(finish,low,high)

        if 2.45<y1<2.55:
            band(y1-.045,y1+.026,.025,cap)
        if abs(y0)<.03 and y1>1.40:
            band(.145,.86,.010,panel,.02,length-.02)
            band(.12,.225,.024,base)
            band(.84,.915,.026,cap)
            cells = max(1,round(length/.93))
            for i in range(1,cells):
                point = length*i/cells
                band(.225,.84,.017,cap,point-.013,point+.013)
    model.save("Rodapés, lambris e frisos da pousada")


for path in sorted(Path(sys.argv[1]).glob("map07-*.glb")):
    number = int(path.stem[-3:])
    model = glb.Model(path,"willowInnRemodel")
    if model.remodeled:
        continue
    if number==2:
        model.finish(0,"Assoalho de pinho",(.88,.77,.63),"wood")
        model.finish(1,"Madeira da recepção",(.80,.67,.55),"wood")
        model.finish(2,"Madeira dos quartos",(.89,.80,.68),"wood")
        model.finish(3,"Cerâmica verde acinzentada",(.61,.72,.66),"stone")
        model.finish(4,"Ladrilho claro",(.87,.89,.86),"stone")
        model.save()
    elif number==3:
        finish_walls(model)
    elif number==4:
        model.finish(3,"Lajes de acesso da pousada",(.82,.82,.79),"stone")
        model.save()
    elif 18<=number<=25:
        changed = False
        wood = {(.35,.23,.13),(.42,.26,.15),(.42,.23,.13),(.48,.30,.17),
                (.54,.35,.23),(.29,.23,.17),(.48,.35,.26)}
        linens = {(.95,.95,.94),(.95,.95,.93),(.85,.82,.75)}
        for i,material in enumerate(model.doc["materials"]):
            value = material["pbrMetallicRoughness"].get("baseColorFactor",[1,1,1,1])
            color = tuple(round(x,2) for x in value[:3])
            if value[3]!=1:
                continue
            if color in wood:
                model.finish(i,"Pinho envernizado",(.81,.70,.56),"wood")
                changed = True
            elif color in linens:
                palette = (.78,.82,.75) if color[0]>.9 else (.44,.56,.49)
                model.finish(i,"Roupa de cama da pousada",palette,roughness=.93)
                changed = True
        if changed:
            model.save()
