import math, numpy as np, os, pickle
from PIL import Image, ImageDraw, ImageFilter
import shapely
LAT0,LON0=37.4628,126.4388;KX=111.32*math.cos(math.radians(LAT0))*1000;KY=110.57*1000
R=21500;RES=20
def tile(z,x,y):
    fn=f'tiles/{z}_{x}_{y}.png'
    if not os.path.exists(fn):
        os.makedirs('tiles',exist_ok=True);os.system(f'curl -s -m 30 -o {fn} https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png')
    a=np.asarray(Image.open(fn).convert('RGB')).astype(np.float32);return a[:,:,0]*256+a[:,:,1]+a[:,:,2]/256-32768
z=13;n=2**z
lo0,lo1=LON0-R/KX,LON0+R/KX;la0,la1=LAT0-R/KY,LAT0+R/KY
fx=lambda lo:(lo+180)/360*n;fy=lambda la:(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n
x0,x1=int(fx(lo0)),int(fx(lo1));y0,y1=int(fy(la1)),int(fy(la0))
M=np.block([[tile(z,x,y) for x in range(x0,x1+1)] for y in range(y0,y1+1)])
N=int(2*R/RES);xs=-R+(np.arange(N)+.5)*RES;ys=R-(np.arange(N)+.5)*RES
lon=LON0+xs/KX;lat=LAT0+ys/KY
px=np.clip(((fx(lon)-x0)*256).astype(int),0,M.shape[1]-1);py=np.clip(((fy(lat)-y0)*256).astype(int),0,M.shape[0]-1)
E=np.maximum(M[np.ix_(py,px)],0)
def blur(a,s):
    r=int(s*3);x=np.arange(-r,r+1);k=np.exp(-x*x/(2*s*s));k/=k.sum()
    a=np.apply_along_axis(lambda v:np.convolve(np.pad(v,r,mode='edge'),k,'valid'),0,a)
    return np.apply_along_axis(lambda v:np.convolve(np.pad(v,r,mode='edge'),k,'valid'),1,a)
E=blur(E.astype(np.float64),2.2)
# masks
m=pickle.load(open('masks.pkl','rb'))
def raster(g):
    im=Image.new('L',(N,N),0);d=ImageDraw.Draw(im)
    for p in getattr(g,'geoms',[g]):
        if p.geom_type!='Polygon':continue
        f=lambda cs:[((x+R)/RES,(R-y)/RES) for x,y in cs]
        d.polygon(f(p.exterior.coords),fill=255)
        for h in p.interiors: d.polygon(f(h.coords),fill=0)
    return np.asarray(im)>0
land=raster(m['land'].simplify(10));wat=raster(m['water'].simplify(5)) if m['water'] else np.zeros_like(land);air=raster(m['airport'].buffer(-60))
mask=land&~wat&~air
mask_f=blur(mask.astype(np.float64),1.2)
gy,gx=np.gradient(E,RES);gy=-gy
az=math.radians(279.66);alt=math.radians(40)
lx,ly,lz=math.sin(az)*math.cos(alt),math.cos(az)*math.cos(alt),math.sin(alt)
ex=1.8;nx,ny,nz=-gx*ex,-gy*ex,np.ones_like(E);nn=np.sqrt(nx*nx+ny*ny+nz*nz)
sh=(nx*lx+ny*ly+nz*lz)/nn-lz
# fade relief on very low ground (reclaimed flats, noise)
k=np.clip((E-4)/18,0,1)
sh=sh*k*mask_f
# hypsometric: higher ground slightly darker/greener mass
A=np.zeros((N,N,4),np.uint8)
neg=sh<0
a=np.clip(np.abs(sh)*(420),0,150)
A[...,0]=np.where(neg,22,255);A[...,1]=np.where(neg,30,246);A[...,2]=np.where(neg,26,214);A[...,3]=np.where(neg,a,a*.55).astype(np.uint8)
Image.fromarray(A,'RGBA').save('/tmp/ov/hill2.png',optimize=True)
# elevation for tree/terrain lift: 8-bit elevation (m, capped 255) at 40m
Ei=np.clip(E*mask_f,0,255).astype(np.uint8)
Image.fromarray(Ei,'L').resize((N//2,N//2),Image.BILINEAR).save('/tmp/ov/elev.png',optimize=True)
print(N,os.path.getsize('/tmp/ov/hill2.png')//1000,'KB',os.path.getsize('/tmp/ov/elev.png')//1000,'KB',E.max())
