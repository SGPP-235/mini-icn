import pyarrow.parquet as pq, json, math, collections, pickle, numpy as np, shapely
from shapely import wkb
from shapely.geometry import Point, MultiLineString, LineString
from shapely.ops import linemerge, unary_union
LAT0,LON0=37.4628,126.4388;KX=111.32*math.cos(math.radians(LAT0))*1000;KY=110.57*1000
def tr(g): return shapely.transform(g,lambda a:np.column_stack([(a[:,0]-LON0)*KX,(a[:,1]-LAT0)*KY]))
R=21500;CIRC=Point(0,0).buffer(R,64)
mk=pickle.load(open('/tmp/ov/masks.pkl','rb'));isl=mk['isl'];airport=mk['airport'];ISLB=isl.buffer(60);AIRB=airport.buffer(300)
def enc(coords):
    o=[];px=py=0;last=None
    for x,y in coords:
        x,y=round(x*10),round(y*10)
        if (x,y)==last: continue
        o+=[x-px,y-py];px,py=x,y;last=(x,y)
    return o
RC={'motorway':'m','trunk':'m','primary':'p','secondary':'p','tertiary':'t','unclassified':'t','residential':'t','living_street':'t','service':'s'}
G=collections.defaultdict(list)
t=pq.read_table('/tmp/ov/W_segment.parquet',columns=['subtype','class','subclass','geometry']).to_pylist()
for r in t:
    if r['subtype']!='road':continue
    k=RC.get(r['class'])
    if not k:continue
    g=tr(wkb.loads(r['geometry']))
    if not g.intersects(CIRC):continue
    if k=='p' and not (g.intersects(ISLB) or g.distance(Point(0,0))<R):continue
    if k=='t' and not g.intersects(ISLB):continue
    if k=='s':
        if r['subclass'] in('driveway','parking_aisle') and not g.intersects(AIRB):continue
        if not g.intersects(AIRB) and not g.intersects(ISLB):continue
        if not g.intersects(AIRB) and g.length<60:continue
    G[k].append(g.intersection(CIRC))
print({k:len(v) for k,v in G.items()})
# merge each class into long continuous lines
M={}
for k,gs in G.items():
    ls=[]
    for g in gs:
        for l in getattr(g,'geoms',[g]):
            if l.geom_type=='LineString' and l.length>0.5: ls.append(l)
    m=linemerge(MultiLineString(ls))
    M[k]=[l for l in getattr(m,'geoms',[m])]
# connected components over all classes; drop small isolated pieces
key=lambda p:(round(p[0]/3),round(p[1]/3))
par={}
def f(a):
    while par.setdefault(a,a)!=a:
        par[a]=par[par[a]];a=par[a]
    return a
allL=[(k,l) for k,ls in M.items() for l in ls]
# snap: node every vertex so T-junctions mid-line connect too
for k,l in allL:
    cs=list(l.coords);a=f(key(cs[0]))
    for c in cs[1:]:
        b=f(key(c))
        if a!=b: par[b]=a
        a=f(a)
comp=collections.Counter()
for k,l in allL: comp[f(key(l.coords[0]))]+=l.length
out=collections.defaultdict(list);drop=0
for k,l in allL:
    tot=comp[f(key(l.coords[0]))]
    if k!='m' and tot<(400 if k=='s' else 250): drop+=1;continue
    l2=l.simplify(1.0 if l.distance(Point(0,0))<8000 else 2.0)
    out[k].append(enc(l2.coords))
print('dropped',drop,{k:len(v) for k,v in out.items()})
d=json.load(open('/tmp/v7/map3b.json'))
rail=d['road'].get('r',[])
d['road']={**out,'r':rail}
json.dump(d,open('/tmp/v7/map4.json','w'),separators=(',',':'))
import os;print(os.path.getsize('/tmp/v7/map4.json'))
