import math, numpy as np, os, pickle, sys
from PIL import Image, ImageDraw, ImageFilter
AZ=float(sys.argv[1])
src=open('hill2.py').read()
pre=src.split('gy,gx=np.gradient')[0]
exec(pre)
gy,gx=np.gradient(E,RES);gy=-gy
az=math.radians(AZ);alt=math.radians(38)
lx,ly,lz=math.sin(az)*math.cos(alt),math.cos(az)*math.cos(alt),math.sin(alt)
ex=1.7;nx,ny,nz=-gx*ex,-gy*ex,np.ones_like(E);nn=np.sqrt(nx*nx+ny*ny+nz*nz)
sh=(nx*lx+ny*ly+nz*lz)/nn-lz
k=np.clip((E-4)/18,0,1);sh=sh*k*mask_f
# layer 1: hypsometric tint (higher ground darker, cooler green), layer 2: shade
def over(dst,rgb,a):
    a=a[...,None];return dst*(1-a)+np.array(rgb,np.float64)*a, None
t=np.clip((E-25)/220,0,1)**.8*mask_f
col=np.zeros((N,N,3));alpha=np.zeros((N,N))
def comp(rgb,a):
    global col,alpha
    rgb=np.broadcast_to(np.asarray(rgb,np.float64),(N,N,3)) if np.ndim(rgb)==1 else rgb
    na=a+alpha*(1-a)
    col=np.where(na[...,None]>0,(rgb*a[...,None]+col*alpha[...,None]*(1-a[...,None]))/np.maximum(na[...,None],1e-6),0);alpha=na
comp([34,52,30],t*.34)
neg=sh<0;a=np.clip(np.abs(sh)*400,0,150)/255
shade=np.where(neg[...,None],np.array([22,30,26.]),np.array([255,244,208.]))
comp(shade,np.where(neg,a,a*.5))
A=np.zeros((N,N,4),np.uint8);A[...,:3]=np.clip(col,0,255);A[...,3]=np.clip(alpha*255,0,255)
Image.fromarray(A,'RGBA').quantize(256,method=Image.FASTOCTREE,dither=Image.NONE).save('/tmp/ov/hill3.png',optimize=True)
# shallow water / tidal flats around every shore, 40 m per pixel
lm=Image.fromarray((land*255).astype(np.uint8)).resize((N//2,N//2),Image.BILINEAR)
L=np.asarray(lm).astype(np.float64)/255
near=np.asarray(lm.filter(ImageFilter.GaussianBlur(28))).astype(np.float64)/255
far=np.asarray(lm.filter(ImageFilter.GaussianBlur(60))).astype(np.float64)/255
rng=np.random.default_rng(3);nz=rng.random((N//2//16+2,N//2//16+2))
noise=np.asarray(Image.fromarray((nz*255).astype(np.uint8)).resize((N//2,N//2),Image.BICUBIC)).astype(np.float64)/255
flat=np.clip(near*2.6-.12+(noise-.5)*.9*np.clip(near*5,0,1),0,1)**1.3*(1-L)
shallow=np.clip(far*2.0,0,1)*(1-L)
S=np.zeros((N//2,N//2,4),np.uint8)
# mud colour where the flats are, pale green-blue further out
mud=np.array([132,128,104.]);sha=np.array([104,140,138.])
fa=flat*.72;sa=shallow*.5*(1-fa)
na=fa+sa
c=(mud*fa[...,None]+sha*sa[...,None])/np.maximum(na[...,None],1e-6)
S[...,:3]=np.clip(c,0,255);S[...,3]=np.clip(na*255,0,255)
Image.fromarray(S,'RGBA').save('/tmp/ov/sea.png',optimize=True)
prev=Image.new('RGB',(N//2,N//2),(77,108,117));prev.paste(Image.fromarray(S,'RGBA'),(0,0),Image.fromarray(S,'RGBA'))
g=Image.fromarray((L*255).astype(np.uint8));prev.paste((119,121,74),(0,0),g)
h=Image.fromarray(A,'RGBA').resize((N//2,N//2));prev.paste(h,(0,0),h)
prev.resize((800,800)).save('/tmp/ov/hill3prev.png')
print(os.path.getsize('/tmp/ov/hill3.png')//1000,'KB',os.path.getsize('/tmp/ov/sea.png')//1000,'KB')
