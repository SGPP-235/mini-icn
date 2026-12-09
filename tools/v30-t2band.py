# T2 hall as the real band between the two pier junctions: straight landside and airside walls, ends following the piers
import json,math,sys
from shapely.geometry import Polygon,Point,LineString,box
from shapely.ops import unary_union
from shapely import affinity
d=json.load(open(sys.argv[1]));T=d['term'];E=float(sys.argv[3]) if len(sys.argv)>3 else 32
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
rings=lambda p:[enc(list(p.exterior.coords))]+[enc(list(h.coords)) for h in p.interiors]
polys=lambda g,amin=300:[p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>amin]
H0=Polygon(dec(T['t2v'][0][0])).buffer(0);ang=T['t2ax'];c=H0.centroid;D=math.degrees(ang)
R=lambda g:affinity.rotate(g,D,origin=(c.x,c.y));Ri=lambda g:affinity.rotate(g,-D,origin=(c.x,c.y))
x0,y0,x1,y1=Ri(H0).bounds;cx,cy,half=(x0+x1)/2,(y0+y1)/2,(x1-x0)/2
dk=unary_union([LineString([q[:2] for q in k['pts']]) for k in T['decks'] if Point(k['pts'][0][:2]).distance(c)<700])
land=1 if Ri(dk).centroid.y>cy else -1
ya,yb=(y0-E,y1) if land>0 else (y0,y1+E)
b2=[b for b in d['bld'] if b[0]=='t2'][0];foot0=Polygon(dec(b2[2][0])).buffer(0)
band=R(box(cx-2000,ya,cx+2000,yb))
core=unary_union([foot0,H0,R(box(cx-half,ya,cx+half,yb))])
hall=max(polys(core.intersection(band)),key=lambda p:p.area).buffer(-4).buffer(4)
# keep only the stretch between the outer edges of the two piers: drop anything beyond where the band leaves the footprint
L_=Ri(hall);hx0,hy0,hx1,hy1=L_.bounds
print('hall band length',round(hx1-hx0),'depth',round(yb-ya),'area',round(hall.area))
T['t2v']=[rings(hall)]
foot=unary_union([foot0,hall]).buffer(1).buffer(-1);b2[2]=rings(foot)
mv=0;HB_=hall.buffer(.5)
for g in d['gates']:
    if not HB_.contains(Point(g['gx'],g['gy'])):continue
    a_=math.radians(g['hdg']);vx,vy=-math.sin(a_),-math.cos(a_);t=0
    while HB_.contains(Point(g['gx']+vx*t,g['gy']+vy*t)) and t<80:t+=.5
    for kx,ky in(('x','y'),('gx','gy')):g[kx]=round(g[kx]+vx*t,1);g[ky]=round(g[ky]+vy*t,1)
    if g.get('g2'):g['g2']=[round(g['g2'][0]+vx*t,1),round(g['g2'][1]+vy*t,1)]
    mv+=1;print(' gate',g['id'],'out',t)
print('gates moved',mv)
Ls=[l for l in T['layers'] if l[0] not in('t2','t2v')]
# piers: eave 22, rounded vault, now only outside the hall band
arms=foot.difference(hall.buffer(3));h0,rise,Dd,n=22,7,17,6;prev=h0
for i in range(1,n+1):
    z=h0+rise*math.sqrt(1-(1-i/n)**2);ps=polys(arms.buffer(-Dd*i/n,join_style=1).simplify(.6))
    if not ps:break
    for p in ps:Ls.append(['t2',round(prev,2),round(z,2),rings(p)])
    prev=z
# hall: barrel vault across the band; each layer is the band narrowed about its centre line, ends stepping in a little
mc=(ya+yb)/2;hw=(yb-ya)/2;h0,rise,n=34,16,9;prev=h0
for i in range(1,n+1):
    th=math.radians(82*i/n);z=h0+rise*math.sin(th)/math.sin(math.radians(82));w=hw*math.cos(th)
    ps=polys(hall.buffer(-2.2*i,join_style=2).intersection(R(box(cx-2000,mc-w,cx+2000,mc+w))),200)
    if not ps:break
    for p in ps:Ls.append(['t2v',round(prev,2),round(z,2),rings(p)])
    prev=z
T['layers']=Ls
sp=R(LineString([(hx0+40,mc),(hx1-40,mc)])).intersection(hall.buffer(-20))
T['trim']['t2v']=[enc(list(q.coords)) for q in getattr(sp,'geoms',[sp]) if q.geom_type=='LineString']
json.dump(d,open(sys.argv[2],'w'),separators=(',',':'))
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
fig,a=plt.subplots(figsize=(9,8));a.plot(*foot.exterior.xy,'k');a.plot(*hall.exterior.xy,'b');a.plot(*H0.exterior.xy,'r--')
for q in d['gates']:
    if abs(q['x']+400)<900 and abs(q['y']-500)<900:a.plot([q['x'],q['gx']],[q['y'],q['gy']],'m-',lw=.6)
a.set_aspect('equal');plt.savefig('/tmp/t2band.png',dpi=70)
