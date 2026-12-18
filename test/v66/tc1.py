# v66 check of the Terminal 1 Transport Centre in map.json:  python3 test/v66/tc1.py map.json
#  - the building is mirror-symmetric about Terminal 1's axis (through the centre of the hall's arcs, term.t1g): the
#    outline, the shell's level parts, the vaults, the pod, the link halls, the painted delta and wing strips
#  - each link hall touches the building and ends at a stair tower; each skybridge leaves a tower, runs square to the
#    terminal's wall, ends inside it, clears every deck it crosses by 5 m, and its piers reach it and stand clear of decks
#  - rings are closed
import json,math,sys
from shapely.geometry import Polygon,LineString,Point
from shapely.affinity import affine_transform
from shapely.ops import unary_union
D=json.load(open(sys.argv[1]));T=D['term'];bad=0
def dec(a):
    o=[];x=y=0
    for i in range(0,len(a),2):x+=a[i];y+=a[i+1];o.append((x/10,y/10))
    return o
def fail(m):
    global bad;bad+=1;print('  BAD',m)
g1=T['t1g'];O=(g1[0],g1[1]);am=math.radians(g1[5]+g1[6]*g1[7]/2);U=(math.cos(am),math.sin(am))
ca,sa=math.cos(2*am),math.sin(2*am);mir=lambda G:affine_transform(G,[ca,sa,sa,-ca,O[0]-ca*O[0]-sa*O[1],O[1]-sa*O[0]+ca*O[1]])
iou=lambda A,B:A.intersection(B).area/A.union(B).area
F=Polygon(dec(next(b for b in D['bld'] if b[0]=='tc')[2][0]));P=T['tcp']
by={}
for k,z0,h,r,f,o in P:
    for q in r:
        if sum(q[2::2]) or sum(q[3::2]):fail('open ring in a %s part'%k);break
    by.setdefault(k,[]).append((z0,h,Polygon(dec(r[0])),o))
def sym(name,G,lim=1.0):
    # overlap with the mirror image, and how far the outline strays from its mirror image (rings are kept to 0.1 m, and the
    # shell's levels are contours on a 0.5 m grid)
    v=iou(G,mir(G));hd=G.boundary.hausdorff_distance(mir(G).boundary);print('  %-22s mirror overlap %.3f, outline within %.2f m of its mirror image'%(name,v,hd))
    if hd>lim:fail(name+' is not symmetric')
print('Transport Centre, mirror overlap about the axis:')
sym('outline',F,.3)
for z in sorted({round(z0,2) for z0,h,g,o in by['tc']})[::6]:sym('shell above %.1f m'%z,unary_union([g for z0,h,g,o in by['tc'] if round(z0,2)==z]))
sym('vaults',unary_union([g for z0,h,g,o in by['tcd'] if z0==0]))
sym('pod',unary_union([g for z0,h,g,o in by['tcp'] if h-z0<2 and z0>15]))
sym('link halls',unary_union([g for z0,h,g,o in by['tcg'] if z0==0]))
sym('glazed delta',Polygon(dec(T['tcf']['G'][0])))
sym('wing glass strips',unary_union([Polygon(dec(w)) for w in T['tcf']['W']]))
halls=[g for z0,h,g,o in by['tcg'] if z0==0]
for g in halls:
    if g.distance(F)>.5:fail('a link hall does not reach the building (%.1f m off)'%g.distance(F))
t1=Polygon(dec(next(b for b in D['bld'] if b[0]=='t1')[2][0]))
dk=[(LineString([(q[0],q[1]) for q in c['pts']]).buffer(c['w']/2,cap_style=2),max(q[2] for q in c['pts'])) for c in T['decks'] if not c.get('br')]
towers=[(z0,h,g) for z0,h,g,o in by.get('tcc',[]) if g.area>40];piers=[(z0,h,g) for z0,h,g,o in by.get('tcc',[]) if g.area<=40]
br=by.get('tck',[])
print('skybridges: %d, stair towers %d, piers %d'%(len(br),len(towers),len(piers)))
if len(br)!=3 or len(towers)!=3:fail('expected 3 skybridges and 3 stair towers')
for z0,h,g,o in br:
    c=list(g.exterior.coords)[:4];e=sorted(range(4),key=lambda i:math.dist(c[i],c[(i+1)%4]))
    m=[((c[i][0]+c[(i+1)%4][0])/2,(c[i][1]+c[(i+1)%4][1])/2) for i in e[:2]];a,b=sorted(m,key=lambda p:math.dist(p,O))
    rad=math.degrees(math.acos(abs(((b[0]-a[0])*(b[0]-O[0])+(b[1]-a[1])*(b[1]-O[1]))/math.dist(a,b)/math.dist(b,O))))
    tw=min(towers,key=lambda t:t[2].distance(Point(a)));under=[zz for gg,zz in dk if gg.intersects(g)]
    ps=[p for p in piers if g.buffer(.1).contains(p[2])]
    print('  %.0f m, %.1f to %.1f m up, %.1f deg off square to the wall; ends %.1f m inside the wall; tower %.1f m away, %.1f m tall; over %d deck pieces (top %.1f m); %d piers'%(
        math.dist(a,b),z0,h,rad,t1.exterior.distance(Point(b))*(1 if t1.contains(Point(b)) else -1),tw[2].distance(Point(a)),tw[1],len(under),max(under+[0]),len(ps)))
    if rad>1:fail('a skybridge is not square to the wall')
    if not t1.contains(Point(b)) or t1.exterior.distance(Point(b))>1.5:fail('a skybridge does not end in the terminal wall')
    if tw[2].distance(Point(a))>.5 or tw[1]<h:fail('a skybridge does not start at a stair tower as tall as it')
    if under and z0-max(under)<5:fail('a skybridge is less than 5 m above a deck')
    for pz0,ph,pg in ps:
        if abs(ph-z0)>.05:fail('a pier does not reach its skybridge')
        if any(gg.intersects(pg) for gg,zz in dk):fail('a pier stands in a deck')
print('ok' if not bad else '%d problem(s)'%bad);sys.exit(1 if bad else 0)
