# python arte/3d/hacer.py [escena ...]   Calcula los renders que falten y deja imágenes y video listos en src/.
# Sin nombres hace todo. Para rehacer algo, borrá su archivo de arte/3d/salida y volvé a correrlo.
import os,sys,subprocess
M=os.path.dirname(os.path.abspath(__file__)).replace('\\','/'); S=M+'/salida'; SRC=M+'/../../src'; solo=set(sys.argv[1:]); MUNDOS=('lumus','qburguer','carmencita','moonflower','auren')
for d in ('final','seg','carr'): os.makedirs(f'{S}/{d}',exist_ok=True)
def corre(nombre,archivos,guion,*a):
    if solo and nombre not in solo: return
    if all(os.path.exists(f'{S}/{x}') for x in archivos): return print('ya estaba',nombre)
    print('calculando',nombre,flush=True); subprocess.run([sys.executable,f'{M}/{guion}',M,*map(str,a)],check=True)
for e in MUNDOS: corre(e,[f'final/{e}-h.png',f'final/{e}-v.png'],'corre.py',e,f'{S}/final/{e}',80,.35,'h=2400x1350','v=1080x1920')
corre('multitud',['final/multitud.png'],'corre.py','multitud',f'{S}/final/multitud',80,0,'h=2400x1350')
corre('estudio',[f'final/estudio-{k}.png' for k in 'abcd'],'corre.py','estudio',f'{S}/final/estudio',80,.35,*[f'{k}=1200x900' for k in 'abcd'])
corre('lupa',['final/lupa.png'],'corre.py','lupa',f'{S}/final/lupa',80,0,'h=1600x1200')
for e in (*MUNDOS,'nebulatte'): corre(f'retrato-{e}',[f'final/retrato-{e}.png'],'corre.py',f'retrato:{e}',f'{S}/final/retrato-{e}',64,.35,'h=1800x1300')
corre('mirada',[f'seg/s-{j}-{i}.png' for j in range(5) for i in range(9)],'seguir.py',f'{S}/seg',480,560,9,5,20)
for e in (*MUNDOS,'estudio'): corre(f'carrete-{e}',[f'carr/{e}-{k:02d}.png' for k in range(24)],'carrete.py',e,f'{S}/carr',1280,720,18,24)
if not solo:
    subprocess.run([sys.executable,f'{M}/arma.py',S,f'{SRC}/images'],check=True); os.makedirs(f'{SRC}/videos',exist_ok=True)
    subprocess.run([sys.executable,f'{M}/arma_video.py',f'{S}/carr',f'{SRC}/videos/carrete.mp4'],check=True)
