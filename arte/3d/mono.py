# El mono de House Studio en 3D. Todo nace de campos de distancia (numpy) -> malla -> Cycles.
import bpy, math, numpy as np, time
from mathutils import Vector, Matrix, Euler
from skimage.measure import marching_cubes
F=np.float32
# ---------- campos de distancia ----------
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def elip(P,c,r):
    q=P-np.array(c,F); r=np.array(r,F); k0=np.sqrt(((q/r)**2).sum(-1))+1e-6; k1=np.sqrt(((q/(r*r))**2).sum(-1))+1e-6; return k0*(k0-1)/k1
def caps(P,a,b,ra,rb):
    a=np.array(a,F); b=np.array(b,F); pa=P-a; ba=b-a; h=np.clip((pa@ba)/max(float(ba@ba),1e-9),0,1); return np.sqrt(((pa-h[...,None]*ba)**2).sum(-1))-(ra+(rb-ra)*h), h
def cadena(P,pts,rs,k=.08):
    d=None; rs=list(rs)+[rs[-1]]*max(0,len(pts)-len(rs))
    for i in range(len(pts)-1):
        c,_=caps(P,pts[i],pts[i+1],rs[i],rs[i+1]); d=c if d is None else smin(d,c,k)
    return d
def caja(P,c,s,r):
    q=np.abs(P-np.array(c,F))-np.array(s,F)+r; return np.sqrt((np.maximum(q,0)**2).sum(-1))+np.minimum(q.max(-1),0)-r
def ruido(P,f,sem=0):
    # ruido suave barato: suma de senos con fases y direcciones fijas
    g=np.random.RandomState(sem); o=np.zeros(P.shape[:-1],F)
    for i in range(7):
        v=g.normal(size=3); v/=np.linalg.norm(v); o+=np.sin((P@v.astype(F))*f*(.6+.9*g.rand())+g.rand()*6.28)
    return o/4.2
def malla(nombre,fn,lo,hi,h,mat,suave=True):
    lo=np.array(lo,F); hi=np.array(hi,F); n=np.ceil((hi-lo)/h).astype(int)+1
    ax=[lo[i]+np.arange(n[i],dtype=F)*h for i in range(3)]
    out=np.empty(n,F)
    for s in range(0,n[0],24):   # por rebanadas, para no gastar memoria
        X=np.stack(np.meshgrid(ax[0][s:s+24],ax[1],ax[2],indexing='ij'),-1); out[s:s+24]=fn(X)
    v,f,nn,_=marching_cubes(out,0,spacing=(h,h,h)); A,B,C=v[f[:,0]],v[f[:,1]],v[f[:,2]]
    if np.einsum('ij,ij->i',A,np.cross(B,C)).sum()<0: f=f[:,::-1]
    # normales sacadas del campo: reflejos lisos aunque la malla sea gruesa
    A,B,C=v[f[:,0]],v[f[:,1]],v[f[:,2]]; fn_=np.cross(B-A,C-A)
    if np.einsum('ij,ij->i',fn_,nn[f[:,0]]).sum()<0: nn=-nn
    v=v+lo; me=bpy.data.meshes.new(nombre); me.from_pydata(v.tolist(),[],f.tolist()); me.update(); me.shade_smooth(); me.normals_split_custom_set_from_vertices((nn/np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9)).tolist())
    o=bpy.data.objects.new(nombre,me); bpy.context.collection.objects.link(o)
    for m in (mat if isinstance(mat,(list,tuple)) else [mat]): me.materials.append(m)
    return o
def volteada(o): return o
# ---------- materiales ----------
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]
def mat(nombre,col,rug=.6,esp=.4,sheen=0,bump=0,esc=60,coat=0,trans=0,sss=0,metal=0,tejido=False,ior=1.45,emision=0):
    m=bpy.data.materials.new(nombre); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; c=lin(col) if isinstance(col,str) else col
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=rug; b.inputs['Specular IOR Level'].default_value=esp; b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Sheen Roughness'].default_value=.4; b.inputs['Sheen Tint'].default_value=(*[min(1,x*1.6+.06) for x in c],1)
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.04; b.inputs['Transmission Weight'].default_value=trans; b.inputs['IOR'].default_value=ior; b.inputs['Metallic'].default_value=metal
    if emision: b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=emision
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(*[.3*x+.05 for x in c],); b.inputs['Subsurface Scale'].default_value=.12
    if bump:
        tc=n.nodes.new('ShaderNodeTexCoord'); bp=n.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.02
        t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=esc; t.inputs['Detail'].default_value=4; t.inputs['Roughness'].default_value=.65; n.links.new(tc.outputs['Object'],t.inputs['Vector']); alt=t.outputs['Fac']
        if tejido:
            w=n.nodes.new('ShaderNodeTexVoronoi'); w.inputs['Scale'].default_value=esc*1.1; n.links.new(tc.outputs['Object'],w.inputs['Vector']); mx=n.nodes.new('ShaderNodeMath'); mx.operation='ADD'; n.links.new(w.outputs['Distance'],mx.inputs[0]); n.links.new(t.outputs['Fac'],mx.inputs[1]); alt=mx.outputs[0]
        n.links.new(alt,bp.inputs['Height']); n.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    return m
def tono(h,f,s=1):
    # aclara (f>1) u oscurece (f<1) un color, en espacio de pantalla
    import colorsys; h=h.lstrip('#'); r,g,b=[int(h[i:i+2],16)/255 for i in (0,2,4)]; H,S,V=colorsys.rgb_to_hsv(r,g,b); V2=min(1,V*f); S2=min(1,S*s); r,g,b=colorsys.hsv_to_rgb(H,S2,V2); return '#%02x%02x%02x'%tuple(round(x*255) for x in (r,g,b))
def mezcla(a,b,t):
    a=a.lstrip('#'); b=b.lstrip('#'); return '#'+''.join('%02x'%round(int(a[i:i+2],16)*(1-t)+int(b[i:i+2],16)*t) for i in (0,2,4))
# ---------- cabeza ----------
def arco(pts,n=24):
    # curva suave (Catmull-Rom) por los puntos dados
    P=[np.array(p,F) for p in pts]; P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; r=[]
    for i in range(1,len(P)-2):
        for j in range(n//(len(P)-3)+1):
            t=j/(n//(len(P)-3)+1); a,b,c,d=P[i-1:i+3]; r.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return r+[P[-2]]
def frente(x,z,ex=0):
    # punto sobre la piel de la frente/cara para un x,z dados (elipse del craneo)
    q=1-(x/1.0)**2-((z-.06)/1.0)**2; return -1.03*math.sqrt(max(q,0))-ex
def cabeza(M,boca='sonrisa',ceja='calma',lentes=True,bajos=0,ojos=False,h=.021,audifonos=False,inclina_lentes=0):
    """M: dict de materiales (piel, oscuro, marco, lente, ojo, pupila, lengua, diente). Devuelve un Empty padre."""
    raiz=bpy.data.objects.new('cabeza',None); bpy.context.collection.objects.link(raiz); ps=[]
    def piel(P):
        Q=P.copy(); Q[...,0]=np.abs(Q[...,0])
        d=elip(P,(0,0,.06),(1.0,1.03,1.0)); d=smin(d,elip(P,(0,-.40,-.44),(.74,.66,.56)),.26); d=smin(d,elip(Q,(.52,-.42,-.28),(.36,.36,.36)),.2)
        d=smin(d,caps(P,(0,.12,-.7),(0,.2,-1.35),.46,.5)[0],.2)                       # cuello
        o=elip(Q,(1.13,.16,-.02),(.17,.36,.40)); hueco=elip(Q,(1.27,.10,-.02),(.15,.24,.275)); o=smax(o,-hueco,.06); d=smin(d,o,.10)
        return d
    ps.append(malla('piel',piel,(-1.5,-1.35,-1.5),(1.5,1.3,1.25),h,M['piel']))
    def hocico(P):
        Q=P.copy(); Q[...,0]=np.abs(Q[...,0])
        d=elip(P,(0,-.74,-.46),(.605,.50,.43)); d=smin(d,elip(P,(0,-.93,-.16),(.23,.17,.34)),.17); d=smin(d,elip(P,(0,-1.04,-.30),(.30,.24,.20)),.12)
        d=smax(d,-elip(Q,(.115,-1.285,-.235),(.052,.09,.036)),.035)                       # nariz
        if boca=='sonrisa':
            c=arco([(-.36,-1.02,-.46),(-.2,-1.17,-.565),(0,-1.215,-.60),(.2,-1.17,-.565),(.36,-1.02,-.46)],16); d=smax(d,-cadena(P,c,[.034]*len(c),.01),.03)
        if boca=='media':
            c=arco([(-.22,-1.16,-.56),(0,-1.215,-.60),(.22,-1.15,-.54),(.38,-1.0,-.42)],15); d=smax(d,-cadena(P,c,[.034]*len(c),.01),.03)
        if boca=='abierta':
            d=smax(d,-np.maximum(elip(P,(0,-1.08,-.58),(.33,.34,.235)),P[...,2]+.485),.04)
        if boca=='sorbo':
            lab=elip(P,(0,-1.22,-.53),(.15,.12,.12)); d=smin(d,lab,.07); d=smax(d,-caps(P,(0,-1.5,-.56),(0,-1.1,-.52),.075,.075)[0],.03)
        if boca=='o':
            d=smin(d,elip(P,(0,-1.19,-.56),(.19,.11,.17)),.07); d=smax(d,-elip(P,(0,-1.3,-.56),(.115,.2,.105)),.04)
        return d
    ps.append(malla('hocico',hocico,(-.8,-1.5,-1.02),(.8,-.2,.28),h*.72,M['oscuro']))
    if boca=='abierta':
        ps.append(malla('lengua',lambda P:smax(elip(P,(0,-.98,-.71),(.22,.30,.10)),-caps(P,(0,-1.3,-.60),(0,-.8,-.60),.02,.02)[0],.03),(-.3,-1.4,-.9),(.3,-.6,-.55),.014,M['lengua']))
        ps.append(malla('dientes',lambda P:np.maximum(caja(P,(0,-1.05,-.50),(.24,.17,.045),.04),elip(P,(0,-.9,-.5),(.36,.335,.4))),(-.4,-1.3,-.6),(.4,-.7,-.4),.012,M['diente']))
    def oreja(P):
        Q=P.copy(); Q[...,0]=np.abs(Q[...,0]); d=elip(Q,(1.155,.12,-.02),(.07,.235,.27)); return d
    ps.append(malla('oreja',oreja,(-1.45,-.3,-.5),(1.45,.5,.5),h,M['oscuro']))
    def rizo(P):
        Q=P.copy(); Q[...,0]=np.abs(Q[...,0]); c=arco([(1.235,.20,-.10),(1.24,.10,-.07),(1.235,.03,.02),(1.225,.04,.10)],9); return cadena(Q,c,[.03,.034,.038,.038,.036,.034,.032,.03,.028,.026][:len(c)]+[.026]*max(0,len(c)-10),.02)
    ps.append(malla('rizo',rizo,(-1.4,-.2,-.3),(1.4,.4,.3),.014,M['piel']))
    cs={'calma':[(-.60,.475),(-.36,.60),(-.13,.565),(0,.52),(.13,.565),(.36,.60),(.60,.475)],
        'alta':[(-.62,.60),(-.38,.76),(-.14,.70),(0,.63),(.14,.70),(.38,.76),(.62,.60)],
        'picara':[(-.60,.44),(-.36,.52),(-.13,.50),(0,.50),(.13,.60),(.36,.75),(.60,.66)],
        'brava':[(-.64,.62),(-.38,.66),(-.13,.52),(0,.45),(.13,.52),(.38,.66),(.64,.62)],
        'tierna':[(-.62,.44),(-.38,.62),(-.14,.66),(0,.62),(.14,.66),(.38,.62),(.62,.44)]}[ceja]
    cj=arco([(x,frente(x,z,.012),z) for x,z in cs],30); rr=[.052+.052*math.sin(math.pi*i/(len(cj)-1))**.6 for i in range(len(cj))]
    ps.append(malla('ceja',lambda P:cadena(P,cj,rr,.03),(-.95,-1.3,.2),(.95,-.3,1.0),.015,M['oscuro']))
    if ojos:
        for s in (-1,1):
            for nom,r,cc,mm in (('ojo',.215,(s*.36,-.80,.17),'ojo'),('pupila',.105,(s*.345,-.955,.185),'pupila'),('brillo',.03,(s*.345-.03,-1.045,.235),'brillo')):
                bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=r,location=cc); o=bpy.context.object; o.name=nom; bpy.ops.object.shade_smooth(); o.data.materials.append(M[mm]); ps.append(o)
    if lentes:
        R=1.46; cy=.30   # el frente es un arco de cilindro alrededor de la cara
        def lente2d(P):
            x=np.arctan2(P[...,0],-(P[...,1]-cy))*R; z=P[...,2]; ax=np.abs(x)
            # trapecio redondeado: arriba mas ancho, con la punta exterior hacia arriba
            cxx=ax-.49; zz=z-.12-.06*np.clip(cxx,-1,1); w=.40+.09*np.clip(zz/.25,-1,1); qx=np.abs(cxx)-w+.16; qz=np.abs(zz)-.245+.16
            d=np.sqrt(np.maximum(qx,0)**2+np.maximum(qz,0)**2)+np.minimum(np.maximum(qx,qz),0)-.16
            return d,x,z,np.sqrt(P[...,0]**2+(P[...,1]-cy)**2)-R
        def marco(P):
            d,x,z,s=lente2d(P); f=np.maximum(d-.085,-(d+.0)); p=np.maximum(np.abs(x)-.16,np.abs(z-.215)-.06); f=smin(f,p,.05)
            e=np.maximum(f,0)**2+np.maximum(np.abs(s)-.028,0)**2; fr=np.sqrt(e)+np.minimum(np.maximum(f,np.abs(s)-.028),0)-.028
            Q=P.copy(); Q[...,0]=np.abs(Q[...,0]); pat=caja3(Q); return smin(fr,pat,.03)
        def caja3(Q):
            d=None; pts=[(.965,-.82,.27),(1.105,-.35,.26),(1.16,.12,.24),(1.13,.42,.10)]
            for a,b in zip(pts,pts[1:]):
                Q2=Q.copy(); c,_=caps(Q2*np.array([1,1,.62],F),(a[0],a[1],a[2]*.62),(b[0],b[1],b[2]*.62),.045,.045); d=c if d is None else smin(d,c,.03)
            return d
        def vidrio(s):
            # superficie exacta: disco deformado hasta el contorno del lente, curvado sobre el arco de la cara
            def dist(x,z): a=x/R; return float(lente2d(np.array([[R*math.sin(a),cy-R*math.cos(a),z]],F))[0][0])
            n,m=120,26; vs=[]; ns=[]; fs=[]; cx,cz=s*.49,.12
            for i in range(n):
                th=i/n*2*math.pi; u,w=math.cos(th),math.sin(th); lo_,hi_=0,.9
                for _ in range(22):
                    md=(lo_+hi_)/2
                    if dist(cx+u*md,cz+w*md)<.030: lo_=md
                    else: hi_=md
                for k in range(m+1):
                    q=k/m; x,z=cx+u*lo_*q,cz+w*lo_*q; a=x/R; rr=R+.004+.022*(1-q*q); vs.append((rr*math.sin(a),cy-rr*math.cos(a),z)); e=.10*q; nv=Vector((math.sin(a)+e*u*math.cos(a),-math.cos(a)+e*u*math.sin(a),e*w)).normalized(); ns.append(tuple(nv))
            for i in range(n):
                for k in range(m): a=i*(m+1)+k; b=((i+1)%n)*(m+1)+k; fs.append((a,a+1,b+1,b))
            me=bpy.data.meshes.new('vidrio'); me.from_pydata(vs,[],fs); me.update(); me.shade_smooth(); me.normals_split_custom_set_from_vertices(ns); me.materials.append(M['lente']); o=bpy.data.objects.new('vidrio',me); bpy.context.collection.objects.link(o); return o
        mr=malla('marco',marco,(-1.35,-1.35,-.35),(1.35,.62,.6),.0135,M['marco']); vi=[vidrio(-1),vidrio(1)]
        g=bpy.data.objects.new('lentes',None); bpy.context.collection.objects.link(g); mr.parent=vi[0].parent=vi[1].parent=g; g.parent=raiz; g.location=(0,-.10*bajos,-.30*bajos); g.rotation_euler=(.18*bajos,inclina_lentes,0)
    if audifonos:
        def auri(P):
            Q=P.copy(); Q[...,0]=np.abs(Q[...,0]); d=caps(Q,(1.22,.12,-.02),(1.42,.12,-.02),.36,.36)[0]; d=np.maximum(elip(Q,(1.34,.12,-.02),(.22,.44,.48)),-elip(Q,(1.64,.12,-.02),(.12,.26,.29))); return d
        ps.append(malla('auri',auri,(-1.7,-.5,-.6),(1.7,.7,.6),.02,M['marco']))
        a=arco([(math.sin(t)*1.34,.12,.0+math.cos(t)*1.28) for t in np.linspace(-1.45,1.45,15)],60); ps.append(malla('diadema',lambda P:cadena(P*np.array([1,.62,1],F),[q*np.array([1,.62,1],F) for q in a],[.075]*len(a),.02),(-1.6,-.2,-.1),(1.6,.45,1.5),.022,M['marco']))
    for o in ps: volteada(o); o.parent=raiz
    return raiz
# ---------- manos: el origen es la muneca, los dedos van hacia +Z, la palma mira a -Y ----------
MANOS={ # por dedo: lista de puntos; el primero nace en la palma
 'abierta':[[(-.20,0,.34),(-.30,-.03,.58),(-.36,-.05,.76)],[(-.01,0,.40),(-.02,-.02,.66),(-.03,-.05,.86)],[(.19,0,.34),(.27,-.03,.58),(.32,-.06,.74)],[(.20,-.06,.12),(.42,-.12,.24),(.52,-.16,.40)]],
 'agarre':[[(-.22,-.02,.34),(-.26,-.30,.38),(-.20,-.50,.33),(-.02,-.58,.30)],[(-.21,-.02,.20),(-.27,-.30,.22),(-.20,-.52,.17),(-.01,-.60,.14)],[(-.19,-.02,.06),(-.25,-.28,.06),(-.18,-.48,.02),(-.00,-.55,.0)],[(.18,-.04,.18),(.30,-.28,.28),(.24,-.50,.34),(.10,-.60,.36)]],
 'puno':[[(-.20,0,.34),(-.22,-.20,.44),(-.20,-.30,.28),(-.17,-.20,.18)],[(0,0,.37),(0,-.22,.47),(0,-.32,.30),(0,-.20,.18)],[(.19,0,.34),(.21,-.20,.44),(.19,-.30,.28),(.16,-.20,.18)],[(.22,-.06,.14),(.28,-.26,.24),(.10,-.36,.27)]],
 'paz':[[(-.17,0,.36),(-.27,0,.64),(-.36,-.01,.90)],[(.07,0,.38),(.12,0,.66),(.18,-.01,.92)],[(.22,0,.30),(.24,-.20,.38),(.20,-.28,.22),(.14,-.18,.14)],[(.20,-.06,.12),(.18,-.28,.22),(.02,-.34,.28)]],
 'senala':[[(-.16,0,.36),(-.18,-.02,.66),(-.18,-.04,.96)],[(.02,0,.37),(.03,-.22,.45),(.02,-.31,.28),(.01,-.20,.18)],[(.20,0,.33),(.22,-.20,.42),(.19,-.30,.26),(.15,-.20,.16)],[(.22,-.06,.12),(.20,-.28,.22),(.02,-.35,.26)]],
 'plato':[[(-.22,0,.32),(-.34,-.06,.56),(-.40,-.10,.74)],[(-.02,0,.40),(-.03,-.05,.66),(-.03,-.09,.86)],[(.19,0,.34),(.28,-.06,.58),(.33,-.10,.74)],[(.20,-.06,.10),(.44,-.08,.18),(.58,-.12,.30)]]}
def mano(M,tipo,espejo=False,h=.02,guante=None):
    D=MANOS[tipo]
    def f(P):
        if espejo: P=P*np.array([-1,1,1],F)
        d=elip(P,(0,0,.20),(.31,.165,.30)); d=smin(d,caps(P,(0,0,-.15),(0,0,.1),.17,.2)[0],.1)
        for i,dd in enumerate(D):
            r=.118 if i<3 else .112; d=smin(d,cadena(P,dd,[r,r,r*.97,r*.94][:len(dd)],.03),.045)
        return d
    o=volteada(malla('mano',f,(-.8,-.85,-.35),(.8,.35,1.15),h,guante or M['piel'])); return o
# ---------- ropa ----------
def pliegues(P,pts,rs,amp,sem,frec=9):
    # arrugas a lo ancho de un miembro, mas fuertes en la articulacion y cerca del puno
    mejor=None; t=None; L=0; D=[]
    for i in range(len(pts)-1):
        d,h=caps(P,pts[i],pts[i+1],rs[i],rs[i+1]); l=float(np.linalg.norm(np.array(pts[i+1])-np.array(pts[i]))); s=L+h*l
        if mejor is None: mejor,t=d,s
        else: m=d<mejor; t=np.where(m,s,t); mejor=np.minimum(d,mejor)
        L+=l
        if i<len(pts)-2: D.append(L)
    n=ruido(P,2.6,sem); o=np.sin(t*frec+n*2.6)+.55*np.sin(t*frec*1.9+n*3.4+1.3); o=np.sign(o)*np.abs(o)**.8
    m=.35+sum(np.exp(-((t-c)/.34)**2) for c in D)*.9+np.exp(-((t-L)/.30)**2)*.8
    return mejor-amp*o*np.clip(m,0,1.5)*np.exp(-np.maximum(mejor,0)*4)
def cuerpo(M,pose,h=.026,capucha=True,cierre=True):
    """pose: pecho, cadera, hI/cI/mI (hombro codo muneca izq. de la imagen), hD/cD/mD, pI/rI/tI (pierna), pD/rD/tD."""
    ps=[]; p={k:np.array(v,F) for k,v in pose.items() if k not in('pies',)}
    eje=p['pecho']-p['cadera']; eje/=np.linalg.norm(eje)
    bI=[p['hI'],p['cI'],p['mI']]; bD=[p['hD'],p['cD'],p['mD']]
    cu=p['pecho']+eje*.62
    def sudadera(P):
        d=smin(elip(P,p['pecho'],(.86,.68,.80)),elip(P,p['cadera']+eje*.10,(.84,.70,.62)),.35)
        n=ruido(P,3.1,4); q=P-p['cadera']; alt=q@eje
        d=d-.044*np.sin(alt*8+n*3.2+P[...,0]*2.2)*np.exp(-((alt-.22)/.45)**2)-.016*n
        for b,s in ((bI,11),(bD,23)): d=smin(d,pliegues(P,b,[.36,.335,.30],.058,s),.15)
        dob=np.abs(alt+.40)-.10; bajo=elip(P,p['cadera']+eje*(-.34),(.80,.66,.22)); d=smin(d,bajo,.05)      # elastico de abajo
        for b in (bI,bD):
            v=(b[2]-b[1])/np.linalg.norm(b[2]-b[1]); d=smin(d,caps(P,b[2]-v*.12,b[2]+v*.05,.255,.235)[0],.03); d=smax(d,-caps(P,b[2]+v*.02,b[2]+v*.6,.175,.19)[0],.03)
        if cierre: d=smax(d,-(np.sqrt((P[...,0]-p['pecho'][0]-(P[...,2]-p['pecho'][2])*(eje[0]/max(eje[2],.3)))**2)+np.where(P[...,1]<p['pecho'][1],0,9)-.010)*1.0,.02)
        d=smax(d,-elip(P,cu+eje*.10,(.50,.48,.30)),.06)
        return d
    L=np.array([min(v[i] for v in p.values()) for i in range(3)])-.95; H=np.array([max(v[i] for v in p.values()) for i in range(3)])+.95
    ar=np.array([p[k] for k in('pecho','cadera','hI','cI','mI','hD','cD','mD')]); ps.append(malla('sudadera',sudadera,ar.min(0)-.95,ar.max(0)+.95,h,M['tela']))
    if capucha:
        B=bpy_base(eje)
        def cap(P):
            q=(P-cu)@B.astype(F)    # en ejes del torso: x ancho, y fondo, z arriba
            a=np.arctan2(q[...,1],q[...,0]); atras=.5+.5*np.sin(a); R=.66+.04*atras; r=.19+.15*atras; z0=.02+.20*atras
            d=np.sqrt((np.sqrt(q[...,0]**2+(q[...,1]*1.06)**2)-R)**2+((q[...,2]-z0)*.80)**2)-r
            n=ruido(P,3.4,8); d=d-.030*np.sin(a*7+n*2.5+q[...,2]*5)*(.35+.65*atras)
            d=smin(d,elip(q,(0,.66,-.12),(.60,.28,.42)),.16)
            return d
        ps.append(malla('capucha',cap,cu-1.35,cu+1.35,h,M['tela']))
        for s in (-1,1):
            a=cu+B@np.array([s*.20,-.74,-.02]); cc=arco([a,a+B@np.array([s*.02,-.10,-.26]),a+B@np.array([s*.05,-.06,-.62])],12); ps.append(malla('cordon',lambda P,c=cc:smin(cadena(P,c,[.032]*len(c),.01),caps(P,c[-2],c[-1],.046,.046)[0],.01),np.min(cc,0)-.12,np.max(cc,0)+.12,.014,M['cordon']))
    if 'pI' in p:
        pi=[p['pI'],p['rI'],p['tI']]; pd=[p['pD'],p['rD'],p['tD']]
        def pant(P):
            d=elip(P,p['cadera']-eje*.36,(.74,.60,.46))
            for b,s in ((pi,31),(pd,47)): d=smin(d,pliegues(P,b,[.42,.39,.37],.062,s,8),.16)
            for b in (pi,pd):
                v=(b[2]-b[1])/np.linalg.norm(b[2]-b[1]); d=smax(d,-caps(P,b[2]+v*.10,b[2]+v*.8,.27,.30)[0],.04)
            return d
        ar=np.array(pi+pd+[p['cadera']]); ps.append(malla('pantalon',pant,ar.min(0)-.85,ar.max(0)+.85,h,M['pant']))
    for o in ps: volteada(o)
    return ps
def bpy_base(eje):
    z=np.array(eje,float); x=np.cross([0,1,0],z); x/=np.linalg.norm(x); y=np.cross(z,x); return np.stack([x,y,z],1)   # columnas
def zapato(M,h=.02):
    # origen en el tobillo; la punta mira a -Y, la suela hacia -Z
    def corte(P): return elip(P,(0,-.28,-.28),(.33,.66,.36))
    def arriba(P):
        d=smin(elip(P,(0,-.34,-.30),(.32,.60,.27)),caps(P,(0,.02,-.22),(0,.04,.05),.27,.25)[0],.18); d=smax(d,-(P[...,2]+.46),.02); d=smax(d,-caps(P,(0,.03,.02),(0,.03,.5),.19,.2)[0],.03)
        for i in range(4):
            y=-.18-i*.11; z=.02-i*.052; d=smin(d,cadena(P,arco([(-.17,y,z-.09),(0,y-.01,z-.005),(.17,y,z-.09)],8),[.026]*9,.01),.012)
        return d
    def suela(P):
        q=P.copy(); d2=np.sqrt((q[...,0]/.36)**2+((q[...,1]+.30)/.70)**2)-1; d2=d2*.36; e=np.abs(q[...,2]+.50)-.07; ond=.012*np.sin(np.arctan2(q[...,0]*2,q[...,1]+.3)*46)
        return np.sqrt(np.maximum(d2+.03-ond,0)**2+np.maximum(e,0)**2)+np.minimum(np.maximum(d2+.03-ond,e),0)-.035
    a=volteada(malla('zapato',arriba,(-.6,-1.15,-.75),(.6,.5,.4),h,M['zapato'])); b=volteada(malla('suela',suela,(-.6,-1.2,-.75),(.6,.6,-.3),h*.8,M['suela'])); b.parent=a; return a
# ---------- utileria ----------
def vaso(M,bolitas=True,pajilla=True,alto=.92,r0=.27,r1=.37,largo=.75,inclina=.14):
    """origen en el centro del vaso"""
    g=bpy.data.objects.new('vaso',None); bpy.context.collection.objects.link(g); n=72; obs=[]
    def torno(nom,perfil,m):
        v=[];f=[]
        for r,z in perfil:
            for i in range(n): a=i/n*2*math.pi; v.append((r*math.cos(a),r*math.sin(a),z))
        for k in range(len(perfil)-1):
            for i in range(n): j=(i+1)%n; f.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
        f.append(tuple(range(n))[::-1]); f.append(tuple((len(perfil)-1)*n+i for i in range(n)))
        me=bpy.data.meshes.new(nom); me.from_pydata(v,[],f); me.update(); me.shade_smooth(); me.materials.append(m); o=bpy.data.objects.new(nom,me); bpy.context.collection.objects.link(o); o.parent=g
        mo=o.modifiers.new('b','EDGE_SPLIT'); mo.split_angle=.6; obs.append(o); return o
    a=alto/2; torno('pared',[(r0*.96,-a),(r0,-a+.03),(r1,a),(r1-.018,a),(r0-.015,-a+.05)],M['plastico'])
    k=.62; rk=r0+(r1-r0)*k-.03; torno('liquido',[(r0-.025,-a+.055),(rk,-a+alto*k),(rk-.004,-a+alto*k+.003)],M['liquido'])
    torno('tapa',[(r1+.035,a-.035),(r1+.05,a-.02),(r1+.05,a+.05),(r1+.02,a+.075),(r1-.05,a+.075),(r1-.07,a+.055)],M['marco'])
    if pajilla:
        bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=.062,depth=alto*.9+largo,location=(0,0,(largo)/2+.02)); o=bpy.context.object; o.rotation_euler=(inclina,0,0); bpy.ops.object.shade_smooth(); o.data.materials.append(M['pajilla']); o.parent=g
    if bolitas:
        rd=np.random.RandomState(3); c=[]
        while len(c)<34:
            a2=rd.rand()*6.28; z=-a+.11+rd.rand()**1.5*.42; rm=r0+(r1-r0)*((z+a)/alto)-.085; rr=rm*math.sqrt(.35+.65*rd.rand()); q=np.array([rr*math.cos(a2),rr*math.sin(a2),z])
            if all(np.linalg.norm(q-w)>.112 for w in c) or rd.rand()<.01: c.append(q)
        for q in c:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,radius=.06,location=q); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(M['perla']); o.parent=g
    return g
# ---------- escena ----------
def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def fondo(color,pared=3.2,piso=-2.9,ancho=40,rug=.85,grano=.05,radio=1.6):
    m=mat('papel',color,rug=rug,esp=.12,bump=grano,esc=180); pr=[(-30,0)]+[(pared-radio+radio*math.sin(a),radio-radio*math.cos(a)) for a in np.linspace(0,math.pi/2,24)]+[(pared,30)]
    v=[];f=[]
    for y,z in pr: v+=[(-ancho,y,piso+z),(ancho,y,piso+z)]
    for i in range(len(pr)-1): f.append((2*i,2*i+1,2*i+3,2*i+2))
    me=bpy.data.meshes.new('ciclo'); me.from_pydata(v,[],f); me.update(); me.shade_smooth(); me.materials.append(m); o=bpy.data.objects.new('ciclo',me); bpy.context.collection.objects.link(o); return o
def luz(tipo,pos,mira,energia,tam=.5,color=(1,1,1)):
    l=bpy.data.lights.new('luz',tipo); l.energy=energia; l.color=color
    if tipo=='AREA': l.size=tam
    elif tipo=='SUN': l.angle=tam
    else: l.shadow_soft_size=tam
    if tipo=='SPOT': l.spot_size=1.4; l.spot_blend=.5
    o=bpy.data.objects.new('luz',l); bpy.context.collection.objects.link(o); o.location=pos; o.rotation_euler=(Vector(mira)-Vector(pos)).to_track_quat('-Z','Y').to_euler(); return o
def camara(pos,mira,lente=60,giro=0):
    c=bpy.data.cameras.new('cam'); c.lens=lente; o=bpy.data.objects.new('cam',c); bpy.context.collection.objects.link(o); o.location=pos; o.rotation_euler=((Vector(mira)-Vector(pos)).to_track_quat('-Z','Y').to_matrix().to_4x4()@Matrix.Rotation(giro,4,'Z')).to_euler(); bpy.context.scene.camera=o; return o
def ambiente(col,f):
    w=bpy.data.worlds.new('m'); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(*lin(col),1); b.inputs[1].default_value=f
def render(ruta,w,h,muestras=48,exp=0,vista='Standard',look='None',transparente=False):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=muestras; s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.02
    s.cycles.max_bounces=8; s.cycles.transmission_bounces=8; s.cycles.transparent_max_bounces=8; s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False; s.cycles.sample_clamp_indirect=4
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100; s.render.film_transparent=transparente; s.view_settings.view_transform=vista; s.view_settings.look=look; s.view_settings.exposure=exp; s.render.image_settings.file_format='PNG'; s.render.filepath=ruta; s.render.use_persistent_data=True
    t=time.time(); bpy.ops.render.render(write_still=True); print('render',ruta.split('/')[-1],round(time.time()-t,1),'s')
def paleta(c,oscuro=.30,claro=1.06,tela=1.0,diente=None,lente=.22):
    """juego de materiales de un solo color"""
    return dict(piel=mat('piel',tono(c,claro),rug=.62,esp=.28,bump=.12,esc=70,sss=.12,sheen=.25),oscuro=mat('oscuro',tono(c,oscuro,1.05),rug=.55,esp=.3,bump=.10,esc=60),
        marco=mat('marco',tono(c,.86),rug=.16,esp=.6,coat=1),lente=mat('lente',tono(c,lente),rug=.06,esp=.8,coat=1),tela=mat('tela',tono(c,tela),rug=.92,esp=.12,sheen=.55,bump=.55,esc=42,tejido=True),
        pant=mat('pant',tono(c,.93),rug=.9,esp=.14,sheen=.35,bump=.5,esc=70,tejido=True),cordon=mat('cordon',tono(c,1.12,.85),rug=.8,esp=.2,bump=.4,esc=90),zapato=mat('zapato',tono(c,.97),rug=.42,esp=.4,bump=.08,esc=50),suela=mat('suela',tono(c,1.15,.72),rug=.6,esp=.3),
        ojo=mat('ojo','#f6f2ea',rug=.12,coat=1),pupila=mat('pupila','#0b0706',rug=.08,coat=1),brillo=mat('brillo','#ffffff',emision=2),lengua=mat('lengua',tono(c,.80),rug=.35,esp=.5,coat=.4),diente=mat('diente',diente or '#f3ece0',rug=.25,coat=.6),
        plastico=mat('plastico',tono(c,1.3,.45),rug=.05,trans=1,ior=1.12),liquido=mat('liquido',tono(c,1.1,.8),rug=.25,esp=.5),perla=mat('perla',tono(c,.22),rug=.15,coat=1),pajilla=mat('pajilla',tono(c,.8),rug=.25,coat=.6))
def pon(o,pos,eje_z=None,frente_=None,esc=1):
    """coloca un objeto: su +Z hacia eje_z y su -Y hacia frente_"""
    if eje_z is None: M=Matrix.Identity(3)
    else:
        z=Vector(eje_z).normalized(); f=Vector(frente_ or (0,-1,0)); y=-(f-z*f.dot(z)).normalized(); x=y.cross(z); M=Matrix((x,y,z)).transposed()
    o.matrix_world=Matrix.Translation(Vector(pos))@M.to_4x4()@Matrix.Scale(esc,4); return o
