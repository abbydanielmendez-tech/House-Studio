# arma_video.py <carpeta de cuadros> <salida.mp4>   Une los cuadros a 12 por segundo. Empieza en lumus-06 (igual al póster) y termina en lumus-05: la vuelta no se nota.
import bpy,sys,os,struct
CAR,SAL=sys.argv[1],sys.argv[2]
orden=[('lumus',k) for k in range(6,24)]+[(e,k) for e in('qburguer','carmencita','moonflower','auren','estudio') for k in range(24)]+[('lumus',k) for k in range(6)]
rut=['%s-%02d.png'%o for o in orden]; falta=[r for r in rut if not os.path.exists(f'{CAR}/{r}')]
if falta: raise SystemExit(f'faltan {len(falta)} cuadros: {falta[:4]}')
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; r=s.render; r.resolution_x,r.resolution_y,r.resolution_percentage,r.fps=1280,720,100,12
s.view_settings.view_transform='Standard'; s.sequence_editor_create(); q=s.sequence_editor; q=q.strips if hasattr(q,'strips') else q.sequences
t=q.new_image('carrete',f'{CAR}/{rut[0]}',1,1); [t.elements.append(x) for x in rut[1:]]
s.frame_start,s.frame_end=1,len(rut); t.frame_final_duration=len(rut); r.use_sequencer=True
if hasattr(r.image_settings,'media_type'): r.image_settings.media_type='VIDEO'
r.image_settings.file_format='FFMPEG'; f=r.ffmpeg; f.format='MPEG4'; f.codec='H264'; f.constant_rate_factor='MEDIUM'; f.ffmpeg_preset='BEST'; f.gopsize=24; f.audio_codec='NONE'
tmp=SAL+'.tmp.mp4'; r.filepath=tmp; r.use_file_extension=False; bpy.ops.render.render(animation=True)
# El índice va al principio para que el navegador empiece a reproducir sin bajar todo.
b=open(tmp,'rb').read(); cajas=[]; i=0
while i<len(b):
    n,c=struct.unpack('>I4s',b[i:i+8])
    if n==1: n=struct.unpack('>Q',b[i+8:i+16])[0]
    if n==0: n=len(b)-i
    cajas.append((c,i,n)); i+=n
nom=[c for c,_,_ in cajas]
if nom.index(b'moov')>nom.index(b'mdat'):
    _,a,n=next(x for x in cajas if x[0]==b'moov'); m=bytearray(b[a:a+n])
    def corre(de,a_):
        p=de
        while p<a_:
            k,c=struct.unpack('>I4s',m[p:p+8])
            if c in(b'trak',b'mdia',b'minf',b'stbl'): corre(p+8,p+k)
            elif c in(b'stco',b'co64'):
                fm,t_=('>I',4) if c==b'stco' else ('>Q',8)
                for j in range(struct.unpack('>I',m[p+12:p+16])[0]): o=p+16+j*t_; m[o:o+t_]=struct.pack(fm,struct.unpack(fm,m[o:o+t_])[0]+n)
            p+=k
    corre(8,n); fin=b''
    for c,x,k in cajas:
        if c==b'moov': continue
        if c==b'mdat' and bytes(m) not in fin: fin+=bytes(m)
        fin+=b[x:x+k]
    b=fin
open(SAL,'wb').write(b); os.remove(tmp); print('listo',SAL,round(len(b)/1024),'KB',len(rut)/12,'s',[c.decode() for c in nom])
