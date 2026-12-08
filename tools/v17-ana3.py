import json,math,collections,sys
from shapely.geometry import LineString,Point
from shapely.strtree import STRtree
d=json.load(open(sys.argv[1]));R=d['road']
def dec(a):
    pts=[];x=y=0
    for i in range(0,len(a),2):x+=a[i];y+=a[i+1];pts.append((x/10,y/10))
    return pts
F=[]
for k in R:
    if k=='r':continue
    for l in R[k]:P=dec(l);F.append(dict(k=k,P=P,Z=[0]*len(P)))
for dk in d['term']['decks']:F.append(dict(k='ramp' if dk.get('r') else 'deck',P=[(p[0],p[1]) for p in dk['pts']],Z=[p[2] for p in dk['pts']]))
L=[LineString(f['P']) for f in F];tree=STRtree(L);AC=(420,-520)
cat=collections.Counter();ex=collections.defaultdict(list)
for i,f in enumerate(F):
    for e in (0,-1):
        p=f['P'][e];z=f['Z'][e];pt=Point(p);dd=math.dist(p,AC)
        if dd>7000:continue
        touch=[x for x in tree.query(pt.buffer(1.6)) if x!=i and L[x].distance(pt)<1.6]
        if touch:
            # touching something at a different height?
            hs=[]
            for x in touch:
                g=F[x];j=min(range(len(g['P'])),key=lambda j:math.dist(g['P'][j],p));hs.append(g['Z'][j])
            if all(abs(h-z)>2 for h in hs):cat['touch only at other height']+=1;ex['touch only at other height'].append((round(dd),[round(v) for v in p],f['k'],round(z,1),[round(h,1) for h in hs]))
            continue
        cand=sorted((L[x].distance(pt),x) for x in tree.query(pt.buffer(40)) if x!=i)
        if not cand:cat['dead end, nothing within 40m']+=1;continue
        dm,x=cand[0];key='gap %s m'%('<15' if dm<15 else '15-40')
        cat[key]+=1;ex[key].append((round(dd),[round(v) for v in p],f['k'],round(z,1),F[x]['k'],round(dm,1)))
print(cat)
for k,v in ex.items():
    print('==',k)
    for e in sorted(v)[:40]:print(e)
