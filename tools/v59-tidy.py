# v59: tidy-up after the author's review of the v58 screens.
# 1. Small unnamed boxes on the airfield around the control tower (OSM "building=yes" stubs) are removed; named ones stay.
# 2. Car-park outlines that lie inside a larger car park are dropped (both got rows of cars, at different angles).
# 3. Hotels get kinds of their own so the page can model them (heights stay as mapped): Grand Hyatt west tower (hyw, the
#    wave-shaped glass tower by Gensler, 2014), east tower (hye) on its podium (hyp), Nest Hotel (nst); Paradise City's ground-level decks become gardens (pgd) and its plaza a glass roof (pgl).
# Runs last, after v46-airside.py.   usage: python3 v59-tidy.py map_in.json map_out.json
import json,sys,math
from shapely.geometry import Polygon
from shapely.validation import make_valid
M=json.load(open(sys.argv[1]))
def dec(r):
    x=y=0;o=[]
    for i in range(0,len(r),2):x+=r[i];y+=r[i+1];o.append((x/10,y/10))
    return o
def cen(b):
    r=dec(b[2][0]);xs=[p[0] for p in r];ys=[p[1] for p in r];return (min(xs)+max(xs))/2,(min(ys)+max(ys))/2
def area(b):
    r=dec(b[2][0]);return abs(sum(r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1] for i in range(len(r)-1)))/2
def nm(b):return b[3] if len(b)>3 and b[3] else ''
def z0(b):return b[4] if len(b)>4 else 0
def setrec(b,kind=None,h=None,name=None,z=None):
    while len(b)<5:b.append('' if len(b)==3 else 0)
    if kind:b[0]=kind
    if h is not None:b[1]=h
    if name is not None:b[3]=name
    if z is not None:b[4]=z
    if not b[4]:
        b.pop()
        if not b[3]:b.pop()
tw=M['tower'][0];out=[];n={'tower':0}
for b in M['bld']:
    c=cen(b)
    if b[0]=='b' and not nm(b) and area(b)<1000 and math.hypot(c[0]-tw[0],c[1]-tw[1])<800:n['tower']+=1;continue
    out.append(b)
M['bld']=out
def near(b,x,y,r=12):
    c=cen(b);return math.hypot(c[0]-x,c[1]-y)<r
for b in M['bld']:
    k=b[0]
    if k=='o' and near(b,1528,-2531):setrec(b,'hyw');n['hyw']=1
    elif '하얏트' in nm(b):setrec(b,'hyp');n['hyp']=1
    elif k=='o' and near(b,1642,-2449) and z0(b):setrec(b,'hye');n['hye']=1
    elif '네스트' in nm(b):setrec(b,'nst');n['nst']=1
    elif k=='ins' and not nm(b):setrec(b,name='오션 타워');n['ocean']=1
    elif k=='pal' and b[1]<=4 and not z0(b):setrec(b,'pgd');n['pgd']=n.get('pgd',0)+1
    elif k=='pal' and near(b,1574,-2820) and z0(b):setrec(b,'pgl');n['pgl']=1
# the glass dome was a stack of seven rings; the page now draws one smooth dome (dmt) on the lowest ring (the drum)
dm=[b for b in M['bld'] if b[0]=='dom' and z0(b)>=12]
if dm:
    base=min(dm,key=z0);top=max(b[1] for b in dm);M['bld']=[b for b in M['bld'] if not(b[0]=='dom' and z0(b)>=12)]
    i=max(i for i,b in enumerate(M['bld']) if b[0]=='dom');M['bld'].insert(i+1,['dmt',top,base[2],'',z0(base)]);n['dome']=len(dm)
# nested car parks
pk=M['infra']['pk'];P=[]
for f in pk:
    try:P.append(make_valid(Polygon(dec(f[0]),[dec(h) for h in f[1:]])))
    except Exception:P.append(None)
keep=[]
for i,p in enumerate(P):
    drop=False
    if p is not None and p.area>0:
        for j,q in enumerate(P):
            if j!=i and q is not None and q.area>p.area*1.3 and q.bounds[0]<=p.bounds[2] and q.bounds[2]>=p.bounds[0] and q.bounds[1]<=p.bounds[3] and q.bounds[3]>=p.bounds[1]:
                if p.intersection(q).area>.7*p.area:drop=True;break
    if not drop:keep.append(pk[i])
n['pk']=len(pk)-len(keep);M['infra']['pk']=keep
json.dump(M,open(sys.argv[2],'w'),separators=(',',':'),ensure_ascii=False)
print(n,len(M['bld']))
