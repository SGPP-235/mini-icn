# v20: rail tunnels split off, ground roads and decks smoothed (jitter removed, corners rounded) with junctions kept,
# and a fused road surface near the airport so parallel carriageways, junctions and slivers read as one pavement
import json,math,sys,collections
import numpy as np, shapely
from shapely.geometry import LineString,Point,Polygon,MultiLineString
from shapely.ops import unary_union,substring
from shapely.strtree import STRtree
import pyarrow.parquet as pq, pyarrow.compute as pc
d=json.load(open(sys.argv[1]));R=d['road'];DK=d['term']['decks']
def dec(a):
    pts=[];x=y=0
    for i in range(0,len(a),2):x+=a[i];y+=a[i+1];pts.append((x/10,y/10))
    return pts
def enc(cs):
    o=[];px=py=0;last=None
    for c in cs:
        x,y=round(c[0]*10),round(c[1]*10)
        if (x,y)==last:continue
        o+=[x-px,y-py];px,py=x,y;last=(x,y)
    return o
def encpoly(g,mn=1):
    out=[]
    for p in getattr(g,'geoms',[g]):
        if p.geom_type=='Polygon' and p.area>mn:out.append([enc(list(p.exterior.coords))]+[enc(list(h.coords)) for h in p.interiors if Polygon(h).area>mn])
    return out
AC=(420,-520)
# ---- 1. rail: parts in tunnels (Overture rail_flags is_tunnel) are kept apart as 'ur' and not drawn ----
LAT0,LON0=d['o'];KX=111.32*math.cos(math.radians(LAT0))*1000;KY=110.57*1000
T=pq.read_table('/tmp/ov/W_segment.parquet',columns=['subtype','class','rail_flags','geometry'])
T=T.filter(pc.equal(T['subtype'],'rail'))
tun=[];mag=[]
for row in T.to_pylist():
    g=shapely.from_wkb(row['geometry']);g=shapely.transform(g,lambda a:np.column_stack([(a[:,0]-LON0)*KX,(a[:,1]-LAT0)*KY]))
    if row['class']=='monorail':
        for fl in row['rail_flags'] or []:
            if 'is_bridge' in (fl['values'] or []):
                b=fl['between'];mag.append(g if not b else substring(g,b[0],b[1],normalized=True))
    for fl in row['rail_flags'] or []:
        if 'is_tunnel' in (fl['values'] or []):
            b=fl['between'];tun.append(g if not b else substring(g,b[0],b[1],normalized=True))
TM=unary_union([t.buffer(4,cap_style='flat') for t in tun if not t.is_empty])
rg,ru=[],[]
for l in R.get('r',[]):
    g=LineString(dec(l))
    a=g.difference(TM);b=g.intersection(TM)
    for x in getattr(a,'geoms',[a]):
        if x.geom_type=='LineString' and x.length>3:rg.append(enc(x.coords))
    for x in getattr(b,'geoms',[b]):
        if x.geom_type=='LineString' and x.length>3:ru.append(enc(x.coords))
MM=unary_union([t.buffer(2.2,cap_style='flat') for t in mag])
rg2,rm=[],[]
for l in rg:
    g=LineString(dec(l));a=g.difference(MM);b=g.intersection(MM)
    for x in getattr(a,'geoms',[a]):
        if x.geom_type=='LineString' and x.length>3:rg2.append(enc(x.coords))
    for x in getattr(b,'geoms',[b]):
        if x.geom_type=='LineString' and x.length>3:rm.append(enc(x.coords))
rg=rg2;R['rm']=rm;print('maglev guideway pieces',len(rm),'km',round(sum(LineString(dec(x)).length for x in rm)/1000,1))
print('rail ground',len(rg),'tunnel',len(ru),'tunnel km',round(sum(LineString(dec(x)).length for x in ru)/1000,1))
R['r']=rg;R['ur']=ru
# ---- 1b. motorway decks are one carriageway (14 m); roads that run along the approach lights are cut out ----
for dk in DK:
    if dk['cls']=='m':dk['w']=14
CORR=[]
for r in d['air']['rwy']:
    P=dec(r['l']);a0,b0=P[0],P[-1];Lr=math.dist(a0,b0);ux,uy=(b0[0]-a0[0])/Lr,(b0[1]-a0[1])/Lr
    for (ox,oy,sg) in ((a0[0],a0[1],-1),(b0[0],b0[1],1)):
        dx,dy=ux*sg,uy*sg;nx,ny=-dy,dx;h=42
        CORR.append(Polygon([(ox+dx*15+nx*h,oy+dy*15+ny*h),(ox+dx*970+nx*h,oy+dy*970+ny*h),(ox+dx*970-nx*h,oy+dy*970-ny*h),(ox+dx*15-nx*h,oy+dy*15-ny*h)]))
CU=unary_union(CORR);ncut=0
for k in list(R):
    if k in('r','ur','rm'):continue
    out=[]
    for l in R[k]:
        g=LineString(dec(l))
        if not g.intersects(CU) or g.intersection(CU).length<110:out.append(l);continue
        ncut+=1;rest=g.difference(CU.buffer(6))
        for x in getattr(rest,'geoms',[rest]):
            if x.geom_type=='LineString' and x.length>40:out.append(enc(x.coords))
    R[k]=out
print('roads cut along approach lights',ncut)
# ---- 2. smoothing ----
W={'m':14,'l':8.5,'p':12,'t':7.5,'s':5}
F=[]
for k in list(R):
    if k in('r','ur','rm'):continue
    for l in R[k]:P=dec(l);F.append(dict(k=k,c=k[-1],P=[(x,y,0.0) for x,y in P],deck=None))
for dk in DK:F.append(dict(k='deck',c=dk['cls'],P=[tuple(p) for p in dk['pts']],deck=dk))
L=[LineString([p[:2] for p in f['P']]) for f in F];tree=STRtree(L)
# where each end attaches: a shared end stays where it is; an end on another line's middle is re-snapped later
att=[]
for i,f in enumerate(F):
    for e in(0,-1):
        p=Point(f['P'][e][:2])
        for x in tree.query(p.buffer(1.6)):
            if x==i or L[x].distance(p)>1.6:continue
            P=F[x]['P'];de=min(math.dist(P[0][:2],(p.x,p.y)),math.dist(P[-1][:2],(p.x,p.y)))
            if de<0.6:continue
            att.append((i,e,x))
print('T-junction ends',len(att))
def dp3(P,tol):
    if len(P)<3:return P
    g=LineString([p[:2] for p in P]).simplify(tol,preserve_topology=False);keep=set()
    # keep the original vertices DP kept, with their z
    C=list(g.coords);j=0;out=[]
    for p in P:
        if j<len(C) and abs(p[0]-C[j][0])<1e-6 and abs(p[1]-C[j][1])<1e-6:out.append(p);j+=1
    return out if len(out)>=2 else [P[0],P[-1]]
def chaikin(P,it=3,cap=7.0):
    for _ in range(it):
        if len(P)<3:return P
        Q=[P[0]]
        for a,b in zip(P[:-1],P[1:]):
            l=math.dist(a[:2],b[:2])
            if l<1e-6:continue
            q=min(.25,cap/l)
            Q.append(tuple(a[k]+(b[k]-a[k])*q for k in range(3)))
            Q.append(tuple(a[k]+(b[k]-a[k])*(1-q) for k in range(3)))
        Q[1]=P[0] if False else Q[1]
        Q=[P[0]]+Q[2:-1]+[P[-1]] if len(Q)>3 else Q
        # first and last segment keep their end points
        P=Q
    return P
def turn(P):
    t=0
    for a,b,c in zip(P,P[1:],P[2:]):
        u=(b[0]-a[0],b[1]-a[1]);v=(c[0]-b[0],c[1]-b[1])
        t=max(t,abs(math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1])))
    return t
moved=[]
for f in F:
    P=f['P']
    if len(P)<3:continue
    tol=0.8 if f['c'] in 'ts' else 1.2
    Q=dp3(P,tol);Q=chaikin(Q,3,6.0 if f['c'] in 'ts' else 9.0)
    # thin out: drop points closer than 1.5 m or nearly collinear
    g=LineString([q[:2] for q in Q]).simplify(.08)
    keep=[];C=list(g.coords);j=0
    for q in Q:
        if j<len(C) and abs(q[0]-C[j][0])<1e-6 and abs(q[1]-C[j][1])<1e-6:keep.append(q);j+=1
    if len(keep)<2:keep=[Q[0],Q[-1]]
    dev=LineString([p[:2] for p in P]).hausdorff_distance(LineString([q[:2] for q in keep]))
    moved.append(dev);f['P']=keep
print('smoothed',len(moved),'max shift',round(max(moved),1),'p95',round(sorted(moved)[int(len(moved)*.95)],2))
# re-snap T-junction ends onto the smoothed line they touch
L2=[LineString([p[:2] for p in f['P']]) for f in F];n=0
for i,e,x in att:
    P=F[i]['P'];p=Point(P[e][:2]);q=L2[x].interpolate(L2[x].project(p))
    if p.distance(q)>0.05:
        P[e]=(q.x,q.y,P[e][2]);n+=1
print('ends re-snapped',n)
# ground ends that still stop 1.5-16 m short of another ground road and head towards it are joined with a short curve
L2=[LineString([p[:2] for p in f['P']]) for f in F];tree2=STRtree(L2);nj=0
for i,f in enumerate(F):
    if f['deck'] is not None or f['k'][0]=='u':continue
    for e in(0,-1):
        P=f['P'];p=P[e];pt=Point(p[:2])
        if math.dist(p[:2],AC)>7500:continue
        if any(x!=i and L2[x].distance(pt)<1.5 for x in tree2.query(pt.buffer(1.5))):continue
        q=P[1] if e==0 else P[-2];dx,dy=p[0]-q[0],p[1]-q[1];l=math.hypot(dx,dy) or 1;dx/=l;dy/=l
        best=None
        for x in tree2.query(pt.buffer(16)):
            g=F[x]
            if x==i or g['deck'] is not None or g['k'][0]=='u':continue
            dd=L2[x].distance(pt)
            if dd<1.5 or dd>16:continue
            Q=L2[x].interpolate(L2[x].project(pt));vx,vy=Q.x-p[0],Q.y-p[1];vl=math.hypot(vx,vy)
            if (vx*dx+vy*dy)/vl<math.cos(math.radians(55)):continue
            if best is None or dd<best[0]:best=(dd,Q)
        if not best:continue
        Q=best[1];dd=best[0];C=(p[0]+dx*dd*.5,p[1]+dy*dd*.5)
        curve=[((1-t)**2*p[0]+2*(1-t)*t*C[0]+t*t*Q.x,(1-t)**2*p[1]+2*(1-t)*t*C[1]+t*t*Q.y,0.0) for t in (.2,.4,.6,.8,1.0)]
        if e==0:f['P']=curve[::-1]+P
        else:f['P']=P+curve
        L2[i]=LineString([pp[:2] for pp in f['P']]);nj+=1
print('short gaps joined',nj)
# write back
NR=collections.defaultdict(list)
for f in F:
    if f['deck'] is None:
        e=enc([p[:2] for p in f['P']])
        if len(e)>=4:NR[f['k']].append(e)
    else:f['deck']['pts']=[[round(p[0],1),round(p[1],1),round(p[2],2)] for p in f['P']]
for k in list(R):
    if k in('r','ur','rm'):continue
    R[k]=NR.get(k,[])
def polyR(r):return Polygon(dec(r[0]),[dec(h) for h in r[1:] if len(h)>=6]).buffer(0)
# ---- 2b2. airside service roads that lie on the apron or a taxiway are painted lanes there, not asphalt: split them out as 'sa' ----
PV=unary_union([polyR(r) for r in d['air']['apron']+d['air'].get('twpC',[])+d['air'].get('twpA',[])]).buffer(.5)
F2=[];nsa=0;lsa=0
for f in F:
    if f['k']!='s' or f['deck'] is not None:F2.append(f);continue
    g=LineString([p[:2] for p in f['P']])
    if g.length<1 or g.intersection(PV).length<15:F2.append(f);continue
    for part,key,mn in((g.intersection(PV),'sa',15),(g.difference(PV),'s',8)):
        for q in getattr(part,'geoms',[part]):
            if q.geom_type!='LineString' or q.length<mn:continue
            F2.append(dict(k=key,c='s',P=[(x,y,0.0) for x,y in q.coords],deck=None))
            if key=='sa':nsa+=1;lsa+=q.length
PV10=PV.buffer(10);nh=0;F3=[]
for f in F2:
    if f['k']=='s' and f['deck'] is None:
        g=LineString([p[:2] for p in f['P']])
        hug=[q for q in getattr(g.intersection(PV10),'geoms',[g.intersection(PV10)]) if q.geom_type=='LineString' and q.length>40]
        if hug:  # runs along the pavement edge: in reality that is the painted lane on the apron, so the asphalt copy goes
            nh+=1;rest=g.difference(unary_union([q.buffer(.5,cap_style=2) for q in hug]))
            for q in getattr(rest,'geoms',[rest]):
                if q.geom_type=='LineString' and q.length>=8:F3.append(dict(k='s',c='s',P=[(x,y,0.0) for x,y in q.coords],deck=None))
            continue
    F3.append(f)
F2=F3;print('service roads hugging the pavement edge dropped',nh)
F=F2;print('apron service lanes',nsa,'km',round(lsa/1000,1))
# open underpasses that run long under the airfield read as stray road stubs between taxiways: keep them as tunnels
TWA=unary_union([polyR(r) for r in d['air'].get('twpC',[])+d['air'].get('twpA',[])+d['air']['apron']]);nu=0
for f in F:
    if f['deck'] is None and f['k'][0]=='o' and LineString([p[:2] for p in f['P']]).intersection(TWA).length>150:
        R[f['k']]=[];f['k']='u'+f['k'][1:];nu+=1
print('long airfield underpasses kept as tunnels',nu)
# short pieces left in grass islands between pavements (both ends at the pavement edge) are stubs: drop them
PE=TWA.buffer(10);F4=[];nst=0
for f in F:
    if f['deck'] is None and (f['k'] in('s','t') or f['k'][0]=='o'):
        g=LineString([p[:2] for p in f['P']])
        if g.length<(150 if f['k']!='t' else 60) and PE.contains(Point(g.coords[0])) and PE.contains(Point(g.coords[-1])):nst+=1;continue
    F4.append(f)
F=F4;print('grass-island stubs dropped',nst)
# parking lots near the terminals: their internal service roads go; the page lays out regular rows of bays instead
TZ2=unary_union([Point(d['tc']).buffer(3500),Point(-367,511).buffer(3500)])
PKb=unary_union([polyR(r) for r in d['infra']['pk']]).intersection(TZ2).buffer(3)
F5=[];npk=0
for f in F:
    if f['deck'] is None and f['k']=='s':
        g=LineString([p[:2] for p in f['P']])
        if g.length>0 and g.intersection(PKb).length>.6*g.length:npk+=1;continue
    F5.append(f)
F=F5;print('parking-lot internal roads dropped',npk)
for k in set(['s','t']+[k for k in R if k[0]=='o']):R[k]=[e for e in (enc([p[:2] for p in f['P']]) for f in F if f['k']==k and f['deck'] is None) if len(e)>=4]
for k in set(f['k'] for f in F if f['deck'] is None and f['k'][0] in 'ou'):R[k]=[e for e in (enc([p[:2] for p in f['P']]) for f in F if f['k']==k and f['deck'] is None) if len(e)>=4]
for k in('s','sa'):R[k]=[e for e in (enc([p[:2] for p in f['P']]) for f in F if f['k']==k and f['deck'] is None) if len(e)>=4]
# ---- 2c. where a ground road dips under a taxiway: the bridge edge, so the taxiway reads as a flat deck over the road ----
TWP=unary_union([polyR(r) for r in d['air'].get('twpC',[])]+[polyR(r) for r in d['air'].get('twpA',[])])
BRG=[];NSH=0
BL=[l for pg in getattr(TWP,'geoms',[TWP]) for l in [pg.exterior,*pg.interiors]]
for f in F:
    if f['deck'] is not None or f['k'][0]!='o':continue
    g=LineString([p[:2] for p in f['P']])
    if not g.intersects(TWP):continue
    ins=g.intersection(TWP)
    if ins.length<8 or ins.length>420:continue
    bd=g.intersection(TWP.boundary)
    for p in getattr(bd,'geoms',[bd]):
        if p.geom_type!='Point':continue
        t=g.project(p);a1=g.interpolate(max(0,t-3));b1=g.interpolate(min(g.length,t+3))
        ia=TWP.contains(a1);ib=TWP.contains(b1)
        if ia==ib:continue
        o=b1 if ia else a1;vx,vy=o.x-p.x,o.y-p.y;vl=math.hypot(vx,vy) or 1
        # skip roads that only graze the pavement edge at a shallow angle: a bridge edge there looks like a stray bar
        bl=min(BL,key=lambda q:q.distance(p));tb=bl.project(p);q1=bl.interpolate(max(0,tb-3));q2=bl.interpolate(min(bl.length,tb+3));tx,ty=q2.x-q1.x,q2.y-q1.y;tl=math.hypot(tx,ty) or 1
        if abs((vx*ty-vy*tx)/(vl*tl))<.6:NSH+=1;continue
        BRG.append([round(p.x,1),round(p.y,1),round(vx/vl,3),round(vy/vl,3),W[f['c']]])
d['air']['brg']=BRG;print('bridge edges over roads',len(BRG),'shallow skipped',NSH)
# shadow strips: keep only the short pieces where a road crosses under a taxiway; long ones run along a taxiway and read as a dark road on the apron
keep=[];drop=0
for r in d['air'].get('tsh',[]):
    pg=polyR(r)
    if pg.is_empty:continue
    mr=pg.minimum_rotated_rectangle;c=list(mr.exterior.coords);e1=math.dist(c[0],c[1]);e2=math.dist(c[1],c[2])
    if max(e1,e2)<=32:keep.append(r)
    else:drop+=1
d['air']['tsh']=keep;print('shadow strips kept',len(keep),'dropped',drop)
# ---- 3. fused surface for ground roads within 7.5 km of the airport centre ----
ZONE=Point(AC).buffer(7500)
parts=[]
for f in F:
    if f['deck'] is not None or f['k'][0]=='u' or f['k']=='sa':continue
    g=LineString([p[:2] for p in f['P']])
    if not g.intersects(ZONE):continue
    parts.append(g.buffer(W[f['c']]/2,cap_style='flat',join_style='round',quad_segs=4))
for r in d['road_tp']['f']:
    parts.append(Polygon(dec(r[0])).buffer(0))
S=unary_union(parts)
S=S.buffer(3.2,quad_segs=4).buffer(-3.2,quad_segs=4)
S=S.intersection(ZONE.buffer(300))
Sc=S.buffer(1.3,quad_segs=3)
# narrow gaps between roads (medians, kerb islands, gores) become paved islands; wider near the terminals' curbs
PK=unary_union([Polygon(dec(r[0])).buffer(0) for r in d['infra']['pk']]).buffer(1)
TZ=unary_union([Point(d['tc']).buffer(1300),Point(-367,511).buffer(1300)])
def isl(r):
    G=S.buffer(r,quad_segs=4).buffer(-r,quad_segs=4).difference(S).difference(PK)
    out=[]
    for p in getattr(G,'geoms',[G]):
        if p.geom_type!='Polygon' or p.area<4:continue
        if p.area<6000 and p.buffer(-r*.75).area<.15*p.area:out.append(p)
    return unary_union(out) if out else Polygon()
I=unary_union([isl(10).intersection(TZ),isl(6).difference(TZ)]).intersection(ZONE)
print('islands km2',round(I.area/1e6,3))
d['road_surf']={'f':encpoly(S.simplify(.25),2),'c':encpoly(Sc.simplify(.3),2),'i':encpoly(I.simplify(.3),3)}
print('surface area km2',round(S.area/1e6,2),'polys',len(d['road_surf']['f']),'json KB',len(json.dumps(d['road_surf'],separators=(',',':')))//1024)
json.dump(d,open(sys.argv[2],'w'),separators=(',',':'))
