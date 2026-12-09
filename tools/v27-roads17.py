# v17: extend roads that stop short (ray cast up to 35 m), snap remaining near misses, and fix ends that meet a road at another height
import json,math,sys,collections
from shapely.geometry import LineString,Point
from shapely.ops import unary_union
from shapely.strtree import STRtree
d=json.load(open(sys.argv[1]));R=d['road'];DK=d['term']['decks']
def dec(a):
    pts=[];x=y=0
    for i in range(0,len(a),2):x+=a[i];y+=a[i+1];pts.append((x/10,y/10))
    return pts
def enc(cs):
    o=[];px=py=0;last=None
    for x,y in cs:
        x,y=round(x*10),round(y*10)
        if (x,y)==last:continue
        o+=[x-px,y-py];px,py=x,y;last=(x,y)
    return o
W={'m':14,'l':8.5,'p':12,'t':7.5,'s':5}
tpz=unary_union([__import__('shapely.geometry',fromlist=['Polygon']).Polygon(dec(r[0])).buffer(0) for r in d['road_tp']['f']])
F=[]
for k in R:
    if k=='r':continue
    for l in R[k]:P=dec(l);F.append(dict(k=k,c=k[-1],P=P,Z=[0.0]*len(P),deck=None))
for dk in DK:F.append(dict(k='deck',c=dk['cls'],P=[(p[0],p[1]) for p in dk['pts']],Z=[float(p[2]) for p in dk['pts']],deck=dk))
def build():
    L=[LineString(f['P']) for f in F];return L,STRtree(L)
def zat(f,p):
    P=f['P'];j=min(range(len(P)),key=lambda j:math.dist(P[j],p));return f['Z'][j]
def touching(i,p,L,tree,r=1.6):
    pt=Point(p);return [x for x in tree.query(pt.buffer(r)) if x!=i and L[x].distance(pt)<r]
# ---- 1. extend ends straight ahead up to 35 m when that reaches another road at ground level ----
L,tree=build();ext=0;adds=[]
for i,f in enumerate(F):
    for e in (0,-1):
        p=f['P'][e]
        if f['Z'][e]>=1 or touching(i,p,L,tree) or tpz.contains(Point(p)):continue
        nb=f['P'][1] if e==0 else f['P'][-2];ux,uy=p[0]-nb[0],p[1]-nb[1];ul=math.hypot(ux,uy)
        if ul<.5:continue
        ux/=ul;uy/=ul;ray=LineString([p,(p[0]+ux*35,p[1]+uy*35)]);best=None
        for x in tree.query(ray):
            if x==i:continue
            it=L[x].intersection(ray)
            if it.is_empty:continue
            pts=[g for g in getattr(it,'geoms',[it]) if g.geom_type=='Point']
            for q in pts:
                dd=math.dist(p,(q.x,q.y))
                if dd<1.6:continue
                if zat(F[x],(q.x,q.y))>=1:continue
                if best is None or dd<best[0]:best=(dd,(q.x,q.y))
        if best:adds.append((i,e,best[1]))
for i,e,q in adds:
    f=F[i]
    if e==0:f['P'].insert(0,q);f['Z'].insert(0,0.0)
    else:f['P'].append(q);f['Z'].append(0.0)
    ext+=1
print('extended straight ahead',ext)
# ---- 2. remaining near misses under 15 m ----
L,tree=build();sn=0;adds=[]
for i,f in enumerate(F):
    for e in (0,-1):
        p=f['P'][e]
        if f['Z'][e]>=1 or touching(i,p,L,tree) or tpz.contains(Point(p)):continue
        nb=f['P'][1] if e==0 else f['P'][-2];ux,uy=p[0]-nb[0],p[1]-nb[1];ul=math.hypot(ux,uy) or 1
        for dm,x in sorted((L[x].distance(Point(p)),x) for x in tree.query(Point(p).buffer(15)) if x!=i):
            if dm>=15:break
            q=L[x].interpolate(L[x].project(Point(p)))
            if zat(F[x],(q.x,q.y))>=1:continue
            vx,vy=q.x-p[0],q.y-p[1];vl=math.hypot(vx,vy) or 1
            if (ux*vx+uy*vy)/(ul*vl)<-.5:continue
            adds.append((i,e,(q.x,q.y)));break
for i,e,q in adds:
    f=F[i]
    if e==0:f['P'].insert(0,q);f['Z'].insert(0,0.0)
    else:f['P'].append(q);f['Z'].append(0.0)
    sn+=1
print('snapped near misses',sn)
# ---- 3. ends that touch only roads at another height ----
def regrade(f,e,H,slope=.06):
    P=f['P'];Z=f['Z'];n=len(P);idx=list(range(n)) if e==0 else list(range(n-1,-1,-1))
    z0=Z[idx[0]];dz=H-z0;D=max(abs(dz)/slope,25);acc=0;prev=P[idx[0]]
    tot=LineString(P).length;D=min(D,tot*.95) if tot>2 else D
    for j in idx:
        acc+=math.dist(prev,P[j]);prev=P[j];u=min(1,acc/D) if D>0 else 1;w=1-u*u*(3-2*u)
        Z[j]=max(0.0,Z[j]+dz*w)
L,tree=build();fixA=fixB=0;newdecks=[]
for i,f in enumerate(F):
    for e in (0,-1):
        p=f['P'][e];z=f['Z'][e];tch=touching(i,p,L,tree)
        if not tch:continue
        hs=[zat(F[x],p) for x in tch]
        if any(abs(h-z)<=2 for h in hs):continue
        H=min(hs,key=lambda h:abs(h-z))
        if f['deck'] is not None:regrade(f,e,H);fixB+=1
        else:
            # a ground road meets a raised road: its last stretch becomes a ramp up to that height
            P=f['P'] if e==0 else f['P'][::-1];ln=LineString(P);S=min(max(H/.065,30),ln.length*.9)
            from shapely.ops import substring
            rp=list(substring(ln,0,S).coords);rest=list(substring(ln,S-.5,ln.length).coords)
            zz=[];acc=0;prev=rp[0]
            for q in rp:
                acc+=math.dist(prev,q);prev=q;u=1-min(1,acc/S);zz.append(round(H*u*u*(3-2*u),2))
            c=f['c'];newdecks.append(dict(cls=c,lv=0,w=W[c],r=1,pts=[[round(q[0],1),round(q[1],1),z_] for q,z_ in zip(rp,zz)][::-1]))
            f['P']=rest if e==0 else rest[::-1];f['Z']=[0.0]*len(f['P']);fixA+=1
print('ground roads turned into ramps',fixA,'raised ends regraded',fixB)
# ---- write ----
NR=collections.defaultdict(list);NR['r']=R.get('r',[])
for f in F:
    if f['deck'] is not None:f['deck']['pts']=[[round(x,1),round(y,1),round(z,2)] for (x,y),z in zip(f['P'],f['Z'])]
    elif len(f['P'])>=2:NR[f['k']].append(enc(f['P']))
for k in R:NR.setdefault(k,[])
d['road']=dict(NR);d['term']['decks']=DK+newdecks
json.dump(d,open(sys.argv[2],'w'),separators=(',',':'))
print('decks',len(d['term']['decks']))
