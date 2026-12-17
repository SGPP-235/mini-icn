# v63: the two sea bridges (Incheon Bridge 'ib', Yeongjong Bridge 'yj') get a centre line that follows the mapped
# carriageways, a height profile, and their roadways as hidden deck chunks.
#
#   python3 tools/v63-bridges.py map_in.json map_out.json
#
# Before v63 each bridge was a straight model on a fixed axis: it sat 6 m (ib) and 13 m (yj) beside the mapped
# roads, the Incheon Bridge roadway was drawn a second time 60 m below its own main span, and the main spans stood
# 18 m (ib) and 74 m (yj) from where the pylons and towers really are (measured on Esri World Imagery, reference
# only: nothing from the imagery goes into the map).
#
# Output
#   bridges.<k> = {ax:[x,y,z,c,...] centre line in decimetres (z = top of deck, c = from the centre line to the
#                  middle of each carriageway: the deck edge is 10.1 m beyond that), s0: station of the middle of
#                  the main span in metres}
#   term.decks  : the roadways on the bridges are chunks with br:<k> and the profile height. The page does not draw
#                 them (the bridge draws its own deck); they only carry the vehicles. On Yeongjong Bridge the two
#                 inner lines are moved onto the drawn carriageways of the top deck and the two outer lines get
#                 low:1 (lower deck: their traffic is not shown).
#   road.m, road.r : the Yeongjong Bridge stretch is cut out (its roads become chunks, its rails are drawn by the
#                 bridge on the lower deck).
import json,math,sys,collections
from shapely.geometry import LineString,Point,Polygon,MultiLineString
from shapely.ops import substring,unary_union

src,dst=sys.argv[1],sys.argv[2]
D=json.load(open(src))
if isinstance(D.get('bridges',{}).get('ib'),dict):sys.exit('this map already has v63 bridges')
OLD=D['bridges']                                     # {k:[x,y,axis angle]}
def dec(a):
    o=[];x=y=0
    for i in range(0,len(a),2):x+=a[i];y+=a[i+1];o.append((x/10,y/10))
    return o
def enc(p):
    o=[];px=py=0
    for x,y in p:
        X,Y=round(x*10),round(y*10);o+=[X-px,Y-py];px,py=X,Y
    return o
r1=lambda v:round(v,1)
DK=D['term']['decks']
smooth=lambda t:0 if t<=0 else 1 if t>=1 else t*t*(3-2*t)

def frame(k,shift):
    x,y,a=OLD[k];a=math.radians(a);u=(math.cos(a),math.sin(a))
    return (x+u[0]*shift,y+u[1]*shift),u,(-u[1],u[0])

def resample(C,extra,step=40):
    st=set([0,C.length]+[C.project(Point(p)) for p in C.coords]+list(extra))
    s=0
    while s<C.length:st.add(s);s+=step
    st=sorted(x for x in st if 0<=x<=C.length);out=[st[0]]
    for x in st[1:]:
        if x-out[-1]>.5:out.append(x)
    return out

# ---------------------------------------------------------------- Incheon Bridge
# Both carriageways are chains of 'm' deck chunks inside the bridge outline (the biggest infra.br polygon).
BR=sorted([Polygon(dec(r[0] if isinstance(r[0],list) else r)) for r in D['infra']['br']],key=lambda p:-p.area)
def chains(items):
    P=dict(items);start=collections.defaultdict(list);used=set();out=[]
    for i,p in items:start[(round(p[0][0]/2),round(p[0][1]/2))].append(i)
    def nxt(pt):
        kx,ky=round(pt[0]/2),round(pt[1]/2)
        for dx in(-1,0,1):
            for dy in(-1,0,1):
                for j in start.get((kx+dx,ky+dy),[]):
                    if j not in used and math.dist(P[j][0],pt)<2.5:return j
    heads=[i for i in P if not any(math.dist(P[j][-1],P[i][0])<2.5 for j in P if j!=i)]
    for h in heads+list(P):
        if h in used:continue
        ch=[h];used.add(h)
        while True:
            j=nxt(P[ch[-1]][-1])
            if j is None:break
            ch.append(j);used.add(j)
        out.append(ch)
    return out
pb=BR[0].buffer(40)
sel=[(i,[tuple(q[:2]) for q in d['pts']]) for i,d in enumerate(DK) if d['cls']=='m' and pb.contains(Point(d['pts'][len(d['pts'])//2][:2]))]
ch=sorted(chains(sel),key=lambda c:-len(c))[:2];PS=dict(sel)
def chain_line(c):
    o=[]
    for i in c:
        for q in PS[i]:
            if not o or math.dist(o[-1],q)>.05:o.append(q)
    return LineString(o)
LA,LB=chain_line(ch[0]),chain_line(ch[1])
if LA.coords[0][0]>LA.coords[-1][0]:LA,LB,ch=LB,LA,ch[::-1]         # A runs from Yeongjong (west) to Songdo
LBr=LineString(LB.coords[::-1])
mid=[];s=0
while s<=LA.length:
    a=LA.interpolate(s);b=LBr.interpolate(LBr.project(a))
    if a.distance(b)<24:mid.append(((a.x+b.x)/2,(a.y+b.y)/2))
    s+=10
C=LineString(mid).simplify(.25)
c0,u0,n0=frame('ib',-18);S0=C.project(Point(c0))
# the model starts where both carriageways run side by side at viaduct level: the chunks before that belong to
# the Yeongjong landing (they spread out towards the toll plaza) and stay ordinary decks
# The carriageways are 13 m apart on most of the bridge and spread to 24 m towards the landing: the deck follows them
# (half the distance between their centre lines goes into ax, smoothed over 120 m, never less than the normal 6.6 m)
sep=lambda s:LA.distance(C.interpolate(s))+LBr.distance(C.interpolate(s))
def half(s):
    v=[sep(min(C.length,max(0,s+k)))/2 for k in range(-60,61,20)];return min(12.5,max(6.6,sum(v)/len(v)))
flag=[];sa=0
for c in ch:
    f=[i for i in c if min(q[2] for q in DK[i]['pts'])>=12.9 or C.project(Point(DK[i]['pts'][0][:2]))>2000]
    f=[i for i in f if max(C.distance(Point(q[:2])) for q in DK[i]['pts'])<=16]
    flag+=f;sa=max(sa,min(C.project(Point(q[:2])) for i in f for q in DK[i]['pts']))
sb=C.length
VZ=18                                                 # the 50 m span viaducts
def z_ib(s):
    d=abs(s-S0)
    main=78-1.875e-5*d*d if d<=800 else 66-.03*(d-800)   # 74 m of clearance under the main span, 3 % grades
    if d>=2200:main=VZ+6*(1-min(1,(d-2200)/400))**2      # sag curve onto the viaduct
    base=13+(VZ-13)*smooth((s-sa)/600)                   # joins the landing chunks at 13 m
    e=sb-s                                               # Songdo end: the slip roads join 121 m before it, 6.7 m up
    base=min(base,6.7*e/121 if e<121 else 6.7+(VZ-6.7)*smooth((e-121)/500))
    return max(main,base) if d<2600 else base
Cm=substring(C,sa,sb)
st=resample(Cm,[S0-sa+k for k in(-2600,-2200,-1629,-800,-740,-400,0,400,740,800,1629,2200,2600)],40)
ax=[]
for s in st:
    p=Cm.interpolate(s);ax+=[round(p.x*10),round(p.y*10),round(z_ib(sa+s)*10),round(half(sa+s)*10)]
B={'ib':{'ax':ax,'s0':r1(S0-sa)}}
nflag=0
for i in flag:
    d=DK[i];ss=[C.project(Point(q[:2])) for q in d['pts']]
    if min(ss)<sa-1:continue
    # a chunk is at most 120 m long: the profile is all but straight over that length
    d['pts']=[[q[0],q[1],r1(z_ib(max(sa,s)))] for q,s in zip(d['pts'],ss)];d['br']='ib';d['lv']=3;nflag+=1
print('ib: centre line %.0f m, model %.0f m from %.0f, main span at %.0f, chunks %d, top %.1f m'%(C.length,sb-sa,sa,S0-sa,nflag,z_ib(S0)))

# ---------------------------------------------------------------- Yeongjong Bridge
# Four motorway lines (upper and lower deck, both ways) and two rail lines run side by side in road.m / road.r.
c1,u1,n1=frame('yj',-74)
RM=[LineString(dec(r)) for r in D['road']['m']];RR=[LineString(dec(r)) for r in D['road']['r']]
def cross(d,lines):
    p=(c1[0]+u1[0]*d,c1[1]+u1[1]*d);cs=LineString([(p[0]-n1[0]*70,p[1]-n1[1]*70),(p[0]+n1[0]*70,p[1]+n1[1]*70)]);t=[]
    for l in lines:
        if l.length>300 and l.intersects(cs):
            q=l.intersection(cs).centroid;t.append((q.x-p[0])*n1[0]+(q.y-p[1])*n1[1])
    return sorted(t)
ok={}
for d in range(-2600,1800,10):
    t=cross(d,RM)
    if len(t)==4 and 22<t[-1]-t[0]<32:ok[d]=(t[0]+t[-1])/2
dlo=dhi=0
while dlo-10 in ok:dlo-=10
while dhi+10 in ok:dhi+=10
dlo+=20;dhi-=20
# centre line from the island (old +d, west) to the mainland
cen=[(c1[0]+u1[0]*d+n1[0]*ok[d],c1[1]+u1[1]*d+n1[1]*ok[d]) for d in range(dhi,dlo-1,-10)]
C2=LineString(cen).simplify(.4);S2=C2.project(Point(c1[0]+n1[0]*ok[0],c1[1]+n1[1]*ok[0]));L2=C2.length
YT=36                                                 # top deck; the lower deck with the railway is 12 m below
def z_yj(s):return YT*min(smooth(s/520),smooth((L2-s)/520))
st=resample(C2,[S2+k for k in(-1400,-275,-150,0,150,275,1400)],30)
ax=[]
for s in st:
    p=C2.interpolate(s);ax+=[round(p.x*10),round(p.y*10),round(z_yj(s)*10),74]
B['yj']={'ax':ax,'s0':r1(S2)}
cor=C2.buffer(21,cap_style=2)
def parts(g):
    if g.is_empty:return []
    if g.geom_type=='LineString':return [g]
    return [x for x in getattr(g,'geoms',[]) if x.geom_type=='LineString']
nm=[];nr=[];cut=0;IN=[]
for l in RM:
    ins=[x for x in parts(l.intersection(cor)) if x.length>200]
    if not ins:nm.append(l);continue
    for o in parts(l.difference(unary_union(ins).buffer(.01))):
        if o.length>1:nm.append(o)
    IN+=ins
# Seen from above only the top deck shows: the two inner lines are its carriageways and move onto the drawn ones
# (7.4 m either side of the centre line, eased in over 150 m from each end so they still meet the ground roads);
# the two outer lines are the lower deck ('low': its traffic is out of sight).
def side(x):
    p=x.interpolate(.5,normalized=True);s=C2.project(p);q=C2.interpolate(s);e=C2.interpolate(min(L2,s+1));q0=C2.interpolate(max(0,s-1))
    return (e.x-q0.x)*(p.y-q.y)-(e.y-q0.y)*(p.x-q.x)
IN.sort(key=side)
for i,x in enumerate(IN):
    cut+=1;L=x.length;n=max(1,math.ceil(L/25));pts=[];low=len(IN)==4 and i in(0,3)
    for k in range(n+1):
        p=x.interpolate(L*k/n);s=C2.project(p);px,py=p.x,p.y
        if not low:
            q=C2.interpolate(s);t=math.dist((px,py),(q.x,q.y));w=min(smooth(L*k/n/150),smooth((L-L*k/n)/150))
            if t>.5:f=(t+(7.4-t)*w)/t;px,py=q.x+(px-q.x)*f,q.y+(py-q.y)*f
        pts.append([r1(px),r1(py),r1(z_yj(s))])
    d={'cls':'m','lv':3,'w':14,'pts':pts,'br':'yj'}
    if low:d['low']=1
    DK.append(d)
for l in RR:
    ins=[x for x in parts(l.intersection(cor)) if x.length>200]
    if not ins:nr.append(l);continue
    for o in parts(l.difference(unary_union(ins).buffer(.01))):
        if o.length>1:nr.append(o)
def snap(lines,chunks):
    # outside parts end a hair short of the cut: put their end points back on the chunk ends
    E=[tuple(d['pts'][j][:2]) for d in chunks for j in(0,-1)]
    out=[]
    for l in lines:
        p=list(l.coords)
        for j in(0,-1):
            for e in E:
                if 0<math.dist(p[j],e)<.3:p[j]=e
        out.append(p)
    return out
YC=[d for d in DK if d.get('br')=='yj']
D['road']['m']=[enc(p) for p in snap(nm,YC)]
D['road']['r']=[enc(list(l.coords)) for l in nr]
print('yj: model %.0f m (old axis %d..%d), main span at %.0f, road lines cut %d, rails kept %d of %d'%(L2,dlo,dhi,S2,cut,len(nr),len(RR)))
D['bridges']=B
json.dump(D,open(dst,'w'),separators=(',',':'))
print('wrote',dst)
