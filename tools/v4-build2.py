import pyarrow.parquet as pq, json, math, collections, numpy as np, shapely
from shapely import wkb
from shapely.geometry import box, Point
from shapely.ops import unary_union
LAT0,LON0=37.4628,126.4388;KX=111.32*math.cos(math.radians(LAT0))*1000;KY=110.57*1000
def tr(g): return shapely.transform(g,lambda a:np.column_stack([(a[:,0]-LON0)*KX,(a[:,1]-LAT0)*KY]))
R=21500;CIRC=Point(0,0).buffer(R,64);BB=box(-R,-R,R,R)
def load(f):
    out=[]
    for r in pq.read_table(f).to_pylist():
        g=tr(wkb.loads(r['geometry']))
        if not g.intersects(CIRC): continue
        r['g']=g;r['tags']=dict(r.get('source_tags') or []);r['name']=(r.get('names') or {}).get('primary');out.append(r)
    return out
def enc(coords):
    o=[];px=py=0;last=None
    for x,y in coords:
        x,y=round(x*10),round(y*10)
        if (x,y)==last: continue
        o+=[x-px,y-py];px,py=x,y;last=(x,y)
    return o
def tol_at(g,near,far):
    d=g.centroid.distance(Point(0,0)) if not g.is_empty else 0
    return near if d<5000 else near*2 if d<10000 else far
def polys(g,tol,minarea=0,clip=CIRC):
    g=g.intersection(clip) if clip is not None else g
    if tol: g=g.simplify(tol)
    res=[]
    for p in getattr(g,'geoms',[g]):
        if p.geom_type!='Polygon' or p.is_empty or p.area<=minarea: continue
        res.append([enc(p.exterior.coords)]+[enc(i.coords) for i in p.interiors if i.length>8])
    return res
def lines(g,tol,clip=CIRC):
    g=g.intersection(clip)
    if tol: g=g.simplify(tol)
    return [enc(l.coords) for l in getattr(g,'geoms',[g]) if l.geom_type=='LineString' and not l.is_empty and l.length>1]
D={'o':[LAT0,LON0],'R':R}
infra=load('W_infrastructure.parquet');lu=load('W_land_use.parquet');land=load('W_land.parquet');water=load('W_water.parquet');lc=load('W_land_cover.parquet');seg=load('W_segment.parquet')
airport=[r for r in infra if r['class']=='international_airport'][0]['g']
# land
landg=[];L=[]
for r in land:
    if r['class'] in('land','island','islet') and r['g'].geom_type in('Polygon','MultiPolygon'):
        landg.append(r['g'].intersection(CIRC));L+=polys(r['g'],tol_at(r['g'],2,8),150)
D['land']=L
LANDU=unary_union(landg)
isl=[p for p in getattr(LANDU,'geoms',[LANDU]) if p.contains(Point(0,0))][0];print('island area km2',isl.area/1e6)
CODE={'grass':'gr','grassland':'gr','meadow':'gr','park':'pa','garden':'pa','flowerbed':'pa','cemetery':'gr','grave_yard':'gr','farmland':'fa','farmyard':'fa','wood':'fo','forest':'fo','scrub':'sc','heath':'sc','shrubbery':'sc','wetland':'we','beach':'sa','sand':'sa','bare_rock':'ro','shingle':'ro','residential':'re','industrial':'in','commercial':'in','retail':'in','works':'in','railway':'in','construction':'co','brownfield':'co','greenfield':'co','golf_course':'go','fairway':'go','green':'gg','bunker':'bu','salt_pond':'sp','pitch':'pi','pedestrian':'pe','plaza':'pe','school':'re','university':'re','military':'co'}
C=collections.defaultdict(list)
for r in lc:
    k={'barren':'lb','shrub':'ls','crop':'lcr','forest':'lf','urban':'lu','wetland':'lw'}.get(r['subtype'])
    if k: C[k]+=polys(r['g'],15,3000)
for r in land+lu:
    k=CODE.get(r['class'])
    if k and r['g'].geom_type in('Polygon','MultiPolygon'):
        ina=r['g'].intersects(airport)
        C[k]+=polys(r['g'],0.8 if ina else tol_at(r['g'],2.5,6),30 if ina else 250)
D['cover']=C
W=[];WL=[];waterg=[]
for r in water:
    if r['g'].geom_type in('Polygon','MultiPolygon'):
        if r['class']=='ocean': continue
        waterg.append(r['g']);W+=polys(r['g'],2,80)
    elif r['g'].geom_type=='LineString' and r['g'].distance(Point(0,0))<12000: WL+=[[ {'river':8,'canal':6,'stream':3}.get(r['class'],2), l] for l in lines(r['g'],2)]
D['water']=W;D['wline']=WL
A={'area':polys(airport,1),'apron':[],'twp':[],'heli':[],'rwy':[],'stop':[],'taxi':[]}
for r in infra:
    if r['subtype']!='airport' or not r['g'].intersects(airport.buffer(200)): continue
    c=r['class'];g=r['g']
    if c=='apron': A['apron']+=polys(g,0.5)
    elif c=='taxiway' and g.geom_type!='LineString': A['twp']+=polys(g,0.5)
    elif c=='helipad': A['heli']+=polys(g,0.3)
    elif c=='runway' and r['tags'].get('length')!='181': A['rwy'].append({'ref':r['tags'].get('ref'),'w':float(r['tags'].get('width',60)),'l':enc(g.coords)})
    elif c=='stopway': A['stop'].append(enc(g.coords))
    elif c in('taxiway','taxilane'): A['taxi'].append([1 if c=='taxiway' else 0,r['tags'].get('ref') or '',enc(g.coords)])
D['air']=A
# buildings
bld=load('W_building.parquet')
def height(r,a,kind):
    n=r['name'] or '';c=r['class']
    if r['height']: return r['height']
    if kind=='t1': return 34
    if kind=='t2': return 36
    if kind=='cc': return 26
    if kind=='tc': return 24
    if r['num_floors']: return r['num_floors']*3.4
    if kind=='h': return 32
    if kind=='c': return 18
    if kind=='k': return 14
    if kind=='a': return 55
    if kind=='p': return 16
    if c=='hotel': return 45
    if kind=='r': return 4
    return 16 if a>6000 else 11 if a>1500 else 7 if a>300 else 5
B=[];cnt=collections.Counter();TB=collections.defaultdict(list)
for r in bld:
    if r.get('is_underground'): continue
    g=r['g'];a=g.area;n=r['name'] or ''
    if a<25: continue
    d=g.centroid.distance(Point(0,0))
    far=d>6500
    if far and a<350 and not r['height']: continue
    if d>R: continue
    kind=('t1' if '제1여객터미널' in n else 't2' if '제2여객터미널' in n else None) if ('여객터미널' in n and '주차' not in n) else 'cc' if '탑승동' in n else 'tc' if n.endswith('교통센터') or n=='교통센터' else 'h' if (r['class']=='hangar' or '정비고' in n or '격납고' in n) else 'c' if ('화물' in n or '물류' in n or r['class']=='warehouse') else 'k' if r['class']=='storage_tank' else 'a' if r['class']=='apartments' else 'p' if r['class']=='parking' or '주차' in n else 'i' if r['class'] in('industrial',) else 'r' if r['class'] in('roof','shelter','greenhouse') else 'o' if r['class'] in('commercial','hotel','retail','office') else 'b'
    if kind is None: kind='b'
    if kind in('t1','t2','cc','tc'): TB[kind].append(g)
    ina=g.intersects(airport)
    for p in polys(g,0.4 if ina else 1.0 if not far else 2.5,20,None):
        e=[kind,round(height(r,a,kind)),p]
        if n and a>5000: e.append(n.replace('인천국제공항 ',''))
        B.append(e);cnt[kind]+=1
D['bld']=B;print('buildings',len(B),cnt)
# T1 hall geometry info
t1=unary_union(TB['t1']);tc=unary_union(TB['tc']).centroid
ds=[Point(c).distance(tc) for c in t1.exterior.coords] if t1.geom_type=='Polygon' else []
print('T1 parts',t1.geom_type,'dist to tc min/max',min(ds) if ds else None,max(ds) if ds else None,'tc',tc.x,tc.y)
t2=unary_union(TB['t2']);print('T2',t2.geom_type,t2.centroid.x,t2.centroid.y,t2.bounds)
cc=unary_union(TB['cc']);print('CC',cc.centroid.x,cc.centroid.y,cc.bounds)
D['tc']=[round(tc.x),round(tc.y)]
# infra polys
I=collections.defaultdict(list)
for r in infra:
    g=r['g']
    if g.geom_type in('Polygon','MultiPolygon'):
        k={'parking':'pk','bridge':'br','pier':'pr','platform':'pl'}.get(r['class'])
        if k and (k!='pk' or g.intersects(isl)): I[k]+=polys(g,0.6,40)
    elif g.geom_type=='LineString' and r['class']=='pier': I['prl']+=lines(g,1)
D['infra']=I
# roads: only those serving the airport
RC={'motorway':'m','trunk':'m','primary':'p','secondary':'p','tertiary':'t','unclassified':'t','residential':'t','living_street':'t','service':'s'}
AIRB=airport.buffer(250);ISLB=isl.buffer(50)
Rd=collections.defaultdict(list)
for r in seg:
    g=r['g']
    if r['subtype']=='rail':
        if r['class'] in('standard_gauge','monorail','light_rail','unknown') and g.intersects(ISLB.buffer(3000)): Rd['r']+=lines(g,1.5)
        continue
    k=RC.get(r['class'])
    if not k: continue
    if k=='m': Rd['m']+=lines(g,1.0)
    elif k=='p' and g.intersects(ISLB): Rd['p']+=lines(g,1.0)
    elif k in('t','s') and g.within(AIRB) and g.length>20: Rd[k]+=lines(g,1.0)
D['road']=Rd;print({k:len(v) for k,v in Rd.items()})
# keep refined gates
D['gates']=json.load(open('/mnt/project-files/tiny-icn/map.json'))['gates']
D['tower']=[[round(v) for v in tr(Point(126.4404463,37.4609315)).coords[0]]]
s=json.dumps(D,separators=(',',':'),ensure_ascii=False);open('/tmp/ov/map2.json','w').write(s)
print(len(s)/1e6,'MB')
for k,v in D.items(): print(k,len(json.dumps(v,separators=(',',':')))//1000,'KB')
# masks for hillshade
import pickle;pickle.dump({'land':LANDU,'water':unary_union(waterg) if waterg else None,'airport':airport,'isl':isl},open('/tmp/ov/masks.pkl','wb'))
