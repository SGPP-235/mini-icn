# v63 check of the bridge data in map.json:  python3 test/v63/br.py map.json
#  - every bridge roadway chunk lies on its deck (sideways within the carriageway, height = the centre line's profile)
#  - chunk ends meet the next chunk or a ground road at the same height (no step for vehicles)
#  - the profile has no step (Yeongjong Bridge ramps reach 10 %: the mapped bridge is shorter than the real one)
import json,math,sys
from shapely.geometry import LineString,Point
D=json.load(open(sys.argv[1]));bad=0
def dec(a):
    o=[];x=y=0
    for i in range(0,len(a),2):x+=a[i];y+=a[i+1];o.append((x/10,y/10))
    return o
ends=[]                                               # ground motorway ends and ordinary deck chunk ends: (x,y,z)
for r in D['road']['m']:
    p=dec(r);ends+=[(p[0][0],p[0][1],0),(p[-1][0],p[-1][1],0)]
for d in D['term']['decks']:
    if not d.get('br'):ends+=[tuple(d['pts'][0]),tuple(d['pts'][-1])]
for k,v in D['bridges'].items():
    ax=v['ax'];n=len(ax)//4;P=[(ax[i*4]/10,ax[i*4+1]/10) for i in range(n)];Z=[ax[i*4+2]/10 for i in range(n)];H=[ax[i*4+3]/10 for i in range(n)]
    C=LineString(P);S=[0]
    for i in range(1,n):S.append(S[-1]+math.dist(P[i],P[i-1]))
    def at(s):
        i=max(1,min(n-1,next((j for j in range(1,n) if S[j]>=s),n-1)));f=(s-S[i-1])/((S[i]-S[i-1]) or 1);f=max(0,min(1,f))
        return Z[i-1]+(Z[i]-Z[i-1])*f,H[i-1]+(H[i]-H[i-1])*f
    grade=max(abs(Z[i]-Z[i-1])/(S[i]-S[i-1]) for i in range(1,n) if S[i]-S[i-1]>=15)   # short pieces only show the decimetre rounding
    ch=[d for d in D['term']['decks'] if d.get('br')==k];off=dz=0;E=[]
    for d in ch:
        for x,y,z in d['pts']:
            s=C.project(Point(x,y));zz,h=at(s);t=C.distance(Point(x,y))
            if zz>3:off=max(off,abs(t-h) if not d.get('low') else 0)
            dz=max(dz,abs(z-zz))
        E+=[tuple(d['pts'][0]),tuple(d['pts'][-1])]
    # each chunk end: nearest other end (another bridge chunk, a ground road or an ordinary deck chunk) within 16 m
    step=0;loose=0
    for i,e in enumerate(E):
        c=[q for j,q in enumerate(E) if j!=i and math.dist(e[:2],q[:2])<16]+[q for q in ends if math.dist(e[:2],q[:2])<16]
        if not c:loose+=1;continue
        step=max(step,min(abs(e[2]-q[2]) for q in c))
    ok=off<=2.7 and dz<=.6 and step<=1 and grade<=.11 and not loose   # 2.7 m: a lane 2.6 m beside the line still inside the 5.4 m half carriageway
    bad+=not ok
    print('%s: %d m, main span at %d, top %.1f m, max gradient %.1f%%, chunks %d (%d lower deck): off the carriageway %.1f m, height off the profile %.2f m, step at joints %.2f m, ends with no neighbour %d  %s'
          %(k,S[-1],v['s0'],max(Z),grade*100,len(ch),sum(1 for d in ch if d.get('low')),off,dz,step,loose,'ok' if ok else 'CHECK'))
sys.exit(1 if bad else 0)
