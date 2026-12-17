# v62: Terminal 1 Transport Centre shaped after the architect's model and aerial photos (Terry Farrell's "stork"):
# a stainless-steel shell whose head rises steeply over the railway entrance (the tall front with its stacked eye-shaped
# windows) and sweeps back and down to the terminal side and out along the two half-round wings; the glazed delta over
# the Great Hall, glass strips along the wing crests, the lens-shaped pod on a mast over the hall, the two diamond-lattice
# glass vaults beside the wings with steel domes at the ends facing the hall, and three glazed link halls to the terminal.
# The shell is one height field over the mapped outline, cut into thin level layers (each layer is the part of the
# outline at least that high). The outline and the vault outlines are the mapped ones (OSM); the rest is placed by eye.
# The made-up 30 m block (D.term.tcb) and its layers are removed.
# Parts go to D.term.tcp as [kind, z0, h, rings, shade, order]; s1.js draws them in list order (order<0: before the shell).
# D.term.tcf holds what s2.js paints on the shell: G (glazed delta), gf (where its beams fan out from), W (wing glass
# strips), win (front window bands: [x, y, mid height, half height, half width, face direction x, y]), cap (vault domes [x, y, r]),
# pod (the pod's centre and the direction of its long axis: [x, y, ux, uy]).
# Runs last, after v62-term.py.   usage: python3 v62-tc.py map_in.json map_out.json
import json,sys,math
import numpy as np,shapely
from contourpy import contour_generator
from shapely.geometry import Polygon,LineString,Point
from shapely.affinity import scale,rotate,translate
from shapely.validation import make_valid
M=json.load(open(sys.argv[1]))
def dec(r):
    x=y=0;o=[]
    for i in range(0,len(r),2):x+=r[i];y+=r[i+1];o.append((x/10,y/10))
    return o
def enc(c):
    o=[];px=py=0
    for x,y in c:
        X,Y=round(x*10),round(y*10);o+=[X-px,Y-py];px,py=X,Y
    return o
def polys(g):
    g=make_valid(g)
    if g.is_empty:return []
    if g.geom_type=='Polygon':return [g]
    return [q for p in getattr(g,'geoms',[]) for q in polys(p)]
def rings(p):
    return [enc(list(p.exterior.coords)[:-1])]+[enc(list(i.coords)[:-1]) for i in p.interiors if len(i.coords)>3]
B=M['bld'];T=M['term'];CX,CY=1230,-1722
if T.get('tcp'):sys.exit('this map already has a remodelled Transport Centre (term.tcp): run the tool on the output of v60-overlap.py')
ti=next(i for i,b in enumerate(B) if b[0]=='tc')
F=make_valid(Polygon(dec(B[ti][2][0]))).buffer(0)
vi=[i for i,b in enumerate(B) if b[0]=='b' and b[1]==11 and Polygon(dec(b[2][0])).centroid.distance(Point(CX,CY))<160]
V=[make_valid(Polygon(dec(B[i][2][0]))).buffer(0) for i in vi]
P=[]
def add(kind,z0,h,g,f=1,o=1,amin=40,simp=.35):
    for p in polys(g):
        p=p.simplify(simp)
        if p.area>=amin:P.append([kind,round(z0,2),round(h,2),rings(p),f,o])
def hall(pts,w,h,kind='tcg'):
    cut=F.buffer(-1.5)
    for k,(d,z0,z1,f) in enumerate([(0,0,h*.62,.94),(1.3,h*.62,h*.84,1.0),(3,h*.84,h,1.1)]):
        add(kind,z0,z1,LineString(pts).buffer(w/2-d,cap_style=2,join_style=1).difference(cut),f,-1)
hall([(1160,-1626),(1132,-1588)],22,9)
hall([(1214,-1602),(1230,-1549)],14,8)
hall([(1132,-1653),(1090,-1658),(1068,-1646)],12,8)
# ---- the shell height field (metres, on a 0.5 m grid)
R=10.4                       # wing section: half-round, 10.4 m at the crest
PF=(1232,-1783)              # the head: the front point over the railway entrance
PC=(1240,-1770)              # where the roof is highest
HA,HB=(1228,-1783),(1280,-1752)   # the head's front face
HL=math.dist(HA,HB);HD=((HB[0]-HA[0])/HL,(HB[1]-HA[1])/HL)
HMAX,HLOW=27.0,11.0          # crown at the head, roof at the far corners
LX,LY=115.0,205.0            # crown falloff across and along the body (toward the terminal)
def field(X,Y,d):
    rr=np.sqrt(((X-PC[0])/LX)**2+(np.maximum(Y-PC[1],0)/LY)**2)
    C=HLOW+(HMAX-HLOW)*np.clip(1-rr,0,1)**1.15
    # the head (its south-east face, the one with the windows) rises much more steeply than the sides
    t=np.clip(((X-HA[0])*HD[0]+(Y-HA[1])*HD[1])/HL,0,1);qx=X-HA[0]-HD[0]*HL*t;qy=Y-HA[1]-HD[1]*HL*t
    m=1+9*np.exp(-(qx*qx+qy*qy)/24**2)
    de=d*m
    ze=np.where(de<R,np.sqrt(np.maximum(0,R*R-(R-np.minimum(de,R))**2)),R+.36*(de-R))
    return np.minimum(ze,C)
x0,y0,x1,y1=F.bounds;S=.5
xs=np.arange(x0-2,x1+2,S);ys=np.arange(y0-2,y1+2,S);X,Y=np.meshgrid(xs,ys)
inside=shapely.contains_xy(F,X,Y)
D=np.zeros_like(X);D[inside]=shapely.distance(F.exterior,shapely.points(X[inside],Y[inside]))
H=np.where(inside,field(X,Y,D),0.0)
cg=contour_generator(xs,ys,H)
def level(z):
    out=[]
    for pts,offs in zip(*cg.filled(z,1e9)):
        rs=[pts[offs[i]:offs[i+1]] for i in range(len(offs)-1)]
        out.append(Polygon(rs[0],rs[1:]))
    return make_valid(shapely.unary_union(out)).intersection(F) if out else Polygon()
B[ti][1]=3.2
ZL=[4.4,5.5,6.6,7.6,8.5,9.3,9.9,10.4]+[round(10.4+.9*k,2) for k in range(1,19)]
ZL=[z for z in ZL if z<=float(H.max())-.05]
zp=3.2;n=len(ZL)
for k,z in enumerate(ZL):
    add('tc',zp,z,level(z),round(.88+.24*k/(n-1),3),1,20);zp=z
print('shell top',round(float(H.max()),1),'levels',n)
def hAt(x,y):
    d=F.exterior.distance(Point(x,y)) if F.contains(Point(x,y)) else 0
    return float(field(np.array(x),np.array(y),np.array(d)))
# ---- the pod: a flat glass-and-steel lens 50 m by 23 m on a mast and four struts over the hall, its long axis toward the head
# It stands on the building's centre line, which is Terminal 1's axis (through the centre of the hall's arcs, term.t1g),
# 195.5 m from that centre. Until v63 its place and direction were read off an aerial photo, where anything 30 m up
# leans sideways: it sat 17 m beside the centre line and 12 degrees askew.
g1=T['t1g'];am=math.radians(g1[5]+g1[6]*g1[7]/2);UA=(math.cos(am),math.sin(am))
PO=(g1[0]+UA[0]*195.5,g1[1]+UA[1]*195.5);AX=math.atan2(-UA[1],-UA[0])
def ell(k):return rotate(scale(Point(0,0).buffer(1,32),25*k,11.5*k),math.degrees(AX),origin=(0,0))
# its underside clears the roof by 6.5 m at the mast and by at least 1.6 m at both ends (the roof rises toward the head)
zr=hAt(*PO);zb=max(zr+6.5,max(hAt(PO[0]+math.cos(AX)*u,PO[1]+math.sin(AX)*u) for u in(-20,0,20))+1.6)
add('tcx',zr,zr+.1,translate(ell(1),*PO))
ca,sa=math.cos(AX),math.sin(AX)
for u,v,r in((0,0,1.4),(-12,-4.5,.6),(-12,4.5,.6),(11,-4,.6),(11,4,.6)):
    lx,ly=PO[0]+ca*u-sa*v,PO[1]+sa*u+ca*v
    add('tcp',hAt(lx,ly)-.3,zb+.6,Point(lx,ly).buffer(r,8),.7,1,.5,.05)
POD=[(.55,0,.7,.8),(.8,.7,1.5,.88),(.95,1.5,2.4,.95),(1,2.4,3.5,1),(.9,3.5,4.4,1.05),(.72,4.4,5.1,1.1),(.45,5.1,5.6,1.15)]
for k,a,b,f in POD:add('tcp',zb+a,zb+b,translate(ell(k),*PO),f)
print('pod',round(zr,1),round(zb,1),'to',round(zb+5.6,1))
# ---- glass vaults: half-round, 22 m wide, a steel dome at the end facing the hall
caps=[]
for v in V:
    add('tcd',0,3,v,.86)
    VA=[(11-math.sqrt(max(0,121-z*z)),z) for z in (4.3,5.6,6.8,7.9,8.9,9.7,10.3)]
    zq=3
    for k,(d,z) in enumerate(VA):add('tcd',zq,z,v.buffer(-d,join_style=1),round(.92+.3*k/(len(VA)-1),3));zq=z
    r=v.minimum_rotated_rectangle;c=list(r.exterior.coords)[:4]
    e=[((c[i][0]+c[(i+1)%4][0])/2,(c[i][1]+c[(i+1)%4][1])/2,math.dist(c[i],c[(i+1)%4])) for i in range(4)]
    ends=sorted(e,key=lambda t:t[2])[:2]   # the midpoints of the two short sides
    a,b=sorted(ends,key=lambda t:math.dist(t[:2],(CX,CY)))
    w=a[2]/2;ux,uy=(b[0]-a[0])/math.dist(a[:2],b[:2]),(b[1]-a[1])/math.dist(a[:2],b[:2])
    caps.append([round(a[0]+ux*w*.8,1),round(a[1]+uy*w*.8,1),round(w*.85,1)])
# ---- what s2.js paints on the shell
G=Polygon([(1108,-1684),(1170,-1648),(1234,-1601),(1247,-1650),(1255,-1700),(1249,-1736),(1205,-1724),(1150,-1704)]).intersection(F.buffer(-6))
body=Point(1210,-1700).buffer(95)
W=F.buffer(-7.4).difference(body)
W=[p for p in polys(W) if p.area>150]
# front windows: eye-shaped bands across the visible (south-east) face of the head, smaller toward the top
fa,fb=(1234,-1785),(1284,-1750);fd=(fb[0]-fa[0],fb[1]-fa[1]);fl=math.hypot(*fd);fd=(fd[0]/fl,fd[1]/fl);fn=(-fd[1],fd[0])
mid=((fa[0]+fb[0])/2,(fa[1]+fb[1])/2)
win=[]
for zm,hz,wd in((6.6,1.7,22),(11.3,1.75,21),(16,1.7,18),(20.5,1.5,13.5)):
    t=0
    while t<30 and hAt(mid[0]+fn[0]*t,mid[1]+fn[1]*t)<zm:t+=.25
    win.append([round(mid[0]+fn[0]*t,1),round(mid[1]+fn[1]*t,1),zm,hz,wd,round(fd[0],3),round(fd[1],3)])
T['tcf']={'gf':[1244,-1748],'G':rings(G),'W':[rings(p)[0] for p in W],'win':win,'cap':caps,'pod':[round(PO[0],1),round(PO[1],1),round(math.cos(AX),4),round(math.sin(AX),4)]}
for i in sorted(vi,reverse=True):del B[i]
T['tcb']=[];T['layers']=[l for l in T.get('layers',[]) if l[0] not in('tc','tcb')];T['tcp']=P
json.dump(M,open(sys.argv[2],'w'),separators=(',',':'),ensure_ascii=False)
print('transport centre:',len(P),'parts,',len(vi),'vaults,',len(win),'window bands')
