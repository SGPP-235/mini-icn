import json,math,collections,sys
from shapely.geometry import LineString,Point
from shapely.strtree import STRtree
d=json.load(open(sys.argv[1]));R=d['road']
def dec(a):
    pts=[];x=y=0
    for i in range(0,len(a),2):x+=a[i];y+=a[i+1];pts.append((x/10,y/10))
    return pts
F=[]
for c in 'mlpts':
    for k in (c,'u'+c):
        for l in R.get(k,[]):P=dec(l);F.append(dict(c=c,k=k,P=P,Z=[0]*len(P)))
for dk in d['term']['decks']:
    F.append(dict(c=dk['cls'],k='ramp' if dk.get('r') else 'deck',P=[(p[0],p[1]) for p in dk['pts']],Z=[p[2] for p in dk['pts']]))
L=[LineString(f['P']) for f in F];tree=STRtree(L)
AC=(420,-520);out=collections.Counter();ex=[]
for i,f in enumerate(F):
    for e in (0,-1):
        p=f['P'][e];z=f['Z'][e];pt=Point(p)
        hits=[x for x in tree.query(pt.buffer(1.5)) if x!=i and L[x].distance(pt)<1.5]
        if hits:continue
        cand=[(L[x].distance(pt),x) for x in tree.query(pt.buffer(15)) if x!=i]
        if not cand:continue
        dm,x=min(cand)
        if dm>=15:continue
        g=F[x];q=L[x].interpolate(L[x].project(pt))
        # height of target at that point
        P=g['P'];best=min(range(len(P)),key=lambda j:math.dist(P[j],(q.x,q.y)));zt=g['Z'][best]
        key=(f['k'],'z0' if z<1 else 'zH',g['k'],'z0' if zt<1 else 'zH')
        out[key]+=1;ex.append((math.dist(p,AC),[round(p[0]),round(p[1])],key,round(dm,1)))
for k,v in out.most_common():print(k,v)
for e in sorted(ex)[:40]:print(e)
