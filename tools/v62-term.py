# v62: the terminals checked against aerial views and the airport's bird's-eye pictures, and their roofs rebuilt.
#  Terminal 1  - the mapped outline was up to 9 m out of mirror symmetry (roofs lean in the aerial photos it was traced from):
#                it is replaced by the mean of the outline and its mirror image, so both halves are now identical; gate
#                bridge roots move with the wall.
#              - the silver vault was cut with a circle round the Transport Centre, 60 m too deep and not concentric with the
#                building (the teal airside roof came out 8 to 40 m wide). The hall's two arcs share one centre far beyond
#                the Transport Centre; the vault is now the first 92 m from the landside arc, with upright end walls, and the
#                teal roof behind it is 60 m wide all along. D.term.t1g = [Ox, Oy, R landside, R vault, R airside, first
#                bay angle (deg), bay angle, bays] is what s2.js needs to draw the bays.
#              - roof trim is now the centre line of each teal roof (skylight strips) with masts along it (D.term.mast).
#  Concourse   - centre lines and masts as on Terminal 1; the centre block gets its own low vault (D.term.ccv, D.term.ccg).
#  Terminal 2  - the pier trim lines dated from before the hall was squared (v31) and stuck out of the building at all four
#                joints; they are rebuilt from the present outline.
# Runs after v60-overlap.py and before v62-tc.py.   usage: python3 v62-term.py map_in.json map_out.json
import json,sys,math
import numpy as np,shapely
from contourpy import contour_generator
from shapely.geometry import Polygon,LineString,Point,box
from shapely.affinity import affine_transform
from shapely.ops import unary_union,substring
from shapely.validation import make_valid
M=json.load(open(sys.argv[1]));T=M['term'];B=M['bld']
if T.get('t1g'):sys.exit('this map already has the v62 terminals (term.t1g): run the tool on the output of v60-overlap.py')
def dec(r):
    x=y=0;o=[]
    for i in range(0,len(r),2):x+=r[i];y+=r[i+1];o.append((x/10,y/10))
    return o
def enc(c):
    o=[];px=py=0;last=None
    for x,y in c:
        X,Y=round(x*10),round(y*10)
        if (X,Y)==last:continue
        o+=[X-px,Y-py];px,py=X,Y;last=(X,Y)
    return o
def polys(g,amin=300):
    g=make_valid(g)
    if g.is_empty:return []
    if g.geom_type=='Polygon':return [g] if g.area>=amin else []
    return [q for p in getattr(g,'geoms',[]) for q in polys(p,amin)]
def rings(p):return [enc(list(p.exterior.coords)[:-1])]+[enc(list(i.coords)[:-1]) for i in p.interiors if len(i.coords)>3]
def mirror(G,c,a):
    ca,sa=math.cos(2*a),math.sin(2*a)
    return affine_transform(G,[ca,sa,sa,-ca,c[0]-ca*c[0]-sa*c[1],c[1]-sa*c[0]+ca*c[1]])
def iou(A,Bq):return A.intersection(Bq).area/A.union(Bq).area
def disc(o,r):return Point(o).buffer(r,256)
def prof(k,g,h0,rise,Dd,n,L):
    prev=h0
    for i in range(1,n+1):
        z=h0+rise*math.sqrt(1-(1-i/n)**2);ps=polys(g.buffer(-Dd*i/n,join_style=1).simplify(.6))
        if not ps:break
        for p in ps:L.append([k,round(prev,2),round(z,2),rings(p)])
        prev=z
def stations(line,step,a=0,b=0):
    # points every `step` m along a line, centred, with the unit tangent: [x, y, tx, ty]
    L=line.length-a-b;n=max(1,int(L//step));o=[]
    for i in range(n+1):
        d=a+(L-n*step)/2+i*step;p=line.interpolate(d);q=line.interpolate(min(line.length,d+1));r=line.interpolate(max(0,d-1))
        l=math.hypot(q.x-r.x,q.y-r.y) or 1;o.append([round(p.x,1),round(p.y,1),round((q.x-r.x)/l,3),round((q.y-r.y)/l,3)])
    return o
# ---------------- Terminal 1
b1=next(b for b in B if b[0]=='t1');P0=make_valid(Polygon(dec(b1[2][0]))).buffer(0);tc=M['tc']
c0=P0.centroid;best=max(((iou(P0,mirror(P0,(c0.x,c0.y),math.radians(a))),a) for a in range(0,180,5)))
a0,cc=best[1],(c0.x,c0.y)
for da,dc in((6,25),(.6,2.5),(.06,.25)):
    cand=[]
    for a in np.linspace(a0-da,a0+da,21):
        ar=math.radians(a);nx,ny=-math.sin(ar),math.cos(ar)
        for o in np.linspace(-dc,dc,21):
            c=(cc[0]+nx*o,cc[1]+ny*o);cand.append((iou(P0,mirror(P0,c,ar)),a,c))
    v,a0,cc=max(cand)
AX=math.radians(a0);AD=(math.cos(AX),math.sin(AX))
# orient the axis from landside to airside (away from the Transport Centre)
if (cc[0]-tc[0])*AD[0]+(cc[1]-tc[1])*AD[1]<0:AD=(-AD[0],-AD[1])
print('T1 axis %.2f deg through (%.1f, %.1f), mirror overlap before %.4f'%(a0,cc[0],cc[1],v))
Pm=mirror(P0,cc,AX)
x0,y0,x1,y1=P0.union(Pm).bounds;S=.5
xs=np.arange(x0-8,x1+8,S);ys=np.arange(y0-8,y1+8,S);X,Y=np.meshgrid(xs,ys);pts=shapely.points(X,Y)
def sdf(G):
    d=shapely.distance(G.exterior,pts);return np.where(shapely.contains_xy(G,X,Y),-d,d)
F=(sdf(P0)+sdf(Pm))/2
out=[]
for p,offs in zip(*contour_generator(xs,ys,F).filled(-1e9,0)):
    rs=[p[offs[i]:offs[i+1]] for i in range(len(offs)-1)];out.append(Polygon(rs[0],rs[1:]))
Ps=max(polys(unary_union(out)),key=lambda p:p.area).simplify(.3)
# exactly symmetric: one half and its mirror image
nx,ny=-AD[1],AD[0];far=3000
half=Polygon([(cc[0]-AD[0]*far,cc[1]-AD[1]*far),(cc[0]+AD[0]*far,cc[1]+AD[1]*far),(cc[0]+AD[0]*far+nx*far,cc[1]+AD[1]*far+ny*far),(cc[0]-AD[0]*far+nx*far,cc[1]-AD[1]*far+ny*far)])
Sh=Ps.intersection(half);Ps=max(polys(unary_union([Sh.buffer(.03),mirror(Sh,cc,AX).buffer(.03)]).buffer(-.03)),key=lambda p:p.area).simplify(.15)
print(' outline %d -> %d points, area %.0f -> %.0f m2, overlap now %.4f, largest move %.1f m'%(len(P0.exterior.coords),len(Ps.exterior.coords),P0.area,Ps.area,iou(Ps,mirror(Ps,cc,AX)),Ps.exterior.hausdorff_distance(P0.exterior)))
b1[2]=rings(Ps)
mv=[]
for g in M['gates']:
    for k in('g','g2'):
        p=(g['gx'],g['gy']) if k=='g' else g.get('g2')
        if not p or P0.exterior.distance(Point(p))>3:continue
        q=Ps.exterior.interpolate(Ps.exterior.project(Point(p)));mv.append(math.dist(p,(q.x,q.y)))
        if k=='g':g['gx'],g['gy']=round(q.x,1),round(q.y,1)
        else:g['g2']=[round(q.x,1),round(q.y,1)]
print(' gate bridge roots moved to the new wall:',len(mv),'largest %.1f m'%max(mv))
# the hall's arcs: one centre on the axis
E=np.array(Ps.exterior.coords);rt=np.hypot(E[:,0]-tc[0],E[:,1]-tc[1])
def arcfit(pp):
    best=None
    for t in np.arange(-900,100,.5):
        o=(cc[0]+AD[0]*t,cc[1]+AD[1]*t);r=np.hypot(pp[:,0]-o[0],pp[:,1]-o[1]);s=r.std()
        if best is None or s<best[0]:best=(s,o,r.mean())
    return best
dense=np.array([Ps.exterior.interpolate(d).coords[0] for d in np.arange(0,Ps.exterior.length,2)]);rd=np.hypot(dense[:,0]-tc[0],dense[:,1]-tc[1])
s1,O1,R1=arcfit(dense[rd<200]);print(' landside arc: centre (%.1f, %.1f) R %.1f, spread %.2f m'%(O1[0],O1[1],R1,s1))
r1=np.hypot(dense[:,0]-O1[0],dense[:,1]-O1[1]);hd=r1.max()
air=dense[(r1>R1+140)&(r1<R1+165)];s2=np.hypot(air[:,0]-O1[0],air[:,1]-O1[1]);R2=float(np.median(s2));print(' airside arc about the same centre: R %.1f (hall %.1f m deep), spread %.2f m'%(R2,R2-R1,s2.std()))
O=O1;VD=92.0;RV=R1+VD
V=max(polys(Ps.intersection(disc(O,RV))),key=lambda p:p.area)
T['t1v']=[rings(V.simplify(.2))]
# the bays: 13 between the end walls
vb=np.array([V.exterior.interpolate(d).coords[0] for d in np.arange(0,V.exterior.length,1)]);rr=np.hypot(vb[:,0]-O[0],vb[:,1]-O[1])
mid=vb[(rr>R1+20)&(rr<RV-20)];an=np.degrees(np.arctan2(mid[:,1]-O[1],mid[:,0]-O[0]));axa=math.degrees(math.atan2(AD[1],AD[0]))
hs=float(np.abs((an-axa+180)%360-180).max());NB=13
T['t1g']=[round(O[0],1),round(O[1],1),round(R1,1),round(RV,1),round(R2,1),round(axa-hs,3),round(2*hs/NB,4),NB]
print(' vault: %.0f m deep, half span %.2f deg, %d bays of %.2f deg'%(VD,hs,NB,2*hs/NB))
L=[l for l in T['layers'] if l[0] not in('t1','t1v','t2')]
n=7;prev=32
for i in range(1,n+1):
    d=40*i/n;z=32+11*math.sqrt(1-(1-i/n)**2)
    for p in polys(V.intersection(disc(O,RV-d)).difference(disc(O,R1+d))):L.append(['t1v',round(prev,2),round(z,2),rings(p.simplify(.3))])
    prev=z
base=Ps.difference(disc(O,RV+3));prof('t1',base,22,7,17,6,L)
# centre lines of the teal roofs: the band behind the vault with the two end piers, and the two fingers
band=[]
for th in np.arange(axa-80,axa+80,.5):
    t=math.radians(th);ray=LineString([(O[0]+math.cos(t)*(RV+3),O[1]+math.sin(t)*(RV+3)),(O[0]+math.cos(t)*(R2+1),O[1]+math.sin(t)*(R2+1))]).intersection(base)
    segs=[s for s in getattr(ray,'geoms',[ray]) if s.geom_type=='LineString' and s.length>30]
    if segs:
        s=max(segs,key=lambda s:s.length);m=s.interpolate(.5,normalized=True);band.append((m.x,m.y))
band=LineString(band).simplify(.3);band=substring(band,24,band.length-24)
fing=[]
for f in polys(base.difference(disc(O,R2+2)),3000):
    c=list(f.minimum_rotated_rectangle.exterior.coords)[:4];e=sorted(((math.dist(c[i],c[(i+1)%4]),i) for i in range(4)))
    i=e[0][1];j=(i+2)%4;m1=((c[i][0]+c[(i+1)%4][0])/2,(c[i][1]+c[(i+1)%4][1])/2);m2=((c[j][0]+c[(j+1)%4][0])/2,(c[j][1]+c[(j+1)%4][1])/2)
    if math.dist(m1,O)>math.dist(m2,O):m1,m2=m2,m1
    l=math.dist(m1,m2);u=((m2[0]-m1[0])/l,(m2[1]-m1[1])/l)
    if l<150:continue
    fing.append(LineString([(m1[0]-u[0]*(R2-R1-VD)/2,m1[1]-u[1]*(R2-R1-VD)/2),(m2[0]-u[0]*24,m2[1]-u[1]*24)]))
T['trim']['t1']=[enc(list(band.coords))]+[enc(list(f.coords)) for f in fing]
T['mast']={'t1':stations(band,62)+[s for f in fing for s in stations(f,62,40,0)]}
print(' teal roofs: band centre line %.0f m, %d fingers, %d masts'%(band.length,len(fing),len(T['mast']['t1'])))
# ---------------- Concourse: centre lines, masts, and the vault of the centre block
bc=next(b for b in B if b[0]=='cc');C=make_valid(Polygon(dec(bc[2][0]))).buffer(0)
c=list(C.minimum_rotated_rectangle.exterior.coords)[:4];e=sorted(((math.dist(c[i],c[(i+1)%4]),i) for i in range(4)),reverse=True);i=e[0][1]
u=((c[(i+1)%4][0]-c[i][0])/e[0][0],(c[(i+1)%4][1]-c[i][1])/e[0][0]);w=(-u[1],u[0]);cen=C.centroid
loc=lambda p:((p[0]-cen.x)*u[0]+(p[1]-cen.y)*u[1],(p[0]-cen.x)*w[0]+(p[1]-cen.y)*w[1])
glob=lambda a,b_:(cen.x+u[0]*a+w[0]*b_,cen.y+u[1]*a+w[1]*b_)
E=[loc(p) for p in C.exterior.coords];hw=max(abs(q[1]) for q in E if abs(q[0])>150)     # half width of the wings
blk=[q for q in E if abs(q[1])>hw+6];xa,xb=min(q[0] for q in blk),max(q[0] for q in blk);ya,yb=min(q[1] for q in blk),max(q[1] for q in blk)
ext=max(abs(q[0]) for q in E)
print('concourse: wings %.0f m wide, centre block %.0f x %.0f m'%(2*hw,xb-xa,yb-ya))
g=2.0;mc=(ya+yb)/2;hv=(yb-ya)/2-g
T['ccv']=[rings(Polygon([glob(xa+g,mc-hv),glob(xb-g,mc-hv),glob(xb-g,mc+hv),glob(xa+g,mc+hv)]))]
n=6;prev=31
for i in range(1,n+1):
    th=math.radians(80*i/n);z=31+7*math.sin(th)/math.sin(math.radians(80));ww=hv*math.cos(th);ee=.5*i
    L.append(['ccv',round(prev,2),round(z,2),rings(Polygon([glob(xa+g+ee,mc-ww),glob(xb-g-ee,mc-ww),glob(xb-g-ee,mc+ww),glob(xa+g+ee,mc+ww)]))]);prev=z
T['ccg']=[round(v,2) for v in glob((xa+xb)/2,mc)]+[round(math.degrees(math.atan2(u[1],u[0])),2),round(xb-xa-2*g,1),round(2*hv,1)]
wings=[LineString([glob(-ext+22,0),glob(xa-6,0)]),LineString([glob(xb+6,0),glob(ext-22,0)])]
T['trim']['cc']=[enc(list(l.coords)) for l in wings];T['mast']['cc']=[s for l in wings for s in stations(l,62,20,20)]
# ---------------- Terminal 2: pier trim from the present outline
b2=next(b for b in B if b[0]=='t2');F2=make_valid(Polygon(dec(b2[2][0]))).buffer(0);H2=unary_union([Polygon(dec(r[0])) for r in T['t2v']])
arms=F2.difference(H2.buffer(6))
tr=[]
for p in polys(arms.buffer(-16,join_style=1).simplify(.5),50):tr.append(enc(list(p.exterior.coords)))
T['trim']['t2']=tr
prof('t2',F2.difference(H2.buffer(3)),22,7,17,6,L)
out2=sum(1 for l in tr if not F2.buffer(.5).contains(LineString(dec(l))))
print('T2: %d pier trim loops, %d outside the building'%(len(tr),out2))
T['layers']=L
json.dump(M,open(sys.argv[2],'w'),separators=(',',':'),ensure_ascii=False)
print('roof layers',len(L))
