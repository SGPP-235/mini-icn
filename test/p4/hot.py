import json,sys
from shapely.geometry import Polygon
M=json.load(open('/home/user/mini-icn/map.json'))
def dec(r):
    x,y=r[0],r[1];out=[(x/10,y/10)]
    for i in range(2,len(r),2):x+=r[i];y+=r[i+1];out.append((x/10,y/10))
    return out
B=M['bld']
for key in sys.argv[1:]:
    c=[x for x in B if len(x)>3 and key in x[3]]
    for x in c:
        P=Polygon(dec(x[2][0]));print(key,x[0],x[1],x[3],round(P.area),[round(v) for v in P.centroid.coords[0]])
