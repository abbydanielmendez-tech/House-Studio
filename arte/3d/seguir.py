# la misma escena con la cabeza girada en cada direccion: cuadros para una hoja
import sys; IMG=''; exec(open(sys.argv[1]+'/escenas.py',encoding='utf8').read()); limpia(); c=seguidor(''); camara(*CAM['h']); B=c.matrix_world.copy(); pv=B@Vector((0,.1,-.95)); W,H=int(sys.argv[3]),int(sys.argv[4]); nx,ny=int(sys.argv[5]),int(sys.argv[6])
for j in range(ny):
    for i in range(nx):
        y=(i/(nx-1)*2-1)*.82; p=(j/(ny-1)*2-1)*.42; c.matrix_world=Matrix.Translation(pv)@(Euler((0,0,y)).to_matrix()@Euler((p,0,0)).to_matrix()@Euler((0,y*.10,0)).to_matrix()).to_4x4()@Matrix.Translation(-pv)@B; render('%s/s-%d-%d.png'%(sys.argv[2],j,i),W,H,int(sys.argv[7]),exp=.35)
