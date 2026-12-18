# v65 check of the Terminal 2 Transport Centre in map.json:  python3 test/v65/t2tc.py map.json
#  - the shell's height grid is nowhere steeper than the line of sight (slope < 1): the page draws the shell as the roof
#    edge lifted point by point, which only holds while every point of the surface is in view
#  - the roof plan mirrors itself about the centre line; the skylight lies on the roof, its glass inside its rim
#  - every part of the glass body stays under the shell (its top would poke through the picture otherwise)
#  - part rings are closed (the page builds one wall per ring segment)
#  - the footbridge runs from the glass wall over the departures decks into the terminal wall (v66), on piers clear of the decks
import json,math,sys
import numpy as np
from shapely.geometry import Polygon,LineString,Point
from shapely.affinity import affine_transform
D=json.load(open(sys.argv[1]));T=D['term'];bad=0
def dec(a):
    o=[];x=y=0
    for i in range(0,len(a),2):x+=a[i];y+=a[i+1];o.append((x/10,y/10))
    return o
def fail(m):
    global bad;bad+=1;print('  BAD',m)
P=T.get('t2p');F=T.get('t2f')
if not P or not F:sys.exit('no term.t2p / term.t2f in this map')
G=F['hg'];ux,uy=F['ax'];nx,ny=G['n'];d=G['d'];Z=np.array(G['z'],float).reshape(ny,nx)/10
def hz(x,y):
    X=x-G['o'][0];Y=y-G['o'][1];a=min(nx-1.001,max(0,(X*ux+Y*uy)/d));c=min(ny-1.001,max(0,(Y*ux-X*uy)/d));i=int(a);j=int(c);fa=a-i;fc=c-j
    return (Z[j,i]*(1-fa)+Z[j,i+1]*fa)*(1-fc)+(Z[j+1,i]*(1-fa)+Z[j+1,i+1]*fa)*fc
gy,gx=np.gradient(Z,d);sl=float(np.hypot(gx,gy).max())
print('shell: %d x %d cells of %g m, %.1f to %.1f m high, steepest slope %.2f'%(nx,ny,d,Z.min(),Z.max(),sl))
if sl>=1:fail('the shell is steeper than the line of sight somewhere')
E=Polygon(dec(F['E']));K=Polygon(dec(F['K']));Gl=Polygon(dec(F['G']));o=F['o'];a=math.atan2(uy,ux);ca,sa=math.cos(2*a),math.sin(2*a)
Em=affine_transform(E,[ca,sa,sa,-ca,o[0]-ca*o[0]-sa*o[1],o[1]-sa*o[0]+ca*o[1]]);iou=E.intersection(Em).area/E.union(Em).area
print('roof plan: %.0f m2, mirror overlap %.3f; skylight %.0f m2 with %.0f m2 of glass'%(E.area,iou,K.area,Gl.area))
if iou<.99:fail('the roof plan is not symmetric about the centre line')
if not E.buffer(.2).contains(K):fail('the skylight reaches beyond the roof')
if not K.buffer(.2).contains(Gl):fail('the skylight glass reaches beyond its rim')
edge=[hz(x,y) for x,y in E.exterior.coords];print('roof edge: %.1f m at the wing tips to %.1f m'%(min(edge),max(edge)))
low=1e9;nb=0;tube=[]
for k,z0,h,r,f,od in P:
    for q in r:
        if sum(q[2::2]) or sum(q[3::2]):fail('open ring in a %s part'%k)
    p=Polygon(dec(r[0]))
    if k=='t2g':
        nb+=1;pts=list(p.exterior.coords)+[p.representative_point().coords[0]];m=min(hz(x,y)-h for x,y in pts);low=min(low,m)
        if not E.buffer(.1).contains(p):fail('a body part reaches beyond the roof')
    elif k=='t2w':tube.append((p,z0,h,od))
print('glass body: %d parts, tops at least %.2f m under the shell'%(nb,low))
if low<.5:fail('a body part comes within 0.5 m of the shell')
body=next((b for b in D['bld'] if b[0]=='t2c'),None)
if not body:fail('no ground storey (kind t2c)')
pc=[t for t in tube if t[1]>1];pier=[t for t in tube if t[1]<=1]
if len(pc)!=2 or sorted(t[3] for t in pc)!=[1,2]:fail('the footbridge should be two parts (under the roof: order 1, outside: order 2)')
else:
    # v66: it runs from the glass wall under the arch, over the departures decks, into Terminal 2's landside wall
    U=pc[0][0].union(pc[1][0]);S=[((x-o[0])*ux+(y-o[1])*uy) for x,y in U.convex_hull.exterior.coords];far=Point(o[0]+ux*min(S),o[1]+uy*min(S));near=Point(o[0]+ux*max(S),o[1]+uy*max(S))
    t2=Polygon(dec(next(b for b in D['bld'] if b[0]=='t2')[2][0]))
    dk=[(LineString([(q[0],q[1]) for q in c['pts']]).buffer(c['w']/2,cap_style=2),max(q[2] for q in c['pts'])) for c in T['decks'] if not c.get('br')]
    under=[z for g,z in dk if g.intersects(U)];zb=pc[0][1];zt=pc[0][2]
    wall=Polygon(dec(body[2][0])).exterior.distance(near) if body else 99
    out=next(t for t in pc if t[3]==2);inn=next(t for t in pc if t[3]==1);x,y=out[0].intersection(inn[0].buffer(.6)).centroid.coords[0]
    print('footbridge: %.0f m long, %.1f to %.1f m up, over %d deck pieces (top %.1f m); terminal end %.1f m inside the terminal wall, %.1f m from the glass wall; shell %.1f m up at the joint; %d piers'%(
        max(S)-min(S),zb,zt,len(under),max(under+[0]),t2.exterior.distance(far)*(1 if t2.contains(far) else -1),wall,hz(x,y),len(pier)))
    if not t2.contains(far) or t2.exterior.distance(far)>1.5:fail('the footbridge does not end in the terminal wall')
    if wall>1:fail('the footbridge does not reach the glass wall')
    if under and zb-max(under)<4.5:fail('the footbridge is less than 4.5 m above a deck')
    if hz(x,y)-F['fh']<zt+2:fail('the footbridge would show through the fascia where the two parts meet')
    for p_,z0_,h_,od_ in pier:
        if abs(h_-zb)>.05:fail('a pier does not reach the footbridge')
        if any(g.intersects(p_) for g,z in dk):fail('a pier stands in a deck')
print('ok' if not bad else '%d problem(s)'%bad);sys.exit(1 if bad else 0)
