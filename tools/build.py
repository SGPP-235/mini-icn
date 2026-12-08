import pyarrow.parquet as pq, json, math, collections, numpy as np, shapely
from shapely import wkb
from shapely.geometry import box, Point, LineString
from shapely.ops import unary_union
LAT0,LON0=37.4628,126.4388;KX=111.32*math.cos(math.radians(LAT0))*1000;KY=110.57*1000
def tr(g): return shapely.transform(g,lambda a:np.column_stack([(a[:,0]-LON0)*KX,(a[:,1]-LAT0)*KY]))
BB=box(*tr(box(126.33,37.38,126.62,37.56)).bounds)
def load(f):
    out=[]
    for r in pq.read_table(f).to_pylist():
        r['g']=tr(wkb.loads(r['geometry']));r['tags']=dict(r.get('source_tags') or []);r['name']=(r.get('names') or {}).get('primary');out.append(r)
    return out
def enc(coords):
    q=[(round(x*10),round(y*10)) for x,y in coords];o=[];px=py=0;last=None
    for x,y in q:
        if (x,y)==last: continue
        o+= [x-px,y-py];px,py=x,y;last=(x,y)
    return o
def polys(g,tol,minarea=0,bb=BB):
    g=shapely.clip_by_rect(g,*bb.bounds) if bb is not None else g
    if tol: g=g.simplify(tol)
    res=[]
    for p in getattr(g,'geoms',[g]):
        if p.geom_type!='Polygon' or p.is_empty or p.area<=minarea: continue
        res.append([enc(p.exterior.coords)]+[enc(i.coords) for i in p.interiors if i.length>8])
    return res
def lines(g,tol,bb=BB):
    g=shapely.clip_by_rect(g,*bb.bounds)
    if tol: g=g.simplify(tol)
    return [enc(l.coords) for l in getattr(g,'geoms',[g]) if l.geom_type=='LineString' and not l.is_empty and l.length>1]
D={'o':[LAT0,LON0],'bb':[round(v) for v in BB.bounds]}
infra=load('infra.parquet');lu=load('land_use.parquet');land=load('land.parquet');water=load('water.parquet');lc=load('land_cover.parquet');bld=load('building.parquet');seg=load('segment.parquet')
airport=[r for r in infra if r['class']=='international_airport'][0]['g']
# land
L=[]
for r in land:
    if r['class'] in('land','island','islet') and r['g'].geom_type in('Polygon','MultiPolygon'): L+=polys(r['g'],2,200)
D['land']=L
# cover
CODE={'grass':'gr','grassland':'gr','meadow':'gr','park':'pa','garden':'pa','flowerbed':'pa','cemetery':'gr','grave_yard':'gr','farmland':'fa','farmyard':'fa','wood':'fo','forest':'fo','scrub':'sc','heath':'sc','shrubbery':'sc','wetland':'we','beach':'sa','sand':'sa','bare_rock':'ro','shingle':'ro','residential':'re','industrial':'in','commercial':'in','retail':'in','works':'in','railway':'in','construction':'co','brownfield':'co','greenfield':'co','golf_course':'go','fairway':'go','green':'gg','bunker':'bu','salt_pond':'sp','pitch':'pi','pedestrian':'pe','plaza':'pe','school':'re','university':'re','military':'co'}
C=collections.defaultdict(list)
for r in lc:
    k={'barren':'lb','shrub':'ls','crop':'lcr','forest':'lf','urban':'lu','wetland':'lw'}.get(r['subtype'])
    if k: C[k]+=polys(r['g'],12,2000)
for r in land+lu:
    k=CODE.get(r['class'])
    if k and r['g'].geom_type in('Polygon','MultiPolygon'):
        ina=r['g'].intersects(airport)
        C[k]+=polys(r['g'],0.8 if ina else 2.5,30 if ina else 250)
D['cover']=C
W=[];WL=[]
for r in water:
    if r['g'].geom_type in('Polygon','MultiPolygon'):
        if r['class']=='ocean': continue
        W+=polys(r['g'],1.5,60)
    elif r['g'].geom_type=='LineString': WL+=[[ {'river':8,'canal':6,'stream':3}.get(r['class'],2), l] for l in lines(r['g'],2)]
D['water']=W;D['wline']=WL
# airport
A={'area':polys(airport,1),'apron':[],'twp':[],'heli':[],'rwy':[],'stop':[],'taxi':[]}
for r in infra:
    if r['subtype']!='airport': continue
    c=r['class'];g=r['g']
    if c=='apron': A['apron']+=polys(g,0.5)
    elif c=='taxiway' and g.geom_type!='LineString': A['twp']+=polys(g,0.5)
    elif c=='helipad': A['heli']+=polys(g,0.3)
    elif c=='runway' and r['tags'].get('length')!='181': A['rwy'].append({'ref':r['tags'].get('ref'),'w':float(r['tags'].get('width',60)),'l':enc(g.coords)})
    elif c=='stopway': A['stop'].append(enc(g.coords))
    elif c in('taxiway','taxilane'): A['taxi'].append([1 if c=='taxiway' else 0,r['tags'].get('ref') or '',enc(g.coords)])
D['air']=A
# buildings
def height(r,a):
    n=r['name'] or '';c=r['class']
    if r['height']: return r['height']
    if '여객터미널' in n and '주차' not in n: return 34
    if '탑승동' in n: return 24
    if '교통센터' in n: return 22
    if r['num_floors']: return r['num_floors']*3.6
    if c=='hangar' or '정비고' in n: return 30
    if '화물' in n or '물류' in n: return 16
    if c=='storage_tank': return 14
    if c=='apartments': return 45
    if c in('roof','shelter','greenhouse'): return 4
    if c=='parking': return 12
    return 14 if a>6000 else 10 if a>1500 else 7 if a>300 else 5
B=[];termB=[]
for r in bld:
    if r.get('is_underground'): continue
    g=r['g']
    if not g.intersects(BB): continue
    a=g.area;n=r['name'] or ''
    if a<25: continue
    kind='t' if (('여객터미널' in n and '주차' not in n) or '탑승동' in n) else 'h' if (r['class']=='hangar' or '정비고' in n) else 'c' if ('화물' in n or '물류' in n) else 'k' if r['class']=='storage_tank' else 'a' if r['class']=='apartments' else 'i' if r['class'] in('industrial','warehouse') else 'r' if r['class'] in('roof','shelter') else 'b'
    if kind=='t': termB.append(g)
    ina=g.intersects(airport)
    for p in polys(g,0.4 if ina else 1.0,20):
        e=[kind,round(height(r,a)),p]
        if n and a>7000: e.append(n)
        B.append(e)
D['bld']=B
# infra polys
I=collections.defaultdict(list)
for r in infra:
    g=r['g']
    if g.geom_type in('Polygon','MultiPolygon'):
        k={'parking':'pk','bridge':'br','pier':'pr','platform':'pl'}.get(r['class'])
        if k: I[k]+=polys(g,0.6,40)
    elif g.geom_type=='LineString' and r['class']=='pier': I['prl']+=lines(g,1)
D['infra']=I
# roads
RC={'motorway':'m','trunk':'m','primary':'p','secondary':'p','tertiary':'t','unclassified':'t','residential':'t','living_street':'t','service':'s'}
R=collections.defaultdict(list)
for r in seg:
    if r['subtype']=='rail': R['r']+=lines(r['g'],1.5);continue
    k=RC.get(r['class'])
    if not k: continue
    if k=='s' and r['g'].length<25: continue
    R[k]+=lines(r['g'],1.0 if k!='m' else 0.6)
D['road']=R
# gates and stands
T=unary_union(termB);aprons=unary_union([r['g'] for r in infra if r['class']=='apron'])
G=[];bad=0
for r in infra:
    if r['class']!='airport_gate' or not r['tags'].get('ref'): continue
    p=r['g'];best=None
    for i in range(72):
        a=i*math.pi/36;q=Point(p.x+math.sin(a)*60,p.y+math.cos(a)*60);d=q.distance(T)
        if best is None or d>best[0]: best=(d,a)
    d,a=best
    # push stand so that centre is ~48m from building
    k=48
    for kk in range(30,110,4):
        q=Point(p.x+math.sin(a)*kk,p.y+math.cos(a)*kk)
        if q.distance(T)>=46: k=kk;break
    sx,sy=p.x+math.sin(a)*k,p.y+math.cos(a)*k
    if not aprons.contains(Point(sx,sy)): bad+=1
    ref=r['tags']['ref'];n=int(''.join(ch for ch in ref if ch.isdigit()) or 0)
    area='제1여객터미널' if n<100 else '탑승동' if n<200 else '제2여객터미널'
    G.append({'id':ref,'area':area,'gx':round(p.x,1),'gy':round(p.y,1),'x':round(sx,1),'y':round(sy,1),'hdg':round((math.degrees(a)+180)%360)})
G.sort(key=lambda g:int(''.join(ch for ch in g['id'] if ch.isdigit()) or 0))
D['gates']=G;print('gates',len(G),'stand not on apron',bad)
# wide land
WB=box(*tr(box(125.6,36.9,127.3,38.05)).bounds);WL2=[]
for r in load('landwide.parquet'):
    if r['class'] in('land','island','islet') and r['g'].geom_type in('Polygon','MultiPolygon'): WL2+=polys(r['g'],90,60000,WB)
D['wide']=WL2;D['wbb']=[round(v) for v in WB.bounds]
s=json.dumps(D,separators=(',',':'),ensure_ascii=False);open('/mnt/project-files/tiny-icn/map.json','w').write(s)
print(len(s)/1e6,'MB');
for k,v in D.items(): print(k,len(json.dumps(v,separators=(',',':')))//1000,'KB')
json.dump({'T':[list(g.exterior.coords) for g in getattr(T,'geoms',[T])]},open('term.json','w'))
