# T2 hall as a rectangle squared to the runways: long walls at right angles to the runway direction, ends on the pier walls
import json,math,sys
from shapely.geometry import Polygon,Point,LineString,box
from shapely.ops import unary_union
from shapely import affinity
d=json.load(open(sys.argv[1]));T=d['term']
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
# runway direction -> hall axis at right angles
angs=[]
for r in d['air']['rwy']:
    p=dec(r['l']);(x0,y0),(x1,y1)=p[0],p[-1];a=math.degrees(math.atan2(y1-y0,x1-x0));angs.append((a+90)%180)
AX=sum(angs)/len(angs);print('hall axis deg',round(AX,3))
b2=[b for b in d['bld'] if b[0]=='t2'][0];foot0=Polygon(dec(b2[2][0])).buffer(0);c=foot0.centroid
R=lambda g:affinity.rotate(g,AX,origin=(c.x,c.y));Ri=lambda g:affinity.rotate(g,-AX,origin=(c.x,c.y))
XL,XR,YA,YL=[float(v) for v in sys.argv[3].split(',')] if len(sys.argv)>3 else (-755,-60,423,605)
hall=R(box(XL,YA,XR,YL))
F=Ri(foot0).difference(box(-717,YL,-90,YL+120)).difference(box(-721,YA-60,-109,YA))
foot=unary_union([R(F),hall]).buffer(1).buffer(-1);foot=max(polys(foot),key=lambda p:p.area)
T['t2v']=[rings(hall)];b2[2]=rings(foot);T['t2ax']=round(math.radians(AX),4)
print('hall',XR-XL,'x',YL-YA,'m')
# gates on the hall: put each face on the nearest hall wall along its lead-in (in or out)
mv=0;HB=hall.buffer(.6)
for g in d['gates']:
    P=Point(g['gx'],g['gy'])
    if P.distance(hall)>45:continue
    a_=math.radians(g['hdg']);vx,vy=-math.sin(a_),-math.cos(a_)
    ln=LineString([(g['gx']-vx*80,g['gy']-vy*80),(g['gx']+vx*80,g['gy']+vy*80)]).intersection(HB.exterior)
    pts=[q for q in getattr(ln,'geoms',[ln]) if q.geom_type=='Point']
    if not pts:continue
    q=min(pts,key=lambda q:q.distance(P));t=(q.x-g['gx'])*vx+(q.y-g['gy'])*vy
    # only pull in a gate that faces this hall wall from outside, or push one out from inside
    if not HB.contains(P) and (Ri(P).y>YL or Ri(P).x<XL-3 or Ri(P).x>XR+3):continue
    if abs(t)<.3:continue
    for kx,ky in(('x','y'),('gx','gy')):g[kx]=round(g[kx]+vx*t,1);g[ky]=round(g[ky]+vy*t,1)
    if g.get('g2'):g['g2']=[round(g['g2'][0]+vx*t,1),round(g['g2'][1]+vy*t,1)]
    mv+=1;print(' gate',g['id'],'moved',round(t,1))
print('gates moved',mv)
Ls=[l for l in T['layers'] if l[0] not in('t2','t2v')]
arms=foot.difference(hall.buffer(3));h0,rise,Dd,n=22,7,17,6;prev=h0
for i in range(1,n+1):
    z=h0+rise*math.sqrt(1-(1-i/n)**2);ps=polys(arms.buffer(-Dd*i/n,join_style=1).simplify(.6))
    if not ps:break
    for p in ps:Ls.append(['t2',round(prev,2),round(z,2),rings(p)])
    prev=z
mc=(YA+YL)/2;hw=(YL-YA)/2;h0,rise,n=34,16,9;prev=h0
for i in range(1,n+1):
    th=math.radians(82*i/n);z=h0+rise*math.sin(th)/math.sin(math.radians(82));w=hw*math.cos(th);e=2.2*i
    Ls.append(['t2v',round(prev,2),round(z,2),rings(R(box(XL+e,mc-w,XR-e,mc+w)))]);prev=z
T['layers']=Ls
T['trim']['t2v']=[enc(list(R(LineString([(XL+40,mc),(XR-40,mc)])).coords))]
json.dump(d,open(sys.argv[2],'w'),separators=(',',':'))
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
fig,a=plt.subplots(figsize=(9,9));Fr=Ri(foot);a.plot(*Fr.exterior.xy,'k');a.plot(*Ri(hall).exterior.xy,'b')
for q in d['gates']:
    p1=Ri(Point(q['x'],q['y']));p2=Ri(Point(q['gx'],q['gy']))
    if Fr.buffer(120).contains(p2):a.plot([p1.x,p2.x],[p1.y,p2.y],'m-',lw=.6);a.text(p2.x,p2.y,q['id'],fontsize=6)
a.set_aspect('equal');a.grid(True);plt.savefig('/tmp/t2rect.png',dpi=70)
