import json,sys
from shapely.geometry import Polygon
M=json.load(open(sys.argv[1]))
def dec(r):
    x=y=0;o=[]
    for i in range(0,len(r),2):x+=r[i];y+=r[i+1];o.append((x/10,y/10))
    return o
X0,Y0,X1,Y1=map(float,sys.argv[2].split(','))   # north-positive view coords
L=[]
for i,b in enumerate(M['bld']):
    rs=[dec(r) for r in b[2]]
    if len(rs[0])<3:continue
    P=Polygon(rs[0],rs[1:]).buffer(0)
    c=P.centroid
    if X0<=c.x<=X1 and Y0<=c.y<=Y1:L.append((i,b,P))
for i,b,P in L:print(i,b[0],b[1],b[4] if len(b)>4 else 0,b[3] if len(b)>3 else '',round(P.area),[round(v) for v in P.bounds])
print('--- plan overlaps')
for x in range(len(L)):
    for y in range(x+1,len(L)):
        i,a,P=L[x];j,b,Q=L[y]
        o=P.intersection(Q).area
        if o>1:print(i,a[0],a[1],a[4] if len(a)>4 else 0,'x',j,b[0],b[1],b[4] if len(b)>4 else 0,round(o))
