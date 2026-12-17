# v62 terminal checks on a map.json: mirror symmetry of Terminal 1, roof trim inside the buildings, width of the teal roof
# behind the Terminal 1 vault.   usage: python3 term.py map.json
import json,sys,math
from shapely.geometry import Polygon,LineString,Point
from shapely.affinity import affine_transform
M=json.load(open(sys.argv[1]));T=M['term']
def dec(r):
    x=y=0;o=[]
    for i in range(0,len(r),2):x+=r[i];y+=r[i+1];o.append((x/10,y/10))
    return o
B={b[0]:Polygon(dec(b[2][0])).buffer(0) for b in M['bld'] if b[0] in('t1','t2','cc')}
ox,oy,r1,rv,r2,a0,st,n=T['t1g'];a=math.radians(a0+st*n/2);c=(ox,oy);ca,sa=math.cos(2*a),math.sin(2*a)
Q=affine_transform(B['t1'],[ca,sa,sa,-ca,c[0]-ca*c[0]-sa*c[1],c[1]-sa*c[0]+ca*c[1]])
print('T1 mirror overlap %.4f (1 = both halves identical)'%(B['t1'].intersection(Q).area/B['t1'].union(Q).area))
for k in('t1','cc','t2'):
    bad=sum(1 for l in T['trim'][k] if not B[k].buffer(.5).contains(LineString(dec(l))))
    print(k,'trim lines',len(T['trim'][k]),'outside the building',bad)
V=Polygon(dec(T['t1v'][0][0]));w=[]
for i in range(1,n*4):
    t=math.radians(a0+st*i/4);ray=LineString([(ox+math.cos(t)*(rv+1),oy+math.sin(t)*(rv+1)),(ox+math.cos(t)*(r2+40),oy+math.sin(t)*(r2+40))]).intersection(B['t1'])
    s=[g for g in getattr(ray,'geoms',[ray]) if g.geom_type=='LineString']
    if s:w.append(min(s[0].length,r2-rv+3))
print('teal roof behind the vault: %.1f to %.1f m wide; vault %.1f m deep'%(min(w),max(w),rv-r1))
g=[q for q in M['gates'] if q['area']=='제1여객터미널'];print('T1 gate bridge roots off the wall by more than 1 m:',sum(1 for q in g if B['t1'].exterior.distance(Point(q['gx'],q['gy']))>1))
