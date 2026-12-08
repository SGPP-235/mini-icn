import json, math, collections, pickle, heapq
from shapely import wkb
from shapely.geometry import Point, MultiLineString, LineString
from shapely.ops import linemerge, substring
R=21500;CIRC=Point(0,0).buffer(R,64)
mk=pickle.load(open('/tmp/ov/masks.pkl','rb'));isl=mk['isl'];airport=mk['airport'];ISLB=isl.buffer(60);AIRB=airport.buffer(300)
d=json.load(open('/tmp/v9/map3c.json'))
from shapely.strtree import STRtree
BX={'ib':(-1100,1100),'yj':(-2200,1100)}
from shapely.geometry import Polygon
from shapely.ops import unary_union
def _dec(a):
    o=[];x=y=0
    for i in range(0,len(a),2):
        x+=a[i];y+=a[i+1];o.append((x/10,y/10))
    return o
APR=unary_union([Polygon(_dec(r[0])).buffer(0) for r in d['air']['apron']]).buffer(4)
TC1=Point(1211,-1699);TC2=Point(-404,580)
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
    link=sc=='link' or any('is_link' in f['values'] for f in fl or [])
    # the terminals' own approach and curb roads are mapped as service roads: draw them as proper streets
    if k=='s' and sc not in('parking_aisle','driveway','alley') and (g.distance(TC1)<1100 or g.distance(TC2)<1100) and not g.intersects(APR):k='t'
    if link and k=='m':k='l'
    if g.geom_type!='LineString' or not g.intersects(CIRC):continue
    if link and k=='p' and g.intersects(ISLB):k='t'
    if k=='t' and not g.intersects(ISLB):continue
    if k=='s':
        if sc in('driveway','parking_aisle') and not g.intersects(AIRB):continue
        if not g.intersects(AIRB) and not g.intersects(ISLB):continue
        if not g.intersects(AIRB) and g.length<60:continue
    # split at every flag / level boundary
    cuts={0.0,1.0};ivs=[]
    if any('is_under_construction' in f['values'] and (f.get('between') or [0,1])==[0,1] for f in fl or []):continue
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
keep=[(k,l,lv) for k,l,lv in allL if k in 'ml' or comp[f(key(l.coords[0]))]>=(400 if k=='s' else 250)]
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

# ---- v10: join loose ends, then one continuous height field over the whole network ----
def loose(keep):
    dg=collections.Counter()
    for k,l,lv in keep:
        for c in (l.coords[0],l.coords[-1]):dg[key(c)]+=1
    return dg
for rnd in range(4):
    dg=loose(keep);geoms=[l for k,l,lv in keep];tree=STRtree(geoms);add=[];stub=set()
    for i,(k,l,lv) in enumerate(keep):
        if k=='s' or lv<0:continue
        for end in (0,-1):
            c=l.coords[end]
            if dg[key(c)]!=1 or math.hypot(*c)>R-80:continue
            p=Point(c);best=None;bd=35
            for j in tree.query(p.buffer(35)):
                j=int(j)
                if j==i or keep[j][2]<0:continue
                dd=geoms[j].distance(p)
                if dd<bd:bd=dd;best=j
            if best is not None and bd>.6:
                q=geoms[best].interpolate(geoms[best].project(p));add.append((k,LineString([c,(q.x,q.y)]),lv if keep[best][2]>0 else 0))
            elif best is None:stub.add(i)
    # stubs that lead nowhere: short ones go
    nk=[(k,l,lv) for i,(k,l,lv) in enumerate(keep) if not(i in stub and lv==0 and ((k=='p' and (l.length<300 or (l.length<2500 and not l.intersects(ISLB)))) or (k=='t' and l.length<120)))]
    print('round',rnd,'joined',len(add),'stubs dropped',len(keep)-len(nk));keep=nk+add
dg=loose(keep);geoms=[l for k,l,lv in keep];tree=STRtree(geoms);left=[]
for i,(k,l,lv) in enumerate(keep):
    if k not in 'mplt' or lv<0:continue
    for e in (0,-1):
        c=l.coords[e]
        if dg[key(c)]!=1 or math.hypot(*c)>R-80:continue
        p=Point(c)
        if not any(int(j)!=i and geoms[int(j)].distance(p)<.8 for j in tree.query(p.buffer(2))):left.append((k,lv,round(c[0]),round(c[1]),round(l.length)))
print('true loose ends left:',len(left),collections.Counter(x[0] for x in left));print([x for x in left if math.hypot(x[2],x[3])<9000])
V={};adj=collections.defaultdict(list);lines=[];pin=set();EN={}
par2={}
def f2(a):
    while par2.setdefault(a,a)!=a:par2[a]=par2[par2[a]];a=par2[a]
    return a
for k,l,lv in keep:
    n=max(2,int(l.length/8)+1);pts=[l.interpolate(i/(n-1),normalized=True) for i in range(n)];ids=[]
    for p in pts:
        kk=key((p.x,p.y));V.setdefault(kk,(p.x,p.y))
        if not ids or ids[-1]!=kk:ids.append(kk)
    lines.append((k,lv,ids))
    if lv<0 or (lv==0 and in_bridge(l.interpolate(.5,normalized=True))):pin.update(ids);continue
    for a,b in zip(ids,ids[1:]):
        dd=math.dist(V[a],V[b]);adj[a].append((b,dd));adj[b].append((a,dd))
        if lv>0:
            ra,rb=f2(a),f2(b)
            if ra!=rb:par2[rb]=ra
clen=collections.Counter()
for k,lv,ids in lines:
    if lv>0:clen[f2(ids[0])]+=sum(math.dist(V[a],V[b]) for a,b in zip(ids,ids[1:]))
deg=collections.Counter()
for k,lv,ids in lines:
    for e in (ids[0],ids[-1]):deg[e]+=1
for k,lv,ids in lines:
    if lv>0:
        H=min(4+3*lv,2.5+.035*clen[f2(ids[0])])
        for i in ids:EN[i]=max(EN.get(i,0),H)
def dijk(src):
    dist={s:0 for s in src};pq=[(0,s) for s in src];heapq.heapify(pq)
    while pq:
        dd,a=heapq.heappop(pq)
        if dd>dist.get(a,1e18):continue
        for b,w in adj[a]:
            nd=dd+w
            if nd<dist.get(b,1e18):dist[b]=nd;heapq.heappush(pq,(nd,b))
    return dist
SL=.055
dang=[e for k,lv,ids in lines if lv>0 for e in(ids[0],ids[-1]) if deg[e]==1]
dcap=dijk(dang+list(pin))     # heights must come back to zero at loose ends, tunnels and the two big bridge models
hh={}
pq=[]
for i,H in EN.items():
    h=min(H,SL*dcap.get(i,1e9))
    if i in pin:h=0
    hh[i]=h;heapq.heappush(pq,(-h,i))
while pq:
    nh,a=heapq.heappop(pq);h=-nh
    if h<hh.get(a,0)-1e-9:continue
    for b,w in adj[a]:
        if b in pin:continue
        nb=min(h-SL*w,SL*dcap.get(b,1e9))
        if nb>hh.get(b,0)+1e-6:hh[b]=nb;heapq.heappush(pq,(-nb,b))
W={'m':20,'l':8.5,'p':12,'t':7.5,'s':5}
decks=[];out=collections.defaultdict(list);nr=0
for k,lv,ids in lines:
    if lv<0:
        out['u'+k].append(enc([V[i] for i in ids]));continue
    hs=[hh.get(i,0) for i in ids];i=0;n=len(ids)
    while i<n-1:
        up=hs[i]>.25 or hs[i+1]>.25;j=i+1
        while j<n-1 and ((hs[j]>.25 or hs[j+1]>.25)==up):j+=1
        run=ids[i:j+1]
        if up:
            pts=[[round(V[q][0],1),round(V[q][1],1),round(max(0,hh.get(q,0)),1)] for q in run]
            for a in range(0,len(pts)-1,15):
                ch=pts[a:a+16]
                if len(ch)>=2:decks.append({'cls':k,'lv':lv,'w':W[k],'pts':ch,**({'r':1} if lv==0 else {})});nr+=lv==0
        else:
            L=LineString([V[q] for q in run]) if len(run)>1 else None
            if L is not None and L.length>.5:
                L2=L.simplify(1.0 if L.distance(Point(0,0))<8000 else 2.0);out[k].append(enc(L2.coords))
        i=j
print('deck chunks',len(decks),'of which approach ramps',nr,'max h',max(hh.values()))
d['road']={**out,'r':d['road'].get('r',[])}
labels=[]
for name,c in [('t1',(1211,-1699)),('t2',(-404,580))]:
    C=Point(*c);best=None
    for k,lv,ids in lines:
        if lv<1 or len(ids)<2:continue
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
json.dump(d,open('/tmp/v10/map7.json','w'),separators=(',',':'))
import os;print(os.path.getsize('/tmp/v10/map7.json'))
