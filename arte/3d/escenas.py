import sys; sys.path.insert(0,sys.argv[1]); from mono import *
R=lambda x,y,z:Euler((x,y,z)).to_matrix()
V=lambda *a:np.array(a,float)
def persona(M,p,cab={},mira=(0,-1,0),arriba=(0,0,1),manoI='abierta',manoD='abierta',palmaI=(0,-1,0),palmaD=(0,-1,0),dirI=None,dirD=None,puntaI=(-.2,-1,0),puntaD=(.2,-1,0),sueI=None,sueD=None,capucha=True,h=.026,zap=True,pants=True):
    q={k:v for k,v in p.items() if pants or k not in('pI','rI','tI','pD','rD','tD')}
    ob={}; cuerpo(M,q,h=h,capucha=capucha); eje=V(*p['pecho'])-V(*p['cadera']); eje/=np.linalg.norm(eje)
    c=cabeza(M,**cab); pon(c,V(*p.get('cabeza',V(*p['pecho'])+eje*1.72)),arriba,mira); ob['cabeza']=c
    for k,t,pal,di,esp in (('I',manoI,palmaI,dirI,False),('D',manoD,palmaD,dirD,True)):
        mu=V(*p['m'+k]); co=V(*p['c'+k]); d=V(*di) if di is not None else (mu-co)/np.linalg.norm(mu-co); m=mano(M,t,espejo=esp); pon(m,mu+d/np.linalg.norm(d)*.02,d,pal,1.12); ob['mano'+k]=m
    if zap and pants and 'tI' in p:
        for k,pu,su in (('I',puntaI,sueI),('D',puntaD,sueD)):
            z=zapato(M); t=V(*p['t'+k]); r=V(*p['r'+k]); ar=(r-t)/np.linalg.norm(r-t) if su is None else V(*su); pon(z,t-ar*.02,ar,pu,1.08); ob['pie'+k]=z
    return ob
OBJ={}
def a_boca(p,mira,arriba,d=(0,.50,.86),pal=(0,-1,0)):
    eje=V(*p['pecho'])-V(*p['cadera']); eje/=np.linalg.norm(eje); z=Vector(arriba).normalized(); f=Vector(mira); y=-(f-z*f.dot(z)).normalized(); x=y.cross(z); B=Matrix((x,y,z)).transposed()
    b=Vector(V(*p['pecho'])+eje*1.72)+B@Vector((0,-1.33,-.545)); u=(B@Vector(d)).normalized(); c=b-u*1.15; q=Vector(pal); q=(q-u*q.dot(u)).normalized(); return c,u,tuple(c-u*.26-q*.40)
def objeto(nom,fn,lo,hi,h,m): return volteada(malla(nom,fn,lo,hi,h,m))
def grupo(*os):
    g=bpy.data.objects.new('g',None); bpy.context.collection.objects.link(g)
    for o in os: o.parent=g
    return g
# ---------- objetos ----------
def pizza(C):
    # punta hacia -Z, cara hacia -Y
    q=mat('queso',tono(C,1.16,.80),rug=.28,esp=.5,coat=.35,sss=.15,bump=.1,esc=14); co=mat('corteza',tono(C,.78),rug=.75,bump=.5,esc=24); pe=mat('pepe',tono(C,.42),rug=.35,coat=.4,bump=.25,esc=40)
    def cuna(P,e=0):
        x,y,z=P[...,0],P[...,1],P[...,2]; a=.46; lado=np.abs(x)*math.cos(a/1.0)-(z+1.0)*math.sin(a); return np.maximum(lado,z-.95)+e
    masa=objeto('masa',lambda P:smax(smax(cuna(P,.0),np.abs(P[...,1]-.06)-.045,.05)-.02,-9+0*P[...,0],.01),(-1.2,-.4,-1.2),(1.2,.5,1.2),.02,co)
    borde=objeto('borde',lambda P:cadena(P,arco([(-.97,.02,.86),(-.5,.0,1.02),(0,-.01,1.07),(.5,.0,1.02),(.97,.02,.86)],20),[.17]*21,.02)-.02*ruido(P,7,2),(-1.3,-.4,.5),(1.3,.4,1.4),.022,co)
    gotas=[(-.30,-.35,.42),(-.05,-.95,.50),(.28,-.28,.62),(.10,-.80,.75),(-.52,.15,.34)]
    def queso(P):
        x,y,z=P[...,0],P[...,1],P[...,2]; o=.035*ruido(P,6,5); d=smax(cuna(P,.05)+o,np.abs(y+.015)-.035,.05)-.02
        for gx,gz,l in gotas: d=smin(d,caps(P,(gx,-.04,gz),(gx*1.02,-.05,gz-l),.065,.05)[0],.07); d=smin(d,elip(P,(gx*1.02,-.05,gz-l),(.072,.065,.10)),.04)
        return d
    qs=objeto('queso',queso,(-1.2,-.3,-2.0),(1.2,.2,1.1),.017,q)
    ps=[]
    for x,z,r in ((-.32,.52,.205),(.33,.58,.21),(.02,.08,.20),(-.03,-.48,.165),(.62,.78,.12)):
        ps.append(objeto('pe',lambda P,x=x,z=z,r=r:smax(np.sqrt((P[...,0]-x)**2+(P[...,2]-z)**2)-r,np.abs(P[...,1]+.085)-.028,.03)-.012,(x-.3,-.2,z-.3),(x+.3,.05,z+.3),.012,pe))
    return grupo(masa,borde,qs,*ps)
def hamburguesa(C,e=1):
    pan=mat('pan',tono(C,1.0),rug=.38,esp=.4,coat=.25,bump=.04,esc=20); ses=mat('ses',tono(C,1.25,.45),rug=.4); car=mat('car',tono(C,.30),rug=.6,bump=.9,esc=13); que=mat('que',tono(C,1.12,.95),rug=.22,coat=.5,sss=.1); lec=mat('lec',tono(C,.80,.9),rug=.4,bump=.2,esc=12); tom=mat('tom',tono(C,.60),rug=.2,coat=.5)
    rad=lambda P:np.sqrt(P[...,0]**2+P[...,1]**2); an=lambda P:np.arctan2(P[...,1],P[...,0]); o=[]
    o.append(objeto('pan1',lambda P:smax(elip(P,(0,0,.42),(1.28,1.28,.86)),-(P[...,2]-.42),.10),(-1.4,-1.4,.25),(1.4,1.4,1.45),.03,pan))
    o.append(objeto('lechuga',lambda P:np.sqrt(np.maximum(rad(P)-1.22-.10*np.sin(an(P)*9),0)**2+(P[...,2]-.30-.085*np.sin(an(P)*13+rad(P)*3)*np.clip(rad(P)-.5,0,1))**2)-.045,(-1.5,-1.5,.05),(1.5,1.5,.55),.026,lec))
    o.append(objeto('tomate',lambda P:smax(rad(P)-1.20,np.abs(P[...,2]-.12)-.06,.07),(-1.35,-1.35,-.1),(1.35,1.35,.3),.03,tom))
    def qu(P):
        x,y=P[...,0],P[...,1]; c=np.maximum(np.abs(x),np.abs(y)); cae=np.maximum(rad(P)-1.16,0); return smax(smax(c-1.12,np.abs(P[...,2]+.02+cae*1.15)-.035,.05),rad(P)-1.50,.05)-.012
    o.append(objeto('queso',qu,(-1.3,-1.3,-.7),(1.3,1.3,.2),.022,que))
    o.append(objeto('carne',lambda P:smax(rad(P)-1.24-.03*ruido(P,6,3),np.abs(P[...,2]+.24)-.15,.14),(-1.45,-1.45,-.5),(1.45,1.45,.05),.028,car))
    o.append(objeto('pan2',lambda P:smax(rad(P)-1.22,np.abs(P[...,2]+.60)-.20,.16),(-1.4,-1.4,-.95),(1.4,1.4,-.3),.03,pan))
    rd=np.random.RandomState(5); me=None
    for i in range(70):
        a=rd.rand()*6.28; f=math.acos(1-rd.rand()*.72); n=V(math.sin(f)*math.cos(a),math.sin(f)*math.sin(a),math.cos(f)); p=n*V(1.28,1.28,.86)+V(0,0,.42)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=8,radius=1); s=bpy.context.object; s.data.materials.append(ses); bpy.ops.object.shade_smooth(); nn=n/V(1.28,1.28,.86); nn/=np.linalg.norm(nn); pon(s,p,nn,(math.cos(a*7),math.sin(a*7),.01)); s.matrix_world=s.matrix_world@Matrix.Diagonal((.030,.052,.020,1)); o.append(s)
    g=bpy.data.objects.new('g',None); bpy.context.collection.objects.link(g); bpy.context.view_layer.update()
    for s in o: w=s.matrix_world.copy(); s.parent=g; s.matrix_world=w
    return g
def pastel(C):
    biz=mat('biz',tono(C,.62),rug=.85,bump=.6,esc=26); gl=mat('gl',tono(C,1.12,.62),rug=.16,esp=.5,coat=.8,sss=.15); cr=mat('cr','#f6dfe2',rug=.4,sss=.2); ce=mat('ce',tono(C,.55,1.1),rug=.08,coat=1); pl=mat('pl',tono(C,1.15,.35),rug=.14,coat=1)
    rad=lambda P:np.sqrt(P[...,0]**2+P[...,1]**2); an=lambda P:np.arctan2(P[...,1],P[...,0]); o=[]
    def capa(z,r,al): return objeto('capa',lambda P:smax(rad(P)-r,np.abs(P[...,2]-z)-al,.06),(-r-.15,-r-.15,z-al-.15),(r+.15,r+.15,z+al+.15),.024,biz)
    o+= [capa(.20,.80,.19),capa(.66,.78,.19)]
    o.append(objeto('crema',lambda P:smin(*[np.sqrt((rad(P)-.74)**2+(P[...,2]-.43)**2)-.10-.015*np.sin(an(P)*18)]*2,.01),(-1,-1,.25),(1,1,.6),.022,cr))
    def gla(P):
        a=an(P); l=.16+.16*np.sin(a*7)+.10*np.sin(a*11+1.2)+.05*np.sin(a*17); r=rad(P); t=smax(r-.84,np.abs(P[...,2]-.90)-.05,.06)-.02; f=smax(np.abs(r-.82)-.045,-(P[...,2]-(.72-np.clip(l,0,.4))),.05); f=smax(f,P[...,2]-.93,.04)-.012; return smin(t,f,.06)
    o.append(objeto('glaseado',gla,(-1,-1,.15),(1,1,1.15),.019,gl))
    for i in range(8):
        a=i/8*6.283; c=V(math.cos(a)*.58,math.sin(a)*.58,0); o.append(objeto('rosa',lambda P,c=c:elip(P,(c[0],c[1],1.05),(.145,.145,.16))-.022*np.sin(np.arctan2(P[...,1]-c[1],P[...,0]-c[0])*6+P[...,2]*22),(c[0]-.25,c[1]-.25,.85),(c[0]+.25,c[1]+.25,1.3),.014,cr))
    o.append(objeto('cereza',lambda P:smax(elip(P,(0,0,1.20),(.20,.20,.19)),-elip(P,(0,0,1.42),(.06,.06,.07)),.05),(-.3,-.3,.95),(.3,.3,1.5),.013,ce)); o.append(objeto('palito',lambda P:cadena(P,arco([(0,0,1.33),(.05,0,1.5),(.16,0,1.68)],9),[.018]*10,.01),(-.1,-.1,1.25),(.3,.1,1.8),.009,biz))
    o.append(objeto('plato',lambda P:smin(smax(rad(P)-1.12,np.abs(P[...,2]+.05-.10*np.clip(rad(P)-.8,0,1))-.022,.02),smax(rad(P)-.45,np.abs(P[...,2]+.11)-.05,.03),.06),(-1.3,-1.3,-.3),(1.3,1.3,.15),.022,pl))
    return grupo(*o)
def gorro(M,C):
    t=mat('gorro',tono(C,1.2,.45),rug=.9,esp=.1,sheen=.4,bump=.3,esc=80,tejido=True); rad=lambda P:np.sqrt(P[...,0]**2+P[...,1]**2); an=lambda P:np.arctan2(P[...,1],P[...,0])
    def f(P):
        a=an(P); ban=smax(np.abs(rad(P)-.80)-.05,np.abs(P[...,2]-.20)-.24,.05); q=P.copy(); d=elip(P,(.05,.05,.98),(1.18,1.14,.60)); d=smin(d,elip(P,(-.45,-.1,1.05),(.66,.66,.50)),.2); d=smin(d,elip(P,(.55,.1,1.12),(.66,.66,.52)),.2); d=d-.05*np.sin(a*13+1.2*np.sin(P[...,2]*4))*np.clip(1.3-P[...,2],0,1)*np.clip(rad(P),0,1); d=smin(d,caps(P,(0,0,.35),(0,0,.8),.78,.95)[0]-.02*np.sin(a*19),.12); return smin(d,ban,.03)
    return objeto('gorro',f,(-1.5,-1.5,-.15),(1.6,1.5,1.85),.027,t)
def luna(C):
    m=mat('luna',tono(C,1.14,.62),rug=.7,esp=.2,bump=.55,esc=7); 
    def f(P):
        q=P.copy(); d=np.sqrt(P[...,0]**2+P[...,2]**2+(P[...,1]*1.0)**2)-2.35; c=P-np.array([1.05,0,1.15],F); e=np.sqrt(c[...,0]**2+c[...,2]**2+(c[...,1]*.35)**2)-2.0; d=smax(d,-e,.16); d=smax(d,np.abs(P[...,1])-.62,.35)
        for x,y,z,r in ((-1.55,-.62,-.5,.30),(-.75,-.66,-1.62,.24),(-1.9,-.55,.35,.17),(.4,-.64,-1.85,.17),(-1.25,-.66,-1.2,.13)): d=smax(d,-elip(P,(x,y,z),(r,.16,r)),.07)
        return d
    return objeto('luna',f,(-2.6,-1,-2.6),(2.6,1,2.6),.04,m)
def ovillo(C,r=.62,v=26,sem=1):
    m=mat('hilo',C,rug=.9,esp=.1,sheen=.6,bump=.6,esc=70,tejido=True); rd=np.random.RandomState(sem); cu=bpy.data.curves.new('ov','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r*.062; cu.bevel_resolution=4; cu.materials.append(m)
    for i in range(v*2):
        n=rd.normal(size=3); n/=np.linalg.norm(n); b=round(i/v*5)
        u=np.cross(n,rd.normal(size=3)); u/=np.linalg.norm(u); w=np.cross(n,u); s=cu.splines.new('POLY'); k=64; s.points.add(k-1); s.use_cyclic_u=True; off=rd.uniform(-.35,.35); rr=r*math.sqrt(1-off*off)*rd.uniform(.965,1.03)
        for j in range(k): a=j/k*6.2832; p=n*off*r+u*math.cos(a)*rr+w*math.sin(a)*rr; s.points[j].co=(*p,1)
    o=bpy.data.objects.new('ov',cu); bpy.context.collection.objects.link(o); bpy.ops.mesh.primitive_uv_sphere_add(radius=r*.95); e=bpy.context.object; e.data.materials.append(m); return grupo(o,e)
def hilo(pts,C,g=.038,n=80):
    cu=bpy.data.curves.new('h','CURVE'); cu.dimensions='3D'; cu.bevel_depth=g; cu.bevel_resolution=4; cu.materials.append(mat('hilo',C,rug=.9,esp=.1,sheen=.6,bump=.6,esc=70,tejido=True)); a=arco(pts,n); s=cu.splines.new('POLY'); s.points.add(len(a)-1)
    for i,p in enumerate(a): s.points[i].co=(*[float(x) for x in p],1)
    o=bpy.data.objects.new('h',cu); bpy.context.collection.objects.link(o); return o
def flor(C,centro,r=.5):
    m=mat('flor',C,rug=.85,sheen=.5,bump=.6,esc=44,tejido=True); mc=mat('florc',centro,rug=.8,sheen=.5,bump=.6,esc=44,tejido=True); a=lambda P:np.arctan2(P[...,2],P[...,0]); rad=lambda P:np.sqrt(P[...,0]**2+P[...,2]**2)
    p=objeto('petalos',lambda P:(np.sqrt(np.maximum(rad(P)/r-(.62+.38*np.abs(np.cos(a(P)*2.5))**.7),0)**2*r*r+(P[...,1]-.10*rad(P)/r)**2)-.085),(-r*1.4,-.3,-r*1.4),(r*1.4,.35,r*1.4),.02,m); c=objeto('centro',lambda P:elip(P,(0,-.07,0),(r*.30,.13,r*.30)),(-.3,-.3,-.3),(.3,.2,.3),.014,mc); return grupo(p,c)
def frasco(C):
    vid=mat('vid',tono(C,1.35,.40),rug=.02,trans=1,ior=1.42); per=mat('per',tono(C,1.15,.9),rug=.0,trans=.85,ior=1.34); tap=mat('tap',tono(C,.75),rug=.12,coat=1,metal=.5); et=mat('et',tono(C,1.3,.25),rug=.5)
    cu=objeto('cuerpo',lambda P:smax(caja(P,(0,0,0),(.62,.32,.74),.16),-caja(P,(0,0,.03),(.53,.235,.62),.10),.02),(-.8,-.5,-.9),(.8,.5,.9),.016,vid); li=objeto('liq',lambda P:np.maximum(caja(P,(0,0,.03),(.522,.228,.612),.10),P[...,2]-.30),(-.7,-.4,-.7),(.7,.4,.5),.016,per)
    cue=objeto('cuello',lambda P:smax(np.sqrt(P[...,0]**2+P[...,1]**2)-.17,np.abs(P[...,2]-.83)-.10,.02),(-.3,-.3,.65),(.3,.3,1.0),.012,tap); ta=objeto('tapa',lambda P:smax(np.sqrt(P[...,0]**2+P[...,1]**2)-.26,np.abs(P[...,2]-1.13)-.22,.05),(-.4,-.4,.8),(.4,.4,1.45),.014,tap); e=objeto('etiq',lambda P:caja(P,(0,-.335,-.05),(.30,.006,.30),.005),(-.4,-.4,-.4),(.4,-.28,.3),.01,et); return grupo(cu,li,cue,ta,e)
def gotas(C,centro,dirr,n=160,sem=2,largo=2.2,abre=.45):
    m=mat('gota',tono(C,1.3,.5),rug=.02,trans=.7,ior=1.3,coat=1); rd=np.random.RandomState(sem); d=V(*dirr); d/=np.linalg.norm(d); bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=8,radius=1); b=bpy.context.object; bpy.ops.object.shade_smooth(); b.data.materials.append(m)
    for i in range(n):
        t=rd.rand()**.8*largo; p=V(*centro)+d*t+rd.normal(size=3)*abre*(.12+t/largo)*.6; o=b.copy(); bpy.context.collection.objects.link(o); s=.012+.034*rd.rand()**3; o.matrix_world=Matrix.Translation(p)@Matrix.Scale(s,4)
    b.scale=(0,0,0)
CAM={}
# ---------- escenas ----------
def luces(C,clave=(-7.5,-10,7.5),mira=(0,0,-.5),e=3300,dura=.10,rell=115,contra=230,borde=None):
    luz('SPOT',clave,mira,e,dura); luz('AREA',(7,-8,1),mira,rell,6); luz('AREA',(4.5,-1.5,7.5),mira,contra*1.5,2.5,lin(borde) if borde else (1,1,1)); ambiente(C,.46)
def lumus(v):
    C='#de2318'; M=paleta(C); fondo(tono(C,.92),pared=2.6,piso=-11)
    P=dict(pecho=(.05,0,-1.55),cadera=(.42,.18,-2.55),hI=(-.68,-.02,-1.20),cI=(-1.72,-.18,-.80),mI=(-2.18,-.42,.22),hD=(.80,0,-1.45),cD=(1.62,.15,-1.75),mD=(2.32,-.25,-1.25),pI=(.02,.05,-2.85),rI=(-.85,-.75,-3.45),tI=(-.55,-.25,-4.55),pD=(.80,.12,-2.90),rD=(1.65,-.35,-3.62),tD=(2.55,.55,-4.02))
    persona(M,P,dict(boca='abierta',ceja='alta'),mira=(-.42,-1,.10),arriba=(-.20,.05,1),manoI='agarre',palmaI=(.5,-1,0),dirI=(.05,-.05,1),manoD='abierta',palmaD=(.1,-1,.1),puntaI=(-.75,-.6,-.45),puntaD=(.6,-.65,.1))
    z=pizza(C); pon(z,(-2.15,-1.02,1.62),(-.16,.06,1),(.18,-1,.06),.92)
    luces(C,mira=(0,0,-1.6),e=3700)
    CAM.update(v=((.15,-26,-1.5),(.15,0,-.9),70),h=((.4,-26,-1.6),(.4,0,-1.15),61))
def qburguer(v):
    C='#f2ab08'; M=paleta(C,oscuro=.20); fondo(tono(C,.99),pared=4,piso=-4.55); b=hamburguesa(C); pon(b,(.1,.1,-3.0),(0,.03,1),(0,-1,0),1.62)
    P=dict(pecho=(.05,-.15,.05),cadera=(.08,.10,-1.0),hI=(-.72,-.2,.25),cI=(-1.30,-.75,-.42),mI=(-.62,-1.42,-.10),hD=(.85,-.15,.25),cD=(1.40,-.70,-.42),mD=(.70,-1.42,-.10),pI=(-.30,-.10,-1.12),rI=(-.85,-1.45,-1.10),tI=(-.95,-2.05,-2.25),pD=(.48,-.10,-1.12),rD=(1.05,-1.45,-1.10),tD=(1.15,-2.05,-2.25))
    persona(M,P,dict(boca='media',ceja='picara'),mira=(-.22,-1,-.05),arriba=(-.06,0,1),manoI='agarre',manoD='agarre',palmaI=(1,-.25,.05),palmaD=(-1,-.25,.05),dirI=(.15,-.75,.65),dirD=(-.15,-.75,.65),puntaI=(-.25,-1,.18),puntaD=(.25,-1,.18))
    h=hamburguesa(C); pon(h,(.04,-1.98,.36),(0,-.22,1),(0,-1,0),.43)
    luces(C,clave=(-7,-11,9),mira=(0,0,-1),e=4300,rell=90)
    CAM.update(v=((.2,-24,.6),(.1,0,-.6),84),h=((.35,-24,.4),(.45,0,-.85),62))
def carmencita(v):
    C='#ec3f86'; M=paleta(C,oscuro=.26); fondo(tono(C,.97),pared=2.6,piso=-5.62)
    P=dict(pecho=(0,0,-1.72),cadera=(.05,.05,-2.8),hI=(-.78,0,-1.45),cI=(-1.45,-.35,-2.15),mI=(-1.42,-1.25,-1.80),hD=(.80,0,-1.45),cD=(1.40,-.10,-2.25),mD=(.85,-.95,-2.30),pI=(-.38,.05,-3.0),rI=(-.46,-.10,-4.0),tI=(-.50,0,-5.0),pD=(.44,.05,-3.0),rD=(.52,-.10,-4.0),tD=(.58,0,-5.0))
    c=persona(M,P,dict(boca='sonrisa',ceja='tierna',ojos=True,bajos=1.15),mira=(-.28,-1,-.04),arriba=(.06,0,1),manoI='plato',palmaI=(0,-.2,1),dirI=(-.15,-.95,.20),manoD='senala',palmaD=(0,-.6,1),dirD=(-.75,-.55,.45))['cabeza']
    g=gorro(M,C); g.parent=c; g.location=(.06,.10,.72); g.rotation_euler=(-.10,.12,0)
    p=pastel(C); OBJ['pastel']=p; pon(p,(-1.52,-1.62,-1.30),(.02,-.10,1),(0,-1,0),.80)
    luces(C,mira=(0,0,-.5),e=3300)
    CAM.update(v=((-.35,-17,-.3),(-.35,0,-.1),72),h=((.15,-15,-.2),(.15,0,.02),57))
def moonflower(v):
    C='#a47bd0'; am='#f1ee9a'; M=paleta(C,oscuro=.30); fondo(tono(C,.95),pared=3.4,piso=-9); l=luna(C); pon(l,(.0,.2,-2.35),(.0,0,1),(0,-1,0),1.12)
    P=dict(pecho=(.20,-.10,-1.30),cadera=(.35,.05,-2.32),hI=(-.52,-.15,-1.05),cI=(-.98,-.75,-1.72),mI=(-.42,-1.42,-1.45),hD=(.98,-.1,-1.05),cD=(1.52,-.55,-1.70),mD=(1.10,-1.36,-1.45),pI=(.02,-.10,-2.48),rI=(-.55,-1.30,-2.55),tI=(-.75,-1.65,-3.75),pD=(.72,-.10,-2.48),rD=(1.05,-1.35,-2.50),tD=(1.05,-1.80,-3.68))
    c=persona(M,P,dict(boca='sonrisa',ceja='calma'),mira=(.10,-1,-.22),arriba=(-.12,0,1),manoI='puno',manoD='puno',palmaI=(.6,-.3,-.7),palmaD=(-.6,-.3,-.7),dirI=(.75,-.65,.1),dirD=(-.75,-.65,.1),puntaI=(-.3,-1,0),puntaD=(.35,-1,.05))['cabeza']
    f=flor(am,tono(C,.8),.42); f.parent=c; f.location=(.86,-.55,.62); f.rotation_euler=(.35,0,.75)
    ag=mat('aguja',tono(C,1.2,.4),rug=.2,coat=1)
    for a,b in (((-.55,-1.62,-1.75),(.95,-1.95,-.55)),((1.25,-1.58,-1.72),(-.20,-1.92,-.50))):
        a=Vector(a);b=Vector(b); bpy.ops.mesh.primitive_cylinder_add(radius=.035,depth=(b-a).length,location=(a+b)/2); o=bpy.context.object; o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler(); o.data.materials.append(ag); bpy.ops.mesh.primitive_uv_sphere_add(radius=.075,location=b); bpy.context.object.data.materials.append(ag)
    # el tejido que cuelga de las agujas
    tj=mat('tejido',am,rug=.9,sheen=.6,bump=.3,esc=60,tejido=True); objeto('tejido',lambda P:smax(caja(P,(.34,-1.86,-1.55),(.52,.05,.58),.04)-.022*np.abs(np.sin(P[...,0]*26))*np.abs(np.sin(P[...,2]*22+np.abs(((P[...,0]*26/np.pi)%1)-.5)*3)),-9+0*P[...,0],.01),(-.4,-2.1,-2.3),(1.1,-1.6,-.8),.016,tj)
    o=ovillo(am,.66); pon(o,(2.35,-1.0,-4.05)); hilo([(.80,-1.86,-2.10),(1.25,-1.7,-2.9),(1.75,-1.4,-2.5),(2.15,-1.3,-3.1),(2.30,-1.25,-3.55)],am,.040)
    for x,y,z,r in ((-3.2,1.4,.9,.30),(3.5,1.8,1.0,.36),(-3.5,1.2,-3.6,.24),(4.6,1.8,-1.6,.22)): pon(flor(am if r>.28 else tono(C,1.15,.6),tono(C,.8),r),(x,y,z),(.2*x/4,0,1),(0,-1,0))
    luces(C,mira=(0,0,-1.6),e=3700)
    CAM.update(v=((.4,-21,-1.2),(.4,0,-1.3),76),h=((.7,-21,-1.2),(.7,0,-1.5),60))
def auren(v):
    C='#2440e0'; M=paleta(C,oscuro=.22); fondo(tono(C,.95),pared=3.5,piso=-9)
    P=dict(pecho=(.55,.3,-1.75),cadera=(.65,.4,-2.8),hI=(.10,-.48,-1.55),cI=(-.75,-.95,-2.35),mI=(-1.55,-.95,-1.72),hD=(.95,1.0,-1.5),cD=(1.5,1.2,-2.4),mD=(1.0,1.0,-3.2),pI=(.45,.1,-3.0),rI=(.35,-.1,-4.0),tI=(.4,0,-5.0),pD=(.95,.7,-3.0),rD=(1.0,.7,-4.0),tD=(1.1,.7,-5.0))
    persona(M,P,dict(boca='o',ceja='calma',audifonos=True),mira=(-1,-.26,.04),arriba=(.05,0,1),manoI='agarre',palmaI=(-.25,-1,0),dirI=(-.20,0,1),manoD='puno')
    f=frasco(C); pon(f,(-1.78,-1.42,-1.05),(-.10,0,1),(.30,-1,0),.80)
    gotas(C,(-1.80,-1.40,.02),(-.6,-.05,.85),170,largo=2.0,abre=.42)
    luz('SPOT',(-6,-10,7),(0,0,-.4),3900,.12); luz('AREA',(-5.5,1.6,.6),(-.2,0,-.2),430,1.6,lin('#ff3fa8')); luz('AREA',(5,-7,0),(0,0,0),70,5); luz('AREA',(4,-1,7),(.4,0,0),330,2.4,lin('#8fb0ff')); ambiente(C,.6)
    CAM.update(v=((-.55,-14,-.4),(-.55,0,-.25),66),h=((-.35,-11.5,-.1),(-.35,0,-.22),57))

# ---------- el estudio: el mono frente a su computadora, en cuatro distancias ----------
def monitor(C,img):
    c=mat('crt',tono(C,1.10,.80),rug=.42,esp=.4,bump=.05,esc=60); os=mat('crto',tono(C,.45),rug=.5); o=[]
    o.append(objeto('caja',lambda P:smax(smin(caja(P,(0,-.10,0),(.92,.34,.78),.12),caja(P,(0,.42,-.02),(.70,.46,.58),.16),.18),-caja(P,(0,-.46,.06),(.72,.12,.56),.08),.04),(-1.1,-.6,-1),(1.1,1.05,1),.022,c))
    for k in range(7): o.append(objeto('rej',lambda P,k=k:caja(P,(0,.885,.28-k*.085),(.46,.02,.016),.012),(-.6,.8,.2-k*.085),(.6,.95,.36-k*.085),.012,os))
    o.append(objeto('base',lambda P:smin(caps(P,(0,.15,-.80),(0,.15,-1.02),.26,.30)[0],caja(P,(0,.1,-1.08),(.58,.46,.06),.05),.08),(-.8,-.6,-1.25),(.8,.8,-.6),.02,c))
    m=bpy.data.materials.new('pant'); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; im=n.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(img); n.links.new(im.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1.7; b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Roughness'].default_value=.1
    me=bpy.data.meshes.new('p'); me.from_pydata([(-.72,-.36,-.50),(.72,-.36,-.50),(.72,-.36,.62),(-.72,-.36,.62)],[],[(0,1,2,3)]); uv=me.uv_layers.new()
    for i,q in enumerate([(.135,0),(.865,0),(.865,1),(.135,1)]): uv.data[i].uv=q
    me.materials.append(m); p=bpy.data.objects.new('p',me); bpy.context.collection.objects.link(p); o.append(p); return grupo(*o)
def estudio(v):
    C='#0c9a5f'; M=paleta(C,oscuro=.24); M['lente']=mat('lente2','#04140d',rug=.03,esp=1,coat=1); fondo(tono(C,.97),pared=5.2,piso=-4.6)
    P=dict(pecho=(-.95,.35,-1.72),cadera=(-1.15,.55,-2.8),hI=(-1.62,.55,-1.42),cI=(-2.0,-.25,-2.28),mI=(0,0,0),hD=(-.18,.15,-1.42),cD=(.25,-.65,-2.22),mD=(.95,-1.05,-2.30),pI=(-1.5,.4,-3.0),rI=(-1.4,-.9,-3.1),tI=(-1.4,-.9,-4.1),pD=(-.8,.4,-3.0),rD=(-.5,-.9,-3.1),tD=(-.4,-.9,-4.1))
    cv,uv_,P['mI']=a_boca(P,(.80,-1,-.10),(.07,0,1),(-.10,.42,.90),(.9,-.5,0)); persona(M,P,dict(boca='sorbo',ceja='calma'),mira=(.80,-1,-.10),arriba=(.07,0,1),manoI='agarre',palmaI=(.9,-.5,0),dirI=tuple(uv_),manoD='abierta',palmaD=(0,0,-1),dirD=(1,-.35,-.02))
    va=vaso(M,inclina=0); pon(va,cv,uv_,(0,-1,0))
    me=mat('mesa',tono(C,.92),rug=.4,esp=.4,bump=.05,esc=40); objeto('mesa',lambda P:caja(P,(.9,-1.0,-2.62),(3.5,1.05,.09),.05),(-2.8,-2.2,-2.85),(4.6,.2,-2.4),.035,me)
    for x in (-2.3,4.1):
        for y in (-1.8,-.2): objeto('pata',lambda P,x=x,y=y:caps(P,(x,y,-2.6),(x*1.03,y,-4.6),.10,.07)[0],(x-.3,y-.3,-4.7),(x+.3,y+.3,-2.5),.03,me)
    mo=monitor(C,IMG); pon(mo,(2.55,-.62,-1.40),(0,0,1),(-1,-.62,.05),1.0)
    tc=mat('tec',tono(C,1.14,.7),rug=.5); objeto('teclado',lambda P:caja(P,(1.35,-1.45,-2.47),(.68,.26,.055),.04),(.5,-1.9,-2.6),(2.2,-1.0,-2.3),.018,tc)
    for i in range(10):
        for j in range(4): objeto('te',lambda P,i=i,j=j:caja(P,(.79+i*.124,-1.63+j*.12,-2.40),(.05,.048,.03),.018),(.7+i*.124,-1.72+j*.12,-2.46),(.88+i*.124,-1.54+j*.12,-2.34),.011,tc)
    luz('SPOT',(-7.5,-10,7.5),(.3,0,-1.5),4300,.10); luz('AREA',(7,-8,1),(0,0,-1),110,6); luz('AREA',(4.5,-1.5,8),(0,0,-1),330,2.5); ambiente(C,.46)
    me=bpy.data.meshes.new('refl'); cp=Vector((1.9,-7.2,.15)); n=(Vector((-.36,-1,.13))-cp).normalized(); X=n.cross(Vector((0,0,1))).normalized(); Y=X.cross(n); me.from_pydata([cp-n*.2+X*a*3.6+Y*(b*2.05+.5) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))],[],[(0,1,2,3)]); uv=me.uv_layers.new()
    for i,q in enumerate([(1,0),(0,0),(0,1),(1,1)]): uv.data[i].uv=q
    m=bpy.data.materials.new('refl'); m.use_nodes=True; nt=m.node_tree; em=nt.nodes.new('ShaderNodeEmission'); im=nt.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(IMG); nt.links.new(im.outputs[0],em.inputs[0]); em.inputs[1].default_value=9; nt.links.new(em.outputs[0],nt.nodes['Material Output'].inputs[0]); me.materials.append(m); rf=bpy.data.objects.new('refl',me); bpy.context.collection.objects.link(rf); rf.visible_camera=False; rf.visible_diffuse=False; rf.visible_shadow=False; rf.hide_render=True; OBJ['refl']=rf
    CAM.update(a=((3.2,-40,1.2),(1.3,0,-.4),70),b=((1.6,-17,-.3),(.85,0,-1.35),68),c=((1.5,-12,-.1),(-.55,0,-.45),92),d=((1.9,-7.2,.15),(-.36,-1.0,.13),175))
# ---------- blanco y negro ----------
def grises(k,osc=.1):
    g='#%02x%02x%02x'%((round(255*k),)*3); return paleta(g,oscuro=osc,claro=1.05)
def multitud(v):
    import random; random.seed(7); bpy.ops.mesh.primitive_plane_add(size=400,location=(0,0,0)); bpy.context.object.data.materials.append(mat('suelo','#d9d8d6',rug=.95,esp=.05,bump=.35,esc=3)); tipos=[]
    for k,(pi,te) in enumerate(((.80,.16),(.42,.75),(.74,.46),(.16,.28),(.86,.60),(.60,.07))):
        M=grises(pi); T=grises(te); M.update(tela=T['tela'],pant=T['pant'],cordon=T['cordon']); antes=set(bpy.data.objects); s=1 if k%2 else -1
        P=dict(pecho=(0,0,2.75),cadera=(0,.05,1.7),hI=(-.78,0,3.0),cI=(-1.15,-.25*s,2.1),mI=(-1.0,-.95 if s>0 else -.2,1.5),hD=(.78,0,3.0),cD=(1.15,.2*s,2.1),mD=(1.0,-.95 if s<0 else -.2,1.5),pI=(-.36,0,1.5),rI=(-.40,-.12*s,.85),tI=(-.42,0,.42),pD=(.36,0,1.5),rD=(.40,.12*s,.85),tD=(.42,0,.42))
        persona(M,P,dict(boca='sonrisa',h=.05),mira=(.25*s,-1,.28),arriba=(0,.12,1),manoI='puno',manoD='puno',h=.06,zap=False); nv=[o for o in set(bpy.data.objects)-antes if o.type=='MESH']; bpy.context.view_layer.update()
        for o in bpy.data.objects: o.select_set(False)
        for o in nv: w=o.matrix_world.copy(); o.parent=None; o.matrix_world=w; o.select_set(True)
        bpy.context.view_layer.objects.active=nv[0]; bpy.ops.object.join(); j=bpy.context.object; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); j.hide_render=True; tipos.append(j)
    pts=[]
    def trazo(a,b,filas=(0,)):
        a=np.array(a,float); b=np.array(b,float); l=np.linalg.norm(b-a); u=(b-a)/l; n=np.array([-u[1],u[0]])
        for f in filas:
            k=int(l/2.25)
            for i in range(k+1):
                p=a+u*(l*(i+(.5 if f>0 else 0))/max(k,1))+n*f+np.array([random.uniform(-.28,.28),random.uniform(-.28,.28)])
                if all((p[0]-x)**2+(p[1]-y)**2>1.95**2 for x,y in pts): pts.append((p[0],p[1]))
    trazo((-19,3),(0,20),(-1.15,1.15)); trazo((19,3),(0,20),(1.15,-1.15)); trazo((-13.5,2),(-13.5,-15),(-1.1,1.1)); trazo((13.5,2),(13.5,-15),(-1.1,1.1)); trazo((-11,-15),(-5,-15)); trazo((5,-15),(11,-15)); trazo((-4,-14.5),(-4,-4)); trazo((4,-14.5),(4,-4)); trazo((-3,-3.4),(3,-3.4))
    fuera=[(-33,8),(-30,-11),(31,-4),(35,14),(-26,19),(27,20),(0,6),(38,-13),(-39,-3),(1.0,-21),(-41,17),(43,4)]
    for x,y in pts+fuera:
        o=random.choice(tipos).copy(); o.hide_render=False; bpy.context.collection.objects.link(o); o.matrix_world=Matrix.Translation((x,y,0))@Matrix.Rotation(random.uniform(0,6.28),4,'Z')@Matrix.Scale(random.uniform(.92,1.06),4)
    print('monos',len(pts)+len(fuera)); luz('SUN',(-30,18,17),(0,0,0),4.2,.012); ambiente('#ffffff',.32); c=camara((0,2,120),(0,2.001,0),70); c.data.type='ORTHO'; c.data.ortho_scale=78; c.rotation_euler=(0,0,0); CAM['h']=None
def lupa(v):
    M=grises(.62,.10); fondo('#3a3a3a',pared=4,piso=-7)
    P=dict(pecho=(.4,.2,-1.75),cadera=(.5,.3,-2.8),hI=(-.35,.1,-1.5),cI=(-.95,-.7,-2.35),mI=(-.75,-1.75,-1.55),hD=(1.2,.2,-1.5),cD=(1.7,.0,-2.5),mD=(1.3,-.7,-3.0))
    persona(M,P,dict(boca='media',ceja='picara',ojos=True,lentes=False,h=.015),mira=(-.10,-1,-.02),arriba=(-.05,0,1),manoI='agarre',palmaI=(.2,-1,0),dirI=(.12,-.2,1),manoD='puno',pants=False)
    for o in bpy.data.objects:
        if o.name.split('.')[0] in('ojo','pupila','brillo') and o.location.x<0: c0=Vector((-.36,-.80,.17)); o.location=c0+(o.location-c0)*1.75; o.scale=[q*1.75 for q in o.scale]
    me=mat('aro','#c9c9c9',rug=.18,metal=1); ma=mat('mango','#101010',rug=.3,coat=1)
    g=[objeto('aro',lambda P:np.sqrt((np.sqrt(P[...,0]**2+P[...,2]**2)-.62)**2+(P[...,1]*.8)**2)-.062,(-.75,-.15,-.75),(.75,.15,.75),.013,me),objeto('mango',lambda P:smin(caps(P,(0,0,-.66),(0,0,-.86),.05,.05)[0],caps(P,(0,0,-.92),(0,0,-1.75),.095,.115)[0],.03),(-.2,-.2,-2),(.2,.2,-.6),.013,ma)]
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=1); l=bpy.context.object; l.scale=(.60,.05,.60); bpy.ops.object.shade_smooth(); l.data.materials.append(mat('lupa','#ffffff',rug=0,trans=1,ior=1.32)); g.append(l); pon(grupo(*g),(-.36,-1.95,.16),(.16,0,1),(-.10,-1,0))
    luz('SPOT',(-6,-9,5),(-.2,0,0),2600,.25); luz('AREA',(5,-6,0),(0,0,0),70,3); luz('AREA',(3,2.5,4),(0,0,0),340,2); ambiente('#ffffff',.12); CAM.update(h=((-.1,-11,.05),(-.1,0,.02),95))
# ---------- retratos de medio cuerpo: el mono a la izquierda, aire a la derecha ----------
RET=dict(lumus=('#de2318',.30),qburguer=('#f2ab08',.20),carmencita=('#ec3f86',.26),moonflower=('#a47bd0',.30),auren=('#2440e0',.22),nebulatte=('#0c9a5f',.24))
def retrato(v):
    C,osc=RET[v]; M=paleta(C,oscuro=osc); fondo(tono(C,.97),pared=2.4,piso=-9); b=dict(pecho=(0,0,-1.72),cadera=(.05,.05,-2.8),hI=(-.80,0,-1.45),hD=(.80,0,-1.45)); ab=dict(cI=(-1.15,.0,-2.5),mI=(-1.05,-.5,-3.5),cD=(1.15,.0,-2.5),mD=(1.05,-.5,-3.5)); k=dict(pants=False,manoI='puno',manoD='puno')
    if v=='lumus': persona(M,{**b,**ab,'cD':(1.45,-.5,-2.25),'mD':(1.15,-1.1,-1.35)},dict(boca='abierta',ceja='alta'),mira=(.16,-1,.03),arriba=(-.05,0,1),**{**k,'manoD':'paz'},palmaD=(0,-1,0),dirD=(.10,0,1))
    if v=='qburguer':
        persona(M,{**b,'cI':(-1.30,-.65,-2.2),'mI':(-.62,-1.45,-1.55),'cD':(1.30,-.65,-2.2),'mD':(.62,-1.45,-1.55)},dict(boca='media',ceja='picara'),mira=(-.10,-1,-.06),arriba=(.05,0,1),pants=False,manoI='agarre',manoD='agarre',palmaI=(1,-.25,.05),palmaD=(-1,-.25,.05),dirI=(.15,-.75,.65),dirD=(-.15,-.75,.65)); h=hamburguesa(C); pon(h,(0,-2.0,-1.10),(0,-.2,1),(0,-1,0),.43)
    if v=='carmencita':
        c=persona(M,{**b,**ab,'cI':(-1.35,-.45,-2.35),'mI':(-1.25,-1.15,-1.55)},dict(boca='sonrisa',ceja='tierna',ojos=True,bajos=1.15),mira=(.20,-1,-.02),arriba=(.05,0,1),**k,palmaI=(.3,-1,0),dirI=(-.05,-.1,1))['cabeza']; g=gorro(M,C); g.parent=c; g.location=(.06,.10,.72); g.rotation_euler=(-.10,-.10,0)
        ma=mat('mad',tono(C,.60),rug=.6,bump=.2,esc=20); pon(objeto('cuchara',lambda P:smin(caps(P,(0,0,-.9),(0,0,1.0),.055,.05)[0],smax(elip(P,(0,0,1.25),(.21,.09,.30)),-elip(P,(0,-.09,1.27),(.15,.07,.22)),.02),.06),(-.3,-.2,-1.1),(.3,.2,1.7),.013,ma),(-1.24,-1.52,-1.25),(-.16,0,1),(0,-1,0))
    if v=='moonflower':
        c=persona(M,{**b,'cI':(-1.30,-.55,-2.35),'mI':(-.80,-1.40,-1.85),'cD':(1.30,-.55,-2.35),'mD':(.80,-1.40,-1.85)},dict(boca='sonrisa',ceja='calma'),mira=(.12,-1,-.10),arriba=(-.06,0,1),pants=False,manoI='plato',manoD='plato',palmaI=(.5,-.3,1),palmaD=(-.5,-.3,1),dirI=(.6,-.7,.3),dirD=(-.6,-.7,.3))['cabeza']; pon(ovillo('#f1ee9a',.60),(0,-1.95,-1.28)); f=flor('#f1ee9a',tono(C,.8),.42); f.parent=c; f.location=(.86,-.55,.62); f.rotation_euler=(.35,0,.75)
    if v=='auren': persona(M,{**b,**ab,'cI':(-1.45,-.45,-2.2),'mI':(-1.42,-.65,-1.15)},dict(boca='sonrisa',ceja='alta',audifonos=True),mira=(.30,-1,.08),arriba=(-.10,0,1),**{**k,'manoI':'abierta'},palmaI=(.9,-.3,0),dirI=(.12,-.02,1))
    if v=='nebulatte': cv,u,mi=a_boca(b,(-.42,-1,-.03),(.05,0,1),(.12,.46,.88),(.55,-1,0)); persona(M,{**b,**ab,'cI':(-1.45,-.55,-2.35),'mI':mi},dict(boca='sorbo',ceja='calma'),mira=(-.42,-1,-.03),arriba=(.05,0,1),**{**k,'manoI':'agarre'},palmaI=(.55,-1,0),dirI=tuple(u)); pon(vaso(M,inclina=0),cv,u,(0,-1,0))
    luces(C,mira=(0,0,-.5),e=4300,rell=110); CAM['h']=((1.72,-14.5,-.1),(1.72,0,-.10),70)
# ---------- la cabeza que sigue al cursor ----------
def seguidor(v):
    C='#de2318'; M=paleta(C); fondo(tono(C,.92),pared=3.2,piso=-9); P=dict(pecho=(0,.1,-1.72),cadera=(0,.15,-2.8),hI=(-.80,.1,-1.45),hD=(.80,.1,-1.45),cI=(-1.15,.1,-2.5),mI=(-1.05,-.4,-3.5),cD=(1.15,.1,-2.5),mD=(1.05,-.4,-3.5)); c=persona(M,P,dict(boca='sonrisa',ceja='alta',h=.026),pants=False,manoI='puno',manoD='puno')['cabeza']; luces(C,mira=(0,0,-.3),e=4300); CAM['h']=((0,-15,-.1),(0,0,-.22),72); return c
