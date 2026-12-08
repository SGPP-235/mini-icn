import json, math
from shapely.geometry import Polygon, Point, LineString, MultiPolygon
from shapely.ops import unary_union
D=json.load(open('map2_v5.json'))
def dec(a):
    x=y=0;o=[]
    for i in range(0,len(a),2):
        x+=a[i];y+=a[i+1];o.append((x/10,y/10))
    return o
def enc(cs):
    o=[];px=py=0
    for x,y in cs:
        X=round(x*10);Y=round(y*10);o+=[X-px,Y-py];px,py=X,Y
    return o
P=lambda rings:Polygon(dec(rings[0]),[dec(r) for r in rings[1:]])
def polys(g,amin=150): return [p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>amin]
def rings(p): return [enc(list(p.exterior.coords))]+[enc(list(h.coords)) for h in p.interiors]
# 1. clean the airfield: buildings on runways/taxiways, stopways, helipads, ponds inside the airfield
A=D['air']
rw=unary_union([LineString(dec(r['l'])).buffer(r['w']/2+110) for r in A['rwy']])
tw=unary_union([LineString(dec(l)).buffer(32) for tw_,ref,l in A['taxi'] if tw_])
air=unary_union([P(r) for r in A['area']])
keep=[];drop=0
for b in D['bld']:
    if b[0] in('t1','t2','cc','tc'): keep.append(b);continue
    p=P(b[2]).buffer(0)
    if p.intersects(rw) or (p.intersects(tw) and b[0] not in('h','c')): drop+=1;continue
    keep.append(b)
D['bld']=keep;print('dropped buildings',drop)
A['stop']=[];A['heli']=[]
nw=len(D['water']);D['water']=[w for w in D['water'] if not P(w).buffer(0).within(air.buffer(200))];print('dropped water',nw-len(D['water']))
# 2. curved roofs: stacked insets that follow a rounded profile
B={b[0]:P(b[2]).buffer(0) for b in D['bld'] if b[0] in('t1','t2','cc','tc')}
T=D['term'];parts={k:unary_union([P(r).buffer(0) for r in T[k]]) for k in('t1v','t2v','tcb')}
tc=Point(D['tc'])
base={'t1':B['t1'].difference(tc.buffer(335,128)),'cc':B['cc'],'t2':B['t2'].difference(parts['t2v'].buffer(4)),'t1v':parts['t1v'],'t2v':parts['t2v'],'tcb':parts['tcb'],'tc':B['tc'].difference(parts['tcb'])}
# kind: eave height, rise, depth to full rise, steps
PROF={'t1':(22,7,17,6),'cc':(26,7,17,6),'t2':(22,6,16,6),'t1v':(36,12,70,7),'t2v':(34,9,60,7),'tcb':(30,7,30,5),'tc':(14,2.2,5,2)}
L=[]
for k,(h0,rise,Dd,n) in PROF.items():
    g=base[k];prev=h0
    for i in range(1,n+1):
        d=Dd*i/n;z=h0+rise*math.sqrt(1-(1-i/n)**2)
        ins=g.buffer(-d,join_style=1).simplify(.6)
        ps=polys(ins,300)
        if not ps: break
        for p in ps: L.append([k,round(prev,2),round(z,2),rings(p)])
        prev=z
T['layers']=L;print('roof layers',len(L))
# trims now sit on the top layer
# 3. departure (upper) and arrival (ground) curbside roads
decks=[]
t1v=parts['t1v'];ang=[math.atan2(y-tc.y,x-tc.x) for x,y in t1v.exterior.coords if math.hypot(x-tc.x,y-tc.y)<215]
a0,a1=min(ang),max(ang);print('t1 span',math.degrees(a0),math.degrees(a1))
def arc(r,a0,a1,z,ramp):
    pts=[];n=60
    for i in range(n+1):
        a=a0+(a1-a0)*i/n;pts.append([tc.x+math.cos(a)*r,tc.y+math.sin(a)*r,z])
    if ramp:
        for end,sg in((0,-1),(-1,1)):
            a=a0 if end==0 else a1;tx,ty=-math.sin(a)*sg,math.cos(a)*sg
            p=pts[end];ext=[[p[0]+tx*d,p[1]+ty*d,max(0,z*(1-d/ramp))] for d in(60,120,180,ramp)]
            pts=ext[::-1]+pts if end==0 else pts+ext
    return pts
decks.append({'lv':'dep','w':24,'pts':arc(176,a0-.06,a1+.06,9,240),'t':'출발 3F'})
decks.append({'lv':'arr','w':26,'pts':arc(146,a0-.08,a1+.08,0,0),'t':'도착 1F'})
v=parts['t2v'];mrr=list(v.minimum_rotated_rectangle.exterior.coords)[:4]
sides=[(mrr[i],mrr[(i+1)%4]) for i in range(4)];sides.sort(key=lambda s:-math.dist(*s))
lt=[b for b in D['bld'] if b[0]=='p' and len(b)>3 and b[3] and '제2' in b[3]]
ref=P(lt[0][2]).centroid if lt else Point(-600,900);print('t2 landside ref',ref)
s=min(sides[:2],key=lambda s:Point((s[0][0]+s[1][0])/2,(s[0][1]+s[1][1])/2).distance(ref))
(x0,y0),(x1,y1)=s;l=math.dist(s[0],s[1]);ux,uy=(x1-x0)/l,(y1-y0)/l
c=v.centroid;mx,my=(x0+x1)/2,(y0+y1)/2;nx,ny=-uy,ux
if (mx-c.x)*nx+(my-c.y)*ny<0: nx,ny=-nx,ny*-1
def line(off,z,ramp,ext=60):
    pts=[[x0+nx*off-ux*ext+ux*l*i/30*(1+2*ext/l)*0+0,0,0] for i in range(0)]
    pts=[];n=24
    for i in range(n+1):
        d=-ext+(l+2*ext)*i/n;pts.append([x0+ux*d+nx*off,y0+uy*d+ny*off,z])
    if ramp:
        a=pts[0];b=pts[-1]
        pts=[[a[0]-ux*dd,a[1]-uy*dd,max(0,z*(1-dd/ramp))] for dd in(ramp,180,120,60)]+pts+[[b[0]+ux*dd,b[1]+uy*dd,max(0,z*(1-dd/ramp))] for dd in(60,120,180,ramp)]
    return pts
decks.append({'lv':'dep','w':24,'pts':line(42,9,220,-70),'t':'출발 3F'})
decks.append({'lv':'arr','w':26,'pts':line(72,0,0,-40),'t':'도착 1F'})
for d in decks: d['pts']=[[round(a,1),round(b,1),round(z,2)] for a,b,z in d['pts']]
T['decks']=decks
D['bridges']=json.load(open('bridges.json'))
D['tower']=D.get('tower')
json.dump(D,open('/tmp/v7/map3b.json','w'),separators=(',',':'))
import os;print(os.path.getsize('map3.json')//1000,'KB')
