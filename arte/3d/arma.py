# arma.py <carpeta de renders> <src/images>   Convierte los renders a WebP. Lo llama hacer.py.
import os,sys,glob
from PIL import Image
M,D=sys.argv[1],sys.argv[2]
os.makedirs(f'{D}/mundos',exist_ok=True); os.makedirs(f'{D}/mono',exist_ok=True)
def busca(n,*alt):
    f=f'{M}/final/{n}.png'
    if os.path.exists(f):
        try: i=Image.open(f); i.load(); return i.convert('RGB')
        except Exception: pass
    raise SystemExit('falta '+f)
def pon(i,w,h,dest,q=82):
    if i.size!=(w,h):
        k=max(w/i.width,h/i.height); i=i.resize((round(i.width*k),round(i.height*k)),Image.LANCZOS); x=(i.width-w)//2; y=(i.height-h)//2; i=i.crop((x,y,x+w,y+h))
    i.save(f'{D}/{dest}.webp',quality=q,method=6)
for e in ('lumus','qburguer','carmencita','moonflower','auren'):
    h=busca(f'{e}-h',f'p-{e}-h'); pon(h,2400,1350,f'mundos/{e}-h'); pon(h,1400,788,f'mundos/{e}-h-1400',80)
    v=busca(f'{e}-v',f'p-{e}-v'); pon(v,1080,1920,f'mundos/{e}-v'); pon(v,720,1280,f'mundos/{e}-v-720',80)
for e in ('lumus','qburguer','carmencita','moonflower','auren','nebulatte'): pon(busca(f'retrato-{e}',f't-{e}'),1800,1300,f'mundos/retrato-{e}')
gris=lambda i:i.convert('L').convert('RGB')
m=gris(busca('multitud','b-multitud')); pon(m,2400,1350,'mono/multitud',80); pon(m,1400,788,'mono/multitud-1400',78)
for l in 'abcd': pon(busca(f'estudio-{l}',f'z-estudio-{l}',f'y-estudio-{l}',f'q-estudio-{l}'),1200,900,f'mono/estudio-{l}')
pon(gris(busca('lupa','b-lupa')),1600,1200,'mono/lupa')
seg=sorted(glob.glob(f'{M}/seg/s-*.png'))
if len(seg)==45:
    h=Image.new('RGB',(480*9,560*5))
    for f in seg:
        _,a,b=os.path.basename(f)[:-4].split('-'); h.paste(Image.open(f).convert('RGB').resize((480,560)),(int(b)*480,int(a)*560))
    h.save(f'{D}/mono/mirada.webp',quality=80,method=6); h.resize((240*9,280*5),Image.LANCZOS).save(f'{D}/mono/mirada-chica.webp',quality=80,method=6)
else: raise SystemExit(f'faltan miradas: {len(seg)} de 45')
pon(Image.open(f'{M}/carr/lumus-06.png').convert('RGB'),1280,720,'mono/carrete'); print('imágenes listas en',D)
