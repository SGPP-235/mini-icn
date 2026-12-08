# T2: clean symmetric hall with a barrel-vault roof, piers with filled ends and a fuller vault
import json,math,sys
from shapely.geometry import Polygon,Point,LineString,box
from shapely.ops import unary_union
from shapely import affinity
SRC,DST=sys.argv[1],sys.argv[2]
d=json.load(open(SRC))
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
polys=lambda g,amin=300:[p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>amin]
rings=lambda p:[enc(list(p.exterior.coords))]+[enc(list(h.coords)) for h in p.interiors]
polys=lambda g,amin=300:[p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>amin]
T=d['term']
b2=[b for b in d['bld'] if b[0]=='t2'][0]
foot=Polygon(dec(b2[2][0])).buffer(0)          # holes in the pier ends filled
# the mapped outline includes the canopy over the curb: cut the raised curb roads out so they run beside the building, not through it
_c0=foot.centroid
_cut=unary_union([LineString([q[:2] for q in k['pts']]).buffer(8.5) for k in T['decks'] if max(q[2] for q in k['pts'])>2 and Point(k['pts'][0][:2]).distance(_c0)<700])
_parts=polys(foot.difference(_cut).buffer(-4).buffer(4),2000)
print('t2 pieces after cutting the curb roads',[round(p.area) for p in _parts])
foot=max(_parts,key=lambda p:p.area)
old=unary_union([Polygon(dec(r[0])).buffer(0) for r in T['t2v']])
hull=old.convex_hull
mrr=list(hull.minimum_rotated_rectangle.exterior.coords)[:4]
sides=sorted([(mrr[i],mrr[(i+1)%4]) for i in range(4)],key=lambda s:-math.dist(*s))
(ax,ay),(bx,by)=sides[0];ang=math.atan2(by-ay,bx-ax);c=hull.centroid
loc=affinity.rotate(hull,-math.degrees(ang),origin=(c.x,c.y))   # hull in the hall's own frame
x0,y0,x1,y1=loc.bounds
# ends cut square where the hull is still at least 60% as deep as its middle
def depth(x):
    ix=loc.intersection(LineString([(x,y0-10),(x,y1+10)]));return ix.length if not ix.is_empty else 0
full=depth((x0+x1)/2);xa=x0
while depth(xa)<full*.6:xa+=2
xb=x1
while depth(xb)<full*.6:xb-=2
half=max((x0+x1)/2-xa,xb-(x0+x1)/2);cx=(x0+x1)/2;cy=(y0+y1)/2;hw=(y1-y0)/2+4
# keep the hall off the curbside roads: pull its landside edge in until no road runs under it
RL=[LineString(dec(r)) for k in 'ptslm' for r in d['road'].get(k,[]) if len(r)>=4]+[LineString([q[:2] for q in k['pts']]) for k in T['decks']]
near=[affinity.rotate(l,-math.degrees(ang),origin=(c.x,c.y)) for l in RL if l.distance(c)<500]
roads=unary_union([l.buffer(5) for l in near])
ya,yb=cy-hw,cy+hw
def under(a,b):return box(cx-half,a,cx+half,b).intersection(roads).area
up=box(cx-half,cy,cx+half,yb).intersection(roads).area>box(cx-half,ya,cx+half,cy).intersection(roads).area
while under(ya,yb)>120 and yb-ya>150:
    if up:yb-=2
    else:ya+=2
print('hall depth after clearing roads',round(yb-ya),'road area left under it',round(under(ya,yb)))
cy=(ya+yb)/2;hw=(yb-ya)/2
print('hall length',round(half*2),'width',round(hw*2),'axis deg',round(math.degrees(ang),1))
def hall(fx=1,fy=1,r=34):
    g=box(cx-half*fx,cy-hw*fy,cx+half*fx,cy+hw*fy);r=min(r,hw*fy*.9);g=g.buffer(-r).buffer(r,resolution=6)
    return affinity.rotate(g,math.degrees(ang),origin=(c.x,c.y))
H=hall();T['t2v']=[rings(H)];T['t2ax']=round(ang,4)
b2[2]=rings(foot)
L=[l for l in T['layers'] if l[0] not in('t2','t2v')]
# piers: eave 22, rounded vault like T1's piers
arms=foot.difference(H.buffer(3));h0,rise,Dd,n=22,7,17,6;prev=h0
for i in range(1,n+1):
    z=h0+rise*math.sqrt(1-(1-i/n)**2);ps=polys(arms.buffer(-Dd*i/n,join_style=1).simplify(.6))
    if not ps:break
    for p in ps:L.append(['t2',round(prev,2),round(z,2),rings(p)])
    prev=z
# hall: barrel vault across its width, ends nearly upright
h0,rise,n=34,15,8;prev=h0
for i in range(1,n+1):
    th=math.radians(80*i/n);z=h0+rise*math.sin(th)/math.sin(math.radians(80));p=hall(1-.035*i/n,math.cos(th),34*math.cos(th)+4)
    L.append(['t2v',round(prev,2),round(z,2),rings(p)]);prev=z
T['layers']=L
# skylight trim on the piers follows their centre line again
json.dump(d,open(DST,'w'),separators=(',',':'))
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
fig,a=plt.subplots(figsize=(9,8));a.plot(*foot.exterior.xy,'k');a.plot(*old.exterior.xy,'r--');a.plot(*H.exterior.xy,'b')
for l in L:
    if l[0] in('t2','t2v'):
        for r in l[3]:
            p=dec(r);a.plot(*zip(*(p+[p[0]])),lw=.4,color='g')
for q in d['gates']:
    if abs(q['x']+400)<900 and abs(q['y']-500)<900:a.plot([q['x'],q['gx']],[q['y'],q['gy']],'m-',lw=.6)
for k,v in T['trim'].items():
    if k=='t2':
        for r in v:
            p=dec(r);a.plot(*zip(*p),'c',lw=1)
a.set_aspect('equal');plt.savefig('/tmp/t2plan2.png',dpi=80)
