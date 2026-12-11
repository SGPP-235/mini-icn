# v45: Inspire resort and Paradise City styled after the user's renders and photos.
# Inspire: three copper-finned curved hotel towers (ins), podium and mall (hp, green roofs hpg), a two-tier arena (navy base arn,
# silver cap arc with INSPIRE on the roof), a blue glass dome (dom rings). Paradise City: cream walls with dark roofs (par hotel
# wings, pal podiums), a light-roofed convention centre (pcv). Runs after v44-bldfix.py (it keeps z0 = the height a part stands on).
# usage: python3 v45-resort.py map_in.json map_out.json
import json,sys,math
from shapely.geometry import Polygon,Point
from shapely.validation import make_valid
M=json.load(open(sys.argv[1]))
def dec(r):
    x=y=0;o=[]
    for i in range(0,len(r),2):x+=r[i];y+=r[i+1];o.append((x/10,y/10))
    return o
def enc(c):
    o=[];px=py=0
    for x,y in c:
        X,Y=round(x*10),round(y*10);o+=[X-px,Y-py];px,py=X,Y
    return o
def poly(r):return make_valid(Polygon(dec(r[2][0]),[dec(h) for h in r[2][1:]]))
def rec(kind,h,P,name='',z0=0):
    r=[kind,round(h,1),[enc(list(P.exterior.coords))]+[enc(list(i.coords)) for i in P.interiors]]
    if name or z0:r.append(name)
    if z0:r.append(round(z0,1))
    return r
def chaikin(P,n=2):
    c=list(P.exterior.coords)[:-1]
    for _ in range(n):
        q=[]
        for i in range(len(c)):
            a,b=c[i],c[(i+1)%len(c)];q+=[(a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75)]
        c=q
    return make_valid(Polygon(c))
INS=Point(-4390,330);PAR=Point(1540,-2860)
out=[];n={};par=[]
for r in M['bld']:
    if r[0] not in('b','o','r','hp','ht','c'):out.append(r);continue
    P=poly(r)
    if P.is_empty or P.geom_type!='Polygon':out.append(r);continue
    c=P.centroid;nm=r[3] if len(r)>3 else '';z0=r[4] if len(r)>4 else 0
    if c.distance(INS)<270:
        circ=4*math.pi*P.area/max(P.length,1)**2
        if '아레나' in nm:
            out.append(rec('arn',24,P,nm,z0));cap=P.buffer(-4,join_style=2)
            if not cap.is_empty and cap.geom_type=='Polygon':out.append(rec('arc',38,cap,'',24))
            n['arena']=1
        elif circ>.85 and 1200<P.area<7000:
            R=math.sqrt(P.area/math.pi);zb=max(z0,0);ring=lambda rr:Point(c.x,c.y).buffer(rr,quad_segs=8)
            out.append(rec('dom',zb+5,ring(R),'',zb) if zb else rec('dom',5,ring(R)))
            prev=zb+5
            for k in range(6):
                th=(k+1)/7*math.pi/2;top=zb+5+R*.8*math.sin(th);rr=R*math.cos(k/7*math.pi/2)
                out.append(rec('dom',top,ring(max(rr,2)),'',prev));prev=top
            n['dome']=1
        elif ('타워' in nm or r[1]>=35) and P.area>2000:
            out.append(rec('ins',52,P,nm,z0));n['tower']=n.get('tower',0)+1
        else:
            out.append(rec('hpg' if 8000<P.area<20000 and '리조트' not in nm else 'hp',r[1],P,nm,z0));n['podium']=n.get('podium',0)+1
    elif c.distance(PAR)<250:
        if '호텔' in nm or r[1]>=24:par.append(['par',max(40,r[1]),P,nm,z0]);n['hotel']=n.get('hotel',0)+1
        elif '컨벤션' in nm:par.append(['pcv',max(14,r[1]),P,nm,z0]);n['conv']=1
        else:par.append(['pal',r[1],P,nm,z0]);n['low']=n.get('low',0)+1
    else:
        if r[0] in('hp','ht','c') and len(r)>0:r[0]='b'
        out.append(r)
# Paradise hotel wings are about 30 m deep in the photos (the map has them at about 20 m): widen them and trim what they now cover
from shapely.ops import unary_union
H=unary_union([q[2].buffer(5,join_style=2) for q in par if q[0]=='par'])
for q in par:
    if q[0]=='par':q[2]=q[2].buffer(5,join_style=2)
    else:q[2]=q[2].difference(H)
    for p in (getattr(q[2],'geoms',None) or [q[2]]):
        if p.geom_type=='Polygon' and p.area>=12:out.append(rec(q[0],q[1],p.simplify(.2),q[3],q[4]))
M['bld']=out
json.dump(M,open(sys.argv[2],'w'),separators=(',',':'),ensure_ascii=False)
print(n,len(out))
