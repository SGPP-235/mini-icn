import json,math,collections
d=json.load(open('/home/user/mini-icn/map.json'));A=d['air']
def dec(r):
    x=y=0;out=[]
    for i in range(0,len(r),2):
        x+=r[i];y+=r[i+1];out.append((x/10,y/10))
    return out
deg=collections.Counter();lines=[]
for tw,ref,l in A['taxi']:
    p=dec(l);lines.append((tw,ref,p))
    for i,q in enumerate(p):
        k=(round(q[0]*10),round(q[1]*10));deg[k]+=1 if i in(0,len(p)-1) else 2
G=d['gates'];ends=[]
for tw,ref,p in lines:
    for e,(a,b) in enumerate([(p[0],p[1]),(p[-1],p[-2])]):
        k=(round(a[0]*10),round(a[1]*10))
        if deg[k]!=1:continue
        if min(math.hypot(a[0]-g['x'],a[1]-g['y']) for g in G)<90:continue
        L=sum(math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]) for i in range(len(p)-1))
        hdg=math.degrees(math.atan2(a[0]-b[0],a[1]-b[1]))%360
        ends.append((round(a[0]),round(a[1]),round(hdg),tw,ref,round(L)))
print(len(ends))
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
fig,ax=plt.subplots(figsize=(14,14),dpi=90)
for ap in A['apron']:
    for r in ap:
        p=dec(r);ax.fill([q[0] for q in p],[q[1] for q in p],color='#ddd',zorder=0)
for tw,ref,p in lines:ax.plot([q[0] for q in p],[q[1] for q in p],color='#c90' if tw else '#39c',lw=.6)
for g in G:ax.plot(g['x'],g['y'],'g.',ms=3)
for e in ends:
    ax.plot(e[0],e[1],'r.',ms=5);ax.arrow(e[0],e[1],-30*math.sin(math.radians(e[2])),-30*math.cos(math.radians(e[2])),color='r',lw=.5)
ax.set_aspect('equal');ax.grid(alpha=.3);plt.savefig('/tmp/p4/ends.png');json.dump(ends,open('/tmp/p4/ends.json','w'))
