import json,math,collections
d=json.load(open('/home/user/mini-icn/map.json'))
print(d.keys())
B=d['bld'];print(len(B))
def ring(r):
    x=y=0;out=[]
    for i in range(0,len(r),2):
        x+=r[i];y+=r[i+1];out.append((x/10,y/10))
    return out
def area(p):
    a=0
    for i in range(len(p)):
        x1,y1=p[i];x2,y2=p[(i+1)%len(p)];a+=x1*y2-x2*y1
    return abs(a)/2
rows=[]
for b in B:
    p=ring(b[2][0]);cx=sum(q[0] for q in p)/len(p);cy=sum(q[1] for q in p)/len(p)
    if math.hypot(cx-420,cy+520)<6500:rows.append((area(p),b[0],b[1],round(cx),round(cy),b[3] if len(b)>3 else ''))
rows.sort(reverse=True)
print(collections.Counter(r[1] for r in rows))
for r in rows[:70]:print(r)
