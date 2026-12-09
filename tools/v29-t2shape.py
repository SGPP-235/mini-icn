# T2 hall: deeper toward the apron, squarer ends, gates on that face moved out with it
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
H0=Polygon(dec(T['t2v'][0][0])).buffer(0);ang=T['t2ax'];c=H0.centroid
loc=affinity.rotate(H0,-math.degrees(ang),origin=(c.x,c.y),use_radians=False);x0,y0,x1,y1=loc.bounds
cx,cy,half,hw=(x0+x1)/2,(y0+y1)/2,(x1-x0)/2,(y1-y0)/2
# landside = the side with the raised curb roads
dk=unary_union([LineString([q[:2] for q in k['pts']]) for k in T['decks'] if Point(k['pts'][0][:2]).distance(c)<700])
dl=affinity.rotate(dk,-math.degrees(ang),origin=(c.x,c.y));land=1 if dl.centroid.y>cy else -1
E=float(sys.argv[3]) if len(sys.argv)>3 else 32
ya,yb=(y0-E,y1) if land>0 else (y0,y1+E)
print('hall',round(2*half),'x',round(2*hw),'-> depth',round(yb-ya),'landside',land)
ncx,ncy,nhw=cx,(ya+yb)/2,(yb-ya)/2
def hall(fx=1,fy=1,r=20):
    g=box(ncx-half*fx,ncy-nhw*fy,ncx+half*fx,ncy+nhw*fy);r=min(r,nhw*fy*.9);g=g.buffer(-r).buffer(r,resolution=6)
    return affinity.rotate(g,math.degrees(ang),origin=(c.x,c.y))
H=hall();T['t2v']=[rings(H)]
# airside face of the old hall, in world coords; gates whose face sits on it move out by E
an=-land;ux,uy=math.cos(ang),math.sin(ang);nx,ny=-uy*an,ux*an   # outward normal of the airside face in world coords
edge=affinity.rotate(LineString([(cx-half,cy+an*hw),(cx+half,cy+an*hw)]),math.degrees(ang),origin=(c.x,c.y))
mv=0
for g in d['gates']:
    if edge.distance(Point(g['gx'],g['gy']))<9:
        for kx,ky in(('x','y'),('gx','gy')):g[kx]=round(g[kx]+nx*E,1);g[ky]=round(g[ky]+ny*E,1)
        if g.get('g2'):g['g2']=[round(g['g2'][0]+nx*E,1),round(g['g2'][1]+ny*E,1)]
        mv+=1
HB_=H.buffer(.5)
for g in d['gates']:
    if not HB_.contains(Point(g['gx'],g['gy'])):continue
    a_=math.radians(g['hdg']);vx,vy=-math.sin(a_),-math.cos(a_);t=0
    while HB_.contains(Point(g['gx']+vx*t,g['gy']+vy*t)) and t<80:t+=.5
    for kx,ky in(('x','y'),('gx','gy')):g[kx]=round(g[kx]+vx*t,1);g[ky]=round(g[ky]+vy*t,1)
    if g.get('g2'):g['g2']=[round(g['g2'][0]+vx*t,1),round(g['g2'][1]+vy*t,1)]
    mv+=1;print(' gate',g['id'],'out',t)
print('gates moved',mv)
b2=[b for b in d['bld'] if b[0]=='t2'][0];foot=unary_union([Polygon(dec(b2[2][0])).buffer(0),H]).buffer(2).buffer(-2);b2[2]=rings(foot)
L=[l for l in T['layers'] if l[0]!='t2v'];h0,rise,n=34,16,9;prev=h0
for i in range(1,n+1):
    th=math.radians(82*i/n);z=h0+rise*math.sin(th)/math.sin(math.radians(82));p=hall(1-.018*i/n,math.cos(th),20*math.cos(th)+3)
    L.append(['t2v',round(prev,2),round(z,2),rings(p)]);prev=z
T['layers']=L
# skylight spine along the new crown
sp=affinity.rotate(LineString([(ncx-half*.86,ncy),(ncx+half*.86,ncy)]),math.degrees(ang),origin=(c.x,c.y));T['trim']['t2v']=[enc(list(sp.coords))]
# floor labels of T2 follow nothing here; apron under the new part
json.dump(d,open(sys.argv[2],'w'),separators=(',',':'))
