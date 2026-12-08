import math, io, numpy as np, urllib.request, os, ssl
from PIL import Image
LAT0,LON0=37.4628,126.4388;KX=111.32*math.cos(math.radians(LAT0))*1000;KY=110.57*1000
def tile(z,x,y):
    fn=f'tiles/{z}_{x}_{y}.png'
    if not os.path.exists(fn):
        os.makedirs('tiles',exist_ok=True)
        os.system(f'curl -s -m 30 -o {fn} https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png')
    a=np.asarray(Image.open(fn).convert('RGB')).astype(np.float32)
    return a[:,:,0]*256+a[:,:,1]+a[:,:,2]/256-32768
def make(bbox,z,res,exag,out):
    lo0,la0,lo1,la1=bbox;n=2**z
    fx=lambda lo:(lo+180)/360*n
    fy=lambda la:(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n
    x0,x1=int(fx(lo0)),int(fx(lo1));y0,y1=int(fy(la1)),int(fy(la0))
    M=np.block([[tile(z,x,y) for x in range(x0,x1+1)] for y in range(y0,y1+1)])
    xm0,xm1=(lo0-LON0)*KX,(lo1-LON0)*KX;ym0,ym1=(la0-LAT0)*KY,(la1-LAT0)*KY
    W=int((xm1-xm0)/res);H=int((ym1-ym0)/res)
    xs=xm0+(np.arange(W)+.5)*res;ys=ym1-(np.arange(H)+.5)*res
    lon=LON0+xs/KX;lat=LAT0+ys/KY
    px=np.clip(((fx(lon)-x0)*256).astype(int),0,M.shape[1]-1);py=np.clip(((fy(lat)-y0)*256).astype(int),0,M.shape[0]-1)
    E=np.maximum(M[np.ix_(py,px)],0)
    # smooth a little
    for _ in range(2): E=(E+np.roll(E,1,0)+np.roll(E,-1,0)+np.roll(E,1,1)+np.roll(E,-1,1))/5
    gy,gx=np.gradient(E,res);gy=-gy  # y up
    az=math.radians(315);alt=math.radians(45)
    lx,ly,lz=math.sin(az)*math.cos(alt),math.cos(az)*math.cos(alt),math.sin(alt)
    nx,ny,nz=-gx*exag,-gy*exag,np.ones_like(E);nn=np.sqrt(nx*nx+ny*ny+nz*nz)
    sh=(nx*lx+ny*ly+nz*lz)/nn - lz   # 0 on flat
    img=np.clip(128+sh*260,0,255).astype(np.uint8)
    Image.fromarray(img,'L').save(out,optimize=True)
    print(out,W,H,os.path.getsize(out)//1000,'KB','max elev',E.max(),[round(v) for v in (xm0,ym0,xm1,ym1)])
make((126.33,37.38,126.62,37.56),13,16,2.2,'/mnt/project-files/tiny-icn/hill.png')
make((125.6,36.9,127.3,38.05),10,160,1.6,'/mnt/project-files/tiny-icn/hillwide.png')
