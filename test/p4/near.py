import json,sys
from shapely.geometry import Polygon,Point
M=json.load(open('/tmp/v44/map_b.json'))
def dec(r):
    x=y=0;out=[]
    for i in range(0,len(r),2):x+=r[i];y+=r[i+1];out.append((x/10,y/10))
    return out
cx,cy,R=map(float,sys.argv[1:4])
L=[]
for i,b in enumerate(M['bld']):
    try:P=Polygon(dec(b[2][0]),[dec(h) for h in b[2][1:]])
    except Exception as e:continue
    if P.centroid.distance(Point(cx,cy))<R:L.append((i,b,P))
for i,b,P in L:
    ov=[(j,round(P.intersection(Q).area)) for j,c,Q in L if j!=i and P.intersects(Q) and P.intersection(Q).area>5]
    print(i,b[0],b[1],b[3] if len(b)>3 else '',round(P.area),len(b[2]),[round(v) for v in P.centroid.coords[0]],len(P.exterior.coords),'ov',ov)
