# v61: Terminal 1 Transport Centre remodelled after the real building (Terry Farrell's "bird"): a low stainless-steel shell
# that rises in smooth steps from the outline to a glazed crest, two long half-round wings, the oval pod that hovers over
# the Great Hall, the two dark glass vaults beside the wings and the three glazed link halls toward the terminal.
# The outline and the two vault outlines are the mapped ones (OSM); the pod and the link halls are not mapped and are placed
# by eye from aerial views. The made-up 30 m block in the middle (D.term.tcb) and its layers are removed.
# Parts go to D.term.tcp as [kind, z0, h, rings, shade, order]; s1.js draws them in list order (order<0: before the shell).
# Runs last, after v60-overlap.py.   usage: python3 v61-tc.py map_in.json map_out.json
import json,sys,math
from shapely.geometry import Polygon,LineString,Point
from shapely.affinity import scale,rotate,translate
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
def polys(g):
    g=make_valid(g)
    if g.is_empty:return []
    if g.geom_type=='Polygon':return [g]
    return [q for p in getattr(g,'geoms',[]) for q in polys(p)]
def rings(p):
    return [enc(list(p.exterior.coords)[:-1])]+[enc(list(i.coords)[:-1]) for i in p.interiors if len(i.coords)>3]
B=M['bld'];T=M['term'];CX,CY=1230,-1722
if T.get('tcp'):sys.exit('this map already has the v61 Transport Centre (term.tcp): run the tool on the output of v60-overlap.py')
ti=next(i for i,b in enumerate(B) if b[0]=='tc')
F=make_valid(Polygon(dec(B[ti][2][0]))).buffer(0)
# the two glass vaults beside the wings are mapped as plain 11 m buildings
vi=[i for i,b in enumerate(B) if b[0]=='b' and b[1]==11 and Polygon(dec(b[2][0])).centroid.distance(Point(CX,CY))<160]
V=[make_valid(Polygon(dec(B[i][2][0]))).buffer(0) for i in vi]
P=[]
def add(kind,z0,h,g,f=1,o=1,amin=40):
    for p in polys(g):
        p=p.simplify(.35)
        if p.area>=amin:P.append([kind,round(z0,2),round(h,2),rings(p),f,o])
def hall(pts,w,h,kind='tcg'):
    cut=F.buffer(-1.5)
    for k,(d,z0,z1,f) in enumerate([(0,0,h*.62,.94),(1.3,h*.62,h*.84,1.0),(3,h*.84,h,1.1)]):
        add(kind,z0,z1,LineString(pts).buffer(w/2-d,cap_style=2,join_style=1).difference(cut),f,-1)
# glazed link halls toward the terminal (behind the shell as the camera sees it)
hall([(1160,-1626),(1132,-1588)],22,9)
hall([(1214,-1602),(1230,-1549)],14,8)
hall([(1132,-1653),(1090,-1658),(1068,-1646)],12,8)
# half-round section of radius R: inset d at height z
def arc(R,zs):return [(R-math.sqrt(max(0,R*R-z*z)),z) for z in zs]
def steps(prof,z0):
    out=[];zp=z0
    for d,z in prof:
        out.append((d,zp,z));zp=z
    return out
# the shell: the mapped outline as a 3.2 m base, then thin steps inward so the stack reads as one smooth skin.
# The wings are half-round tubes 21 m wide (top at 10 m); the body goes on rising to the crest over the Great Hall.
B[ti][1]=3.2
WING=arc(10.4,[4.4,5.5,6.6,7.6,8.5,9.3,9.9])
BODY=[(11,10.9),(14.5,11.9),(18.5,12.9),(23,13.9)]
n=len(WING)+len(BODY)
for k,(d,z0,h) in enumerate(steps(WING+BODY,3.2)):add('tc',z0,h,F.buffer(-d,join_style=1),round(.86+.24*k/(n-1),3))
# the glazed crest over the Great Hall
CREST=[(27.5,15),(31.5,16),(36,17),(41,18),(46,18.9),(51,19.6)]
for k,(d,z0,h) in enumerate(steps(CREST,13.9)):add('tcs',z0,h,F.buffer(-d,join_style=1),round(.96+.16*k/(len(CREST)-1),3))
# the pod hovering over the crest: an ellipsoid 50 m by 23 m, its long axis pointing at the tail
def ell(k):return rotate(scale(Point(0,0).buffer(1,32),25*k,11.5*k),math.degrees(math.atan2(-47,20)),origin=(0,0))
POD=[(.42,21.4,22.2,.74),(.66,22.2,23.1,.82),(.84,23.1,24.1,.9),(.95,24.1,25.2,.96),(1,25.2,26.6,1),(.95,26.6,27.7,1.04),(.84,27.7,28.7,1.08),(.66,28.7,29.6,1.12),(.42,29.6,30.3,1.16)]
add('tcx',19.6,19.7,translate(ell(1),1243,-1716))   # its shadow on the crest
for k,z0,h,f in POD:add('tcp',z0,h,translate(ell(k),1243,-1716),f)
# the dark glass vaults: half-round in section, 22 m wide
for v in V:
    add('tcd',0,3,v,.86)
    VA=arc(11,[4.3,5.6,6.8,7.9,8.9,9.7,10.3])
    for k,(d,z0,h) in enumerate(steps(VA,3)):add('tcd',z0,h,v.buffer(-d,join_style=1),round(.92+.5*k/(len(VA)-1),3))
for i in sorted(vi,reverse=True):del B[i]
T['tcb']=[];T['layers']=[l for l in T.get('layers',[]) if l[0] not in('tc','tcb')];T['tcp']=P
json.dump(M,open(sys.argv[2],'w'),separators=(',',':'),ensure_ascii=False)
print('transport centre:',len(P),'parts,',len(vi),'vaults, outline',round(F.area),'m2')
