import json,math
d=json.load(open('/tmp/v9/map3c.json'))
def dec(arr):
    pts=[];x=y=0
    for i in range(0,len(arr),2):x+=arr[i];y+=arr[i+1];pts.append((x/10,y/10))
    return pts
cx,cy,ang=d['bridges']['ib'];a=math.radians(ang);u=(math.cos(a),math.sin(a));keep=[]
for f in d['cover']['lu']:
    rings=f if isinstance(f[0],list) else [f];pts=dec(rings[0])
    n=sum(abs((p[0]-cx)*u[0]+(p[1]-cy)*u[1])<2700 and abs(-(p[0]-cx)*u[1]+(p[1]-cy)*u[0])<250 for p in pts)
    if n>len(pts)*.6: continue
    keep.append(f)
d['cover']['lu']=keep;json.dump(d,open('/tmp/v9/map3c.json','w'),separators=(',',':'))
