# v65: Terminal 2 Transport Centre, shaped after the bird's-eye views and aerial photos: a leaf-shaped lattice shell that
# comes to a rounded prow away from the terminal, two wing tips on the terminal side that sweep down low, a white rim
# with a green line round the edge, glass walls set back under the eave, and a drop-shaped glazed skylight (white rim,
# solid white cap at its narrow end) on the crown.
# Until v64 this was the mapped outline as a plain 16 m block (the outline stops 30 m short of the prow, where the car
# park's link bridge passes under the roof).
#
#   python3 tools/v65-t2tc.py map_in.json map_out.json        (runs last, after v63-bridges.py)
#
# The mapped outline (OSM) fixes the place, the centre line, the width at the wing tips, the run of the two long sides
# and the glass wall facing the terminal; the prow, the heights and the skylight are placed by eye from the pictures
# (reference only: nothing from the imagery goes into the map).
# Output
#   bld          : the mapped block becomes kind 't2c' (the glass body's ground storey, 4.5 m, named 제2교통센터)
#   term.t2p     : parts [kind, z0, h, rings, shade, order] drawn in list order after it:
#                  't2g' glass body under the shell (steps of 2.6 m), 't2w' the end of the footbridge under the roof,
#                  't2s' the shell (one part, see below), 't2w' with order 2: the footbridge out to the terminal, its piers
#   term.t2f     : what the page builds the shell from: E roof edge, K skylight with its rim and cap, G skylight glass,
#                  o a point on the centre line, ax the direction of the centre line (toward the prow), fh depth of the
#                  fascia, hg the shell's height on a 3 m grid laid along the centre line (o corner, d cell, n [along,
#                  across], z decimetres row by row); the page lifts the edge, the lattice and the skylight onto it
import json,sys,math
import numpy as np,shapely
from contourpy import contour_generator
from shapely.geometry import Polygon,LineString,Point
from shapely.affinity import affine_transform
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
def polys_pts(g):
    return [] if g.is_empty else [g] if g.geom_type=='Point' else [q for p in getattr(g,'geoms',[]) for q in polys_pts(p)]
def rings(p):                # closed, like the mapped buildings' rings: the page builds a wall per segment
    return [enc(list(p.exterior.coords))]+[enc(list(i.coords)) for i in p.interiors if len(i.coords)>3]
smooth=lambda t:0 if t<=0 else 1 if t>=1 else t*t*(3-2*t)
B=M['bld'];T=M['term']
if T.get('t2p'):sys.exit('this map already has the Terminal 2 Transport Centre (term.t2p)')
t2=next(b for b in B if b[0]=='t2');c2=Polygon(dec(t2[2][0])).centroid
cand=[(i,Polygon(dec(b[2][0]))) for i,b in enumerate(B) if b[0]=='b' and b[1]==16]
ti,F=min(((i,p) for i,p in cand if 4000<p.area<8000),key=lambda t:t[1].centroid.distance(Point(c2.x-88,c2.y+120)))
F=make_valid(F).buffer(0);fc=F.centroid
if fc.distance(Point(c2.x-88,c2.y+120))>40:sys.exit('Transport Centre block not found')
# ---- centre line: the mapped outline's own mirror axis, pointing away from the terminal
def mirror(G,c,a):
    ca,sa=math.cos(2*a),math.sin(2*a)
    return affine_transform(G,[ca,sa,sa,-ca,c[0]-ca*c[0]-sa*c[1],c[1]-sa*c[0]+ca*c[1]])
def iou(A,Bq):return A.intersection(Bq).area/A.union(Bq).area
a0=math.degrees(math.atan2(fc.y-c2.y,fc.x-c2.x));best=(0,0,(0,0))
for da in [x/4 for x in range(-16,17)]:
    ar=math.radians(a0+da);nx,ny=-math.sin(ar),math.cos(ar)
    for o in [x/4 for x in range(-12,13)]:
        cc=(fc.x+nx*o,fc.y+ny*o);v=iou(F,mirror(F,cc,ar))
        if v>best[0]:best=(v,a0+da,cc)
AX=math.radians(best[1]);U=(math.cos(AX),math.sin(AX));N=(-U[1],U[0]);O=best[2]
sv=lambda x,y:((x-O[0])*U[0]+(y-O[1])*U[1],(x-O[0])*N[0]+(y-O[1])*N[1])
xy=lambda s,v:(O[0]+U[0]*s+N[0]*v,O[1]+U[1]*s+N[1]*v)
FS=[sv(x,y) for x,y in F.exterior.coords]
s0=min(s for s,v in FS);WT=max(abs(v) for s,v in FS if s<s0+8)       # the wing tips: nearest the terminal, widest
print('centre line %.2f deg, mirror overlap %.3f; block %.0f m long, wing tips %.1f m either side'%(best[1],best[0],max(s for s,v in FS)-s0,WT))
# ---- the roof in plan (s along the centre line from the wing tips, v across)
# Read off the aerial photo after allowing for its lean (tall things lie 0.48 m per metre of height toward the north-east
# there, measured on the control tower; nothing along the centre line): 86 m between the wing tips, 133 m from them to
# the blunt prow, 56 m wide 34 m short of the prow; the edge facing the terminal runs 5 m ahead of the tips
LEN,WT=133.0,43.0
def half(s):
    t=min(1,max(0,s/LEN));return WT*(1-t**2.2)**.6
side=[(s,half(s)) for s in [LEN*(1-(1-k/90)**2) for k in range(91)]]        # points crowd toward the prow
# ... at the centre, where the bridge from the departures road meets it, and swings back 4 m behind them in a scallop either side
front=[(-5*(1-abs(v/WT)**3)+9*math.sin(math.pi*abs(v)/WT)**2,v) for v in [WT*k/32 for k in range(-31,32)]]
R=Polygon([xy(s0+s,v) for s,v in side]+[xy(s0+s,-v) for s,v in side[::-1]][1:]+[xy(s0+s,v) for s,v in front])
R=make_valid(R).buffer(-2.5,join_style=1).buffer(2.5,join_style=1).buffer(1.2,join_style=1).buffer(-1.2,join_style=1).simplify(.12)
RS=[sv(x,y) for x,y in R.exterior.coords];s1=max(s for s,v in RS)
tips=[xy(*max((p for p in RS if p[1]*sg>0),key=lambda p:abs(p[1]))) for sg in(1,-1)]
# the glass body keeps the mapped walls (2.5 m inside the roof edge at least): the roof reaches far beyond them at the prow,
# which hangs over the car park's link bridge, and over the entrance, where the mapped front is a V 14 m deep with the
# drop-off road running through under the roof
BP=max(polys(R.buffer(-2.5,join_style=1).intersection(F)),key=lambda p:p.area).simplify(.15)
# ---- the shell's height (metres) on a 0.5 m grid
EF,ES,HT,DD=21.0,17.5,29.0,32.0  # edge at the crown of the front arch and along the sides, crown, how far in the crown is reached
TIP,TR=6.0,42.0                  # the wing tips come down to 6 m; the edge is back at full height 42 m from a tip
FH=2.2                           # depth of the white fascia under the edge
def sm(t):
    t=np.clip(t,0,1);return t*t*(3-2*t)
def height(X,Y,D):               # D: distance in from the roof edge (negative outside, so the field runs on smoothly past the edge)
    SS=(X-O[0])*U[0]+(Y-O[1])*U[1]-s0
    edge=ES+(EF-ES)*sm(1-(SS+6)/40)                                             # the edge is highest over the entrance
    Dc=np.clip(D,-8,DD)
    dome=edge+(HT-edge)*(1-(1-Dc/DD)**2)-1.5*sm((SS-85)/45)                     # the prow is 1.5 m lower
    rt=np.minimum(np.hypot(X-tips[0][0],Y-tips[0][1]),np.hypot(X-tips[1][0],Y-tips[1][1]))
    return TIP+(dome-TIP)*(1-(1-np.clip(rt/TR,0,1))**2.6)                       # an arch between the tips, steep where it springs
x0,y0,x1,y1=R.bounds;S=.5
xs=np.arange(x0-2,x1+2,S);ys=np.arange(y0-2,y1+2,S);X,Y=np.meshgrid(xs,ys)
inside=shapely.contains_xy(R,X,Y)
D=np.zeros_like(X);D[inside]=shapely.distance(R.exterior,shapely.points(X[inside],Y[inside]))
H=np.where(inside,height(X,Y,D),0.0)
cg=contour_generator(xs,ys,H)
def band(lo,hi,clip):
    out=[]
    for pts,offs in zip(*cg.filled(lo,hi)):
        rs=[pts[offs[i]:offs[i+1]] for i in range(len(offs)-1)]
        if len(rs[0])>3:out.append(Polygon(rs[0],[r for r in rs[1:] if len(r)>3]))
    return make_valid(shapely.unary_union(out)).intersection(clip) if out else Polygon()
P=[]
def add(kind,z0,h,g,f=1,o=1,amin=12,simp=.3):
    for p in polys(g):
        p=p.simplify(simp)
        if p.area>=amin:P.append([kind,round(z0,2),round(h,2),rings(p),f,o])
top=float(H.max())
# glass body: everything more than 0.9 m below the shell's surface, in steps of 2.6 m (its top is hidden under the shell)
zp=4.5;z=TIP+2.6
while z<top-1:
    add('t2g',zp,z,band(z+.9,1e9,BP),1,1,30);zp=z;z+=2.6
nb=len(P)
# the footbridge (v66: carried on to the terminal): an enclosed white tube 7 m wide from the glass wall under the arch, over the
# drop-off road and the two departures decks (5 m clear of them), into Terminal 2's landside wall, on slim piers where the
# ground is free. The end under the roof goes before the shell, which covers it; the rest comes after everything here and
# takes its own place in the draw order (order 2), because traffic passes under it. The joint is 2 m in under the roof
# edge: the shell's fascia hides the tube's top beyond that, and nearer the edge the tube shows below the fascia.
BW=3.5
DKS=[(LineString([(q[0],q[1]) for q in d['pts']]).buffer(d['w']/2,cap_style=2),max(q[2] for q in d['pts'])) for d in T.get('decks',[]) if not d.get('br')]
GRS=[(LineString(dec(r)),{'m':7,'t':5,'p':4.5,'l':4,'s':3,'sa':3}[k]) for k in('m','t','p','l','s','sa') for r in M['road'].get(k,[]) if len(r)>=4]
fw=LineString([xy(s0+40,0),xy(s0-8,0)]).intersection(F.exterior);sf=min(sv(g.x,g.y)[0]-s0 for g in polys_pts(fw))+.5
T2P=make_valid(Polygon(dec(t2[2][0]))).buffer(0)
tw=LineString([xy(s0-8,0),xy(s0-200,0)]).intersection(T2P.exterior);sw=max(sv(g.x,g.y)[0]-s0 for g in polys_pts(tw))-1.0
sr=min(s for s,v in RS if abs(v)<4)-s0+2
tube=lambda a,b,hw=BW:Polygon([xy(s0+a,-hw),xy(s0+b,-hw),xy(s0+b,hw),xy(s0+a,hw)])
zd=max([z for g,z in DKS if g.intersects(tube(sw,sf))]+[0.0]);BZ0=round(zd+5.0,1);BZ1=round(BZ0+3.6,1)
add('t2w',BZ0,BZ1,tube(sr-.5,sf),1,1,12,0)
# the shell is one part: the page draws it as a curved surface from the height grid below; this block (the roof plan up to
# the height of the side edge) only stands in for it where the page needs a plain solid (ground shadow, what it hides)
add('t2s',0,ES,R,1,1,12,.12)
add('t2w',BZ0,BZ1,tube(sw,sr),1,2,12,0)
def rclr(G):
    n=[g.distance(G)-hw for g,hw in GRS if g.distance(G)<40];return min(n) if n else 99
free=[a for a in np.arange(sw+8,min(sf,-2)-4,.5) if rclr(tube(a-.9,a+.9,BW-.4))>=1 and not any(g.distance(tube(a-.9,a+.9,BW-.4))<2.5 for g,z in DKS)]
piers=[]
for want in((sw+min(sf,0))/2,):
    if free:piers.append(min(free,key=lambda a:abs(a-want)))
for a in piers:
    for sg in(1,-1):add('t2w',0,BZ0,Point(xy(s0+a,sg*(BW-1.1))).buffer(.7,8),1,2,.1,0)
print('roof %.0f x %.0f m, wing tips %.1f m, edge %.1f m at the sides and %.1f m over the entrance, crown %.1f m; body %d parts'%(s1-s0,2*WT,TIP,ES,EF,top,nb))
print('footbridge %.0f m from the glass wall to the terminal wall, %.1f to %.1f m up (decks %.1f m); piers at %s m'%(sf-sw,BZ0,BZ1,zd,', '.join('%.0f'%a for a in piers) or 'none'))
# the height grid: 3 m cells along (s) and across (v) the centre line, decimetres, row by row from the corner hg.o
GS=3.0;sa,va=s0-12,-(WT+9);ns=int((s1-s0+24)/GS)+2;nv=int((2*WT+18)/GS)+2
GX=np.array([[xy(sa+GS*i,va+GS*j)[0] for i in range(ns)] for j in range(nv)]);GY=np.array([[xy(sa+GS*i,va+GS*j)[1] for i in range(ns)] for j in range(nv)])
gp=shapely.points(GX,GY);GD=shapely.distance(R.exterior,gp)*np.where(shapely.contains_xy(R,GX,GY),1,-1)
HG=height(GX,GY,GD)
# ---- the skylight: a drop 73 m long and 41 m wide with its round end toward the terminal: an oval of glass in a white
# rim 2.6 m wide, and the narrow end beyond the oval is a solid white hood
SA,SL,SW=7.0,73.0,20.5
f=lambda t:math.sqrt(t)*(1-t)**.9
fm=f(.5/1.4)
drop=[(SA+SL*t,SW*f(t)/fm) for t in [(.5-.5*math.cos(math.pi*k/60)) for k in range(61)]]
K=Polygon([xy(s0+s,v) for s,v in drop]+[xy(s0+s,-v) for s,v in drop[::-1]][1:-1]).buffer(0).buffer(-3.5,join_style=1).buffer(3.5,join_style=1)
oval=Polygon([xy(s0+SA+SL*.345*(1+math.cos(a)),(SW+6)*math.sin(a)) for a in [2*math.pi*k/72 for k in range(72)]])
G=max(polys(K.buffer(-2.6,join_style=1).intersection(oval)),key=lambda p:p.area).buffer(-4,join_style=1).buffer(4,join_style=1)
oc=xy(s0+SA+SL*.36,0)
T['t2p']=P
T['t2f']={'E':enc(list(R.exterior.coords)[:-1]),'K':enc(list(K.simplify(.15).exterior.coords)[:-1]),'G':enc(list(G.simplify(.15).exterior.coords)[:-1]),
          'o':[round(oc[0],1),round(oc[1],1)],'ax':[round(U[0],5),round(U[1],5)],'fh':FH,
          'hg':{'o':[round(v,2) for v in xy(sa,va)],'d':GS,'n':[ns,nv],'z':[int(round(float(v)*10)) for v in HG.ravel()]}}
B[ti][0]='t2c';B[ti][1]=4.5;B[ti][2]=rings(BP)
while len(B[ti])<4:B[ti].append('')
B[ti][3]='제2교통센터'
print('skylight %.0f x %.0f m, glass %.0f m2'%(SL,2*SW,G.area))
json.dump(M,open(sys.argv[2],'w'),separators=(',',':'))
print('wrote',sys.argv[2])
