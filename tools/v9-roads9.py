import json, math, collections, pickle, heapq
from shapely import wkb
from shapely.geometry import Point, MultiLineString, LineString
from shapely.ops import linemerge, substring
R=21500;CIRC=Point(0,0).buffer(R,64)
mk=pickle.load(open('/tmp/ov/masks.pkl','rb'));isl=mk['isl'];airport=mk['airport'];ISLB=isl.buffer(60);AIRB=airport.buffer(300)
d=json.load(open('/tmp/v9/map3c.json'))
BX={'ib':(-1100,1100),'yj':(-2200,1100)}
BR=[(k,v[0],v[1],math.cos(math.radians(v[2])),math.sin(math.radians(v[2]))) for k,v in d['bridges'].items()]
def in_bridge(p):
    for k,cx,cy,ux,uy in BR:
        dd=(p.x-cx)*ux+(p.y-cy)*uy;t=-(p.x-cx)*uy+(p.y-cy)*ux;lo,hi=BX[k]
        if lo-60<=dd<=hi+60 and abs(t)<45:return True
    return False
def enc(coords):
    o=[];px=py=0;last=None
    for x,y in coords:
        x,y=round(x*10),round(y*10)
        if (x,y)==last: continue
        o+=[x-px,y-py];px,py=x,y;last=(x,y)
    return o
RC={'motorway':'m','trunk':'m','primary':'p','secondary':'p','tertiary':'t','unclassified':'t','residential':'t','living_street':'t','service':'s'}
S=pickle.load(open('/tmp/v7/segs.pkl','rb'))
ground=collections.defaultdict(list);elev=collections.defaultdict(list);tunl=collections.defaultdict(list);ntun=0
for sid,cl,sc,fl,lv,w in S:
    k=RC.get(cl)
    if not k:continue
    g=wkb.loads(w)
    if g.geom_type!='LineString' or not g.intersects(CIRC):continue
    if k=='t' and not g.intersects(ISLB):continue
    if k=='s':
        if sc in('driveway','parking_aisle') and not g.intersects(AIRB):continue
        if not g.intersects(AIRB) and not g.intersects(ISLB):continue
        if not g.intersects(AIRB) and g.length<60:continue
    # split at every flag / level boundary
    cuts={0.0,1.0};ivs=[]
    for f in fl or []:
        b=f.get('between') or [0,1];cuts.update(b);ivs.append(('T' if 'is_tunnel' in f['values'] else 'B' if 'is_bridge' in f['values'] else '',b))
    for l in lv or []:
        b=l.get('between') or [0,1];cuts.update(b);ivs.append((l['value'],b))
    cs=sorted(c for c in cuts if 0<=c<=1)
    for a,b in zip(cs,cs[1:]):
        if b-a<1e-6:continue
        m=(a+b)/2;tun=any(t=='T' and bb[0]<=m<=bb[1] for t,bb in ivs);br=any(t=='B' and bb[0]<=m<=bb[1] for t,bb in ivs)
        lvl=max([t for t,bb in ivs if isinstance(t,int) and bb[0]<=m<=bb[1]],default=0)
        p=substring(g,a,b,normalized=True)
        if tun or lvl<0:
            ntun+=1
            if p.geom_type=='LineString' and p.length>.5 and not p.intersection(CIRC).is_empty:tunl[k].append(p.intersection(CIRC))
            continue
        if p.geom_type!='LineString' or p.length<.5:continue
        p=p.intersection(CIRC)
        if p.is_empty or p.geom_type!='LineString':continue
        if (br or lvl>0) and not in_bridge(p.interpolate(.5,normalized=True)):elev[(k,max(lvl,1))].append(p)
        else:ground[k].append(p)
print('tunnel pieces dropped',ntun,{k:len(v) for k,v in ground.items()},{k:len(v) for k,v in elev.items()})
key=lambda c:(round(c[0]/2),round(c[1]/2))
# ground: merge per class
G={}
for k,ls in ground.items():
    m=linemerge(MultiLineString(ls));G[k]=list(getattr(m,'geoms',[m]))
T={}
for k,ls in tunl.items():
    ls=[l for l in ls if l.geom_type=='LineString']
    m=linemerge(MultiLineString(ls));T[k]=list(getattr(m,'geoms',[m]))
E={}
for kk,ls in elev.items():
    m=linemerge(MultiLineString(ls));E[kk]=list(getattr(m,'geoms',[m]))
# components over ground+elevated; drop tiny isolated pieces
par={}
def f(a):
    while par.setdefault(a,a)!=a:par[a]=par[par[a]];a=par[a]
    return a
allL=[(k,l,0) for k,ls in G.items() for l in ls]+[(kk[0],l,kk[1]) for kk,ls in E.items() for l in ls]+[(k,l,-1) for k,ls in T.items() for l in ls]
for k,l,_ in allL:
    cs=list(l.coords);a=f(key(cs[0]))
    for c in cs[1:]:
        b=f(key(c))
        if a!=b:par[b]=a
        a=f(a)
comp=collections.Counter()
for k,l,_ in allL:comp[f(key(l.coords[0]))]+=l.length
keep=[(k,l,lv) for k,l,lv in allL if k=='m' or comp[f(key(l.coords[0]))]>=(400 if k=='s' else 250)]
for it in range(3):
    dg=collections.Counter()
    for k,l,lv in keep:
        for c in (l.coords[0],l.coords[-1]):dg[key(c)]+=1
    nk=[]
    for k,l,lv in keep:
        dead=dg[key(l.coords[0])]==1 or dg[key(l.coords[-1])]==1
        if dead and ((k=='s' and l.length<90) or (k=='t' and l.length<45)):continue
        nk.append((k,l,lv))
    print('prune',it,len(keep)-len(nk));keep=nk
print('kept',len(keep),'of',len(allL))
# heights for elevated lines: ramp up from wherever they meet ground roads (or dangle)
gnode=collections.Counter();enode=collections.Counter()
for k,l,lv in keep:
    for c in (l.coords[0],l.coords[-1]):(enode if lv>0 else gnode)[key(c)]+=1
    if lv<=0:
        for c in l.coords:gnode[key(c)]+=0
EL=[(k,l,lv) for k,l,lv in keep if lv>0]
# densify elevated lines, build graph
V={};adj=collections.defaultdict(list);lines=[]
for k,l,lv in EL:
    n=max(2,int(l.length/8)+1);pts=[l.interpolate(i/(n-1),normalized=True) for i in range(n)];ids=[]
    for p in pts:
        kk=key((p.x,p.y));V.setdefault(kk,(p.x,p.y));ids.append(kk)
    for a,b in zip(ids,ids[1:]):
        if a==b:continue
        dd=math.dist(V[a],V[b]);adj[a].append((b,dd));adj[b].append((a,dd))
    lines.append((k,lv,ids))
src=[kk for kk in V if kk in gnode]
deg=collections.Counter()
for k,lv,ids in lines:
    for e in (ids[0],ids[-1]):deg[e]+=1
for k,lv,ids in lines:
    for e in (ids[0],ids[-1]):
        if deg[e]==1 and e not in gnode:src.append(e)   # dangling end: ramp down rather than stop in the air
dist={s:0 for s in src};pq=[(0,s) for s in src];heapq.heapify(pq)
while pq:
    dd,a=heapq.heappop(pq)
    if dd>dist.get(a,1e18):continue
    for b,w in adj[a]:
        nd=dd+w
        if nd<dist.get(b,1e18):dist[b]=nd;heapq.heappush(pq,(nd,b))
SL=.075;W={'m':15,'p':12,'t':9,'s':8}
decks=[]
for k,lv,ids in lines:
    tgt=4+3*lv;pts=[[round(V[i][0],1),round(V[i][1],1),round(min(tgt,SL*dist.get(i,1e9)),1)] for i in ids]
    # chunks of about 120 m for depth sorting
    step=15
    for a in range(0,len(pts)-1,step):
        ch=pts[a:a+step+1]
        if len(ch)>=2 and max(p[2] for p in ch)>.3:decks.append({'cls':k,'lv':lv,'w':W[k],'pts':ch})
print('deck chunks',len(decks))
# ground output
out=collections.defaultdict(list)
for k,l,lv in keep:
    if lv>0:continue
    l2=l.simplify(1.0 if l.distance(Point(0,0))<8000 else 2.0);out[('u' if lv<0 else '')+k].append(enc(l2.coords))
d['road']={**out,'r':d['road'].get('r',[])}
# floor labels: longest elevated chain near each terminal is the departures road; the nearest ground road beside it is arrivals
labels=[]
for name,c in [('t1',(1211,-1699)),('t2',(-404,580))]:
    C=Point(*c);best=None
    for k,lv,ids in lines:
        L=LineString([V[i] for i in ids])
        if L.distance(C)<700 and (best is None or L.length>best.length):best=L
    if best is None:continue
    mpt=best.interpolate(.5,normalized=True);labels.append([round(mpt.x,1),round(mpt.y,1),4+3*2+4,'출발 3F'])
    gb=None;gd=1e9
    for k,l,lv in keep:
        if lv!=0:continue
        dd=l.distance(mpt)
        if 16<dd<gd and l.length>80:gd=dd;gb=l
    if gb:
        q=gb.interpolate(gb.project(mpt));labels.append([round(q.x,1),round(q.y,1),3,'도착 1F'])
d['term']['decks']=decks;d['term']['labels']=labels
print(labels)
# the two oval glass roofs beside the transport centre were plain buildings
for b in d['bld']:
    if b[0]=='b' and b[1]==11:
        pass
json.dump(d,open('/tmp/v9/map6.json','w'),separators=(',',':'))
import os;print(os.path.getsize('/tmp/v8/map5.json'))
