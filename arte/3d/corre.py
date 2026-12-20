# corre.py <carpeta> <escena[:variante]> <salida sin .png> <muestras> <exp> cam=WxH [cam=WxH ...]
import sys; IMG=sys.argv[1]+'/../../src/images/Lumus.png'; exec(open(sys.argv[1]+'/escenas.py',encoding='utf8').read())
n,_,v=sys.argv[2].partition(':'); limpia(); globals()[n](v)
for a in sys.argv[6:]:
    k,_,d=a.partition('='); w,h=map(int,d.split('x'))
    if CAM.get(k): camara(*CAM[k])
    if 'refl' in OBJ: OBJ['refl'].hide_render=k!='d'
    render(sys.argv[3]+('-'+k if len(sys.argv)>7 else '')+'.png',w,h,int(sys.argv[4]),exp=float(sys.argv[5]))
