import json,sys
from shapely.geometry import Polygon
from shapely.strtree import STRtree
M=json.load(open(sys.argv[1]))
def dec(r):
    x=y=0;o=[]
    for i in range(0,len(r),2):x+=r[i];y+=r[i+1];o.append((x/10,y/10))
    return o
P=[];I=[]
for i,b in enumerate(M['bld']):
    rs=[dec(r) for r in b[2]]
    if len(rs[0])<3:continue
    try:g=Polygon(rs[0],[r for r in rs[1:] if len(r)>=3]).buffer(0)
    except Exception:continue
    P.append(g);I.append(i)
T=STRtree(P);n=0
for k,g in enumerate(P):
    for j in T.query(g):
        if j<=k:continue
        a=M['bld'][I[k]];b=M['bld'][I[j]];za=a[4] if len(a)>4 else 0;zb=b[4] if len(b)>4 else 0
        if za>=b[1]-.6 or zb>=a[1]-.6:continue
        o=g.intersection(P[j]).area
        if o>2:n+=1;print(I[k],a[0],a[1],za,a[3] if len(a)>3 else '','x',I[j],b[0],b[1],zb,b[3] if len(b)>3 else '',round(o),[round(v) for v in g.centroid.coords[0]])
print('total',n)
