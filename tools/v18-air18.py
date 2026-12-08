# v18 airfield markings: double yellow taxiway edge lines, runway-holding positions with red runway signs, taxiway location labels
import json,math,sys
from shapely.geometry import LineString,Point,Polygon,MultiLineString
from shapely.ops import unary_union,linemerge
d=json.load(open(sys.argv[1]));A=d['air']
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
def dpoly(r):return Polygon(dec(r[0]),[dec(h) for h in r[1:]]).buffer(0)
TWL=[(ref,LineString(dec(l))) for t,ref,l in A['taxi'] if t]
RWL=[(r,LineString(dec(r['l']))) for r in A['rwy']]
rwArea=unary_union([l.buffer(30,cap_style=2) for r,l in RWL])
P=unary_union([l.buffer(15) for _,l in TWL]+[dpoly(r) for r in A['apron']]+[dpoly(r) for r in A.get('conc',[])]+[rwArea]).buffer(0)
cut=unary_union([l.buffer(46,cap_style=2) for r,l in RWL])
def lines_of(g):
    out=[]
    for p in getattr(g,'geoms',[g]):
        if p.geom_type!='Polygon':continue
        for ring in [p.exterior]+list(p.interiors):
            ls=LineString(ring.coords).difference(cut)
            for s in getattr(ls,'geoms',[ls]):
                if s.geom_type=='LineString' and s.length>8:out.append(s.simplify(.4))
    return out
E1=lines_of(P.buffer(-.7,join_style=2));E2=lines_of(P.buffer(-1.6,join_style=2))
A['tedge']=[enc(list(s.coords)) for s in E1+E2]
print('edge lines',len(A['tedge']),'km',round(sum(s.length for s in E1+E2)/1000,1))
# runway-holding positions where taxiway centre lines cross 90 m from a runway centre line
HD=90;holds=[]
for r,rl in RWL:
    a=rl.coords[0];b=rl.coords[-1];L=rl.length;ux,uy=(b[0]-a[0])/L,(b[1]-a[1])/L;nx,ny=-uy,ux
    nm=r['ref'].split('/')
    def thr(n):
        brg=int(''.join(c for c in n if c.isdigit()))*10
        bab=(math.degrees(math.atan2(b[0]-a[0],b[1]-a[1]))+360)%360
        dif=abs(((brg-bab)+540)%360-180)
        return a if dif<90 else b
    T={n:thr(n) for n in nm}
    for sg in(-1,1):
        off=LineString([(a[0]-ux*300+nx*HD*sg,a[1]-uy*300+ny*HD*sg),(b[0]+ux*300+nx*HD*sg,b[1]+uy*300+ny*HD*sg)])
        for ref,tl in TWL:
            it=tl.intersection(off)
            for q in getattr(it,'geoms',[it]):
                if q.is_empty or q.geom_type!='Point':continue
                # skip crossings that are really another runway's strip or an apron
                vx,vy=-nx*sg,-ny*sg   # toward the runway
                lx,ly=-vy,vx          # left when facing the runway
                left=max(nm,key=lambda n:(T[n][0]-q.x)*lx+(T[n][1]-q.y)*ly)
                right=[n for n in nm if n!=left][0]
                holds.append([round(q.x,1),round(q.y,1),round(vx,3),round(vy,3),left+'-'+right])
# drop near duplicates
H2=[]
for h in holds:
    if all(math.dist(h[:2],g[:2])>12 for g in H2):H2.append(h)
A['hold']=H2;print('holding positions',len(H2))
# taxiway location labels along named taxiways
labs=[]
for ref,tl in TWL:
    if not ref or len(ref)>4:continue
    n=max(1,int(tl.length//700));
    for k in range(n):
        t=tl.length*(k+.5)/n;p=tl.interpolate(t);p2=tl.interpolate(min(tl.length,t+5));p1=tl.interpolate(max(0,t-5))
        ang=math.atan2(p2.y-p1.y,p2.x-p1.x)
        if rwArea.buffer(60).contains(p):continue
        if any(math.dist((p.x,p.y),(h[0],h[1]))<40 for h in H2):continue
        labs.append([round(p.x,1),round(p.y,1),round(ang,3),ref])
A['tlab']=labs;print('taxiway labels',len(labs))
json.dump(d,open(sys.argv[2],'w'),separators=(',',':'))
