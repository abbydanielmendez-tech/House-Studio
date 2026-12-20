# carrete.py <carpeta> <escena> <salida> <w> <h> <muestras> <cuadros> [solo: lista de cuadros]   12 cuadros por segundo, como stop motion
import sys; IMG=sys.argv[1]+'/../../src/images/Lumus.png'; exec(open(sys.argv[1]+'/escenas.py',encoding='utf8').read())
e,sal,W,H,mu,N=sys.argv[2],sys.argv[3],*map(int,sys.argv[4:8]); sol=[int(x) for x in sys.argv[8].split(',')] if len(sys.argv)>8 else range(N); limpia(); globals()[e](''); bpy.context.view_layer.update()
raiz=bpy.data.objects.new('raiz',None); bpy.context.collection.objects.link(raiz); gotas_=[]
for o in list(bpy.data.objects):
    if o.parent is None and o is not raiz and o.type in('MESH','EMPTY','CURVE') and o.name.split('.')[0] not in('ciclo','refl','mesa','pata','teclado','te'):
        w=o.matrix_world.copy(); o.parent=raiz; o.matrix_world=w
        if o.type=='MESH' and o.data.materials and o.data.materials[0].name.startswith('gota'): gotas_.append((o,w.copy()))
bpy.context.view_layer.update(); cab=bpy.data.objects['cabeza']; B=cab.matrix_world.copy(); pv=B@Vector((0,.1,-.95)); past=OBJ.get('pastel'); Bp=past.matrix_world.copy() if past else None; flo=[(o,o.matrix_world.copy()) for o in bpy.data.objects if o.name.startswith('petalos') and False]
def gira(p,x,y,z): return Matrix.Translation(p)@Euler((x,y,z)).to_matrix().to_4x4()@Matrix.Translation(-p)
sn=lambda t,f=1,a=0: math.sin((t*f+a)*2*math.pi)
for k in sol:
    t=k/N; pos,mira,l=CAM['b' if e=='estudio' else 'h']; pos=Vector(pos); mira=Vector(mira); raiz.matrix_world=Matrix.Identity(4); hx=hy=hz=0
    if e=='lumus': s=abs(sn(t,1)); raiz.matrix_world=Matrix.Translation((.15*sn(t,1),0,-.55+1.05*s))@gira(Vector((.2,0,-2)),0,.17*sn(t,1),.10*sn(t,1,.25)); hy=-.16*sn(t,1,.1); hz=.22*sn(t,1,.3); pos+=Vector((0,2.5*t,0))
    if e=='qburguer': hx=.13*max(0,sn(t,2)); hz=.30*sn(t,1); pos=Vector((pos.x-5+10*t,pos.y+.8,pos.z+1.2*(1-t)))
    if e=='carmencita': hy=.16*sn(t,1); hz=.18*sn(t,1,.2); past.matrix_world=Bp@Euler((0,0,t*2*math.pi)).to_matrix().to_4x4(); pos+=Vector((1.6*sn(t,.5)-.8,1.6*t,0))
    if e=='moonflower': raiz.matrix_world=gira(Vector((.2,0,4.5)),0,.085*sn(t,1),0); hy=-.10*sn(t,1,.1); hx=.05*sn(t,3)
    if e=='auren':
        hy=.05*sn(t,1); pos+=Vector((-2.2+3.6*t,0,.3*t))
        for o,w in gotas_: d=w.translation-Vector((-1.80,-1.40,.02)); f=.15+((d.length/2.6+t*1.0)%1.0)*1.15; o.matrix_world=Matrix.Translation(Vector((-1.80,-1.40,.02))+d.normalized()*f*2.2+Vector((0,0,.0)))@Matrix.Scale(w.to_scale().x,4)
    if e=='estudio': hz=-.95*(0 if t<.45 else min(1,(t-.45)*5)); hx=.03*sn(t,4); pos+=Vector((-1.5*t,2.6*t,0)); mira+=Vector((-.35*t,0,.35*t))
    cab.matrix_world=raiz.matrix_world@gira(pv,hx,hy,hz)@B; camara(tuple(pos),tuple(mira),l); render('%s/%s-%02d.png'%(sal,e,k),W,H,mu,exp=.35)
