# v16 road continuity: snap near-miss ends, open up short airport underpasses, taper width changes, shadows where roads pass under taxiways
import json,math,sys,collections
from shapely.geometry import LineString,Point,Polygon
from shapely.ops import unary_union
from shapely.strtree import STRtree
P_IN,P_OUT=sys.argv[1],sys.argv[2]
d=json.load(open(P_IN));R=d['road'];A=d['air'];DK=d['term']['decks']
def dec(a):
    pts=[];x=y=0
    for i in range(0,len(a),2):x+=a[i];y+=a[i+1];pts.append((x/10,y/10))
    return pts
def enc(cs):
    o=[];px=py=0;last=None
    for x,y in cs:
        x,y=round(x*10),round(y*10)
        if (x,y)==last:continue
        o+=[x-px,y-py];px,py=x,y;last=(x,y)
    return o
W={'m':14,'l':8.5,'p':12,'t':7.5,'s':5};CW={'m':17.5,'l':11.5,'p':15,'t':10,'s':7}
AC=(420,-520)
# ---- features ----
F=[]
for c in 'mlpts':
    for k in (c,'u'+c):
        for idx,l in enumerate(R.get(k,[])):P=dec(l);F.append(dict(c=c,k=k,i=idx,P=P,Z=[0]*len(P)))
for idx,dk in enumerate(DK):F.append(dict(c=dk['cls'],k='deck',i=idx,P=[(p[0],p[1]) for p in dk['pts']],Z=[p[2] for p in dk['pts']]))
# ---- 1. snap ends that stop 1.5-15 m short of another road at the same (ground) level ----
L=[LineString(f['P']) for f in F];tree=STRtree(L);snaps=0;moves=[]
for i,f in enumerate(F):
    for e in (0,-1):
        p=f['P'][e];pt=Point(p)
        if f['Z'][e]>=1:continue
        if any(L[x].distance(pt)<1.5 for x in tree.query(pt.buffer(1.5)) if x!=i):continue
        cand=sorted((L[x].distance(pt),x) for x in tree.query(pt.buffer(15)) if x!=i)
        for dm,x in cand:
            if dm>=15:break
            g=F[x];q=L[x].interpolate(L[x].project(pt));j=min(range(len(g['P'])),key=lambda j:math.dist(g['P'][j],(q.x,q.y)))
            if g['Z'][j]>=1:continue
            # do not snap backwards onto itself-like directions: the gap must lie roughly ahead of the end
            nb=f['P'][1] if e==0 else f['P'][-2];ux,uy=p[0]-nb[0],p[1]-nb[1];ul=math.hypot(ux,uy) or 1;vx,vy=q.x-p[0],q.y-p[1];vl=math.hypot(vx,vy) or 1
            if (ux*vx+uy*vy)/(ul*vl)<-.2:continue
            moves.append((i,e,(q.x,q.y)));break
for i,e,q in moves:
    f=F[i]
    if e==0:f['P'].insert(0,q);f['Z'].insert(0,0)
    else:f['P'].append(q);f['Z'].append(0)
    snaps+=1
print('snapped ends',snaps)
# ---- 2. airport underpasses: short ones or ones mostly under airfield pavement are drawn as ordinary roads ----
def dpoly(r):return Polygon(dec(r[0]),[dec(h) for h in r[1:]]).buffer(0)
TW=unary_union([LineString(dec(l)) for t,ref,l in A['taxi'] if t])
pave=unary_union([dpoly(r) for r in A['apron']]+[dpoly(r) for r in A.get('conc',[])]+[TW.buffer(22)]+[LineString(dec(r['l'])).buffer(38) for r in A['rwy']])
opened=collections.Counter()
for f in F:
    if not f['k'].startswith('u'):continue
    ln=LineString(f['P']);c=ln.centroid
    if math.dist((c.x,c.y),AC)>6000:continue
    cov=ln.intersection(pave).length/max(ln.length,1)
    if ln.length<400 or cov>=.4:f['k']='o'+f['c'];opened[f['c']]+=1
print('opened underpasses',dict(opened))
# ---- 3. tapers where a road continues at a narrower width ----
F2=[f for f in F]
L=[LineString(f['P']) for f in F2];tree=STRtree(L)
ends=[]
for i,f in enumerate(F2):
    for e in (0,-1):
        p=f['P'][e];nb=f['P'][1] if e==0 else f['P'][-2];ux,uy=nb[0]-p[0],nb[1]-p[1];ul=math.hypot(ux,uy) or 1
        ends.append(dict(i=i,e=e,p=p,z=f['Z'][e],u=(ux/ul,uy/ul)))
grid=collections.defaultdict(list)
for j,en in enumerate(ends):grid[(round(en['p'][0]/3),round(en['p'][1]/3))].append(j)
def near(p,r=1.6):
    gx,gy=round(p[0]/3),round(p[1]/3);return [j for dx in(-1,0,1) for dy in(-1,0,1) for j in grid.get((gx+dx,gy+dy),[]) if math.dist(ends[j]['p'],p)<=r]
def along(P,Lt):
    out=[P[0]];acc=0
    for a,b in zip(P,P[1:]):
        sl=math.dist(a,b)
        if acc+sl>=Lt:t=(Lt-acc)/sl;out.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t));return out
        acc+=sl;out.append(b)
    return out
def resample(P,step=2.0):
    o=[P[0]]
    for a,b in zip(P,P[1:]):
        n=max(1,int(math.dist(a,b)/step))
        for k in range(1,n+1):o.append((a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))
    return o
def taper(P,h0,h1):
    P=resample(P);n=len(P);tot=sum(math.dist(a,b) for a,b in zip(P,P[1:])) or 1;acc=0;Lft=[];Rgt=[]
    for k in range(n):
        if k:acc+=math.dist(P[k-1],P[k])
        a=P[max(0,k-1)];b=P[min(n-1,k+1)];dx,dy=b[0]-a[0],b[1]-a[1];dl=math.hypot(dx,dy) or 1;nx,ny=-dy/dl,dx/dl
        u=acc/tot;sm=u*u*(3-2*u);h=h0+(h1-h0)*sm
        Lft.append((P[k][0]+nx*h,P[k][1]+ny*h));Rgt.append((P[k][0]-nx*h,P[k][1]-ny*h))
    poly=Polygon(Lft+Rgt[::-1]).buffer(0)
    # a round end at the wide side, so the wide road's own round cap is covered
    return unary_union([poly,Point(P[0]).buffer(h0,16).intersection(Point(P[0]).buffer(h0+1))])
TF=[];TC=[];done=set();nt=collections.Counter()
for j,en in enumerate(ends):
    if j in done:continue
    grp=near(en['p'])
    pt=Point(en['p'])
    gi={ends[x]['i'] for x in grp}
    if any(L[x].distance(pt)<1.6 for x in tree.query(pt.buffer(1.6)) if x not in gi):continue
    for a in grp:
        for b in grp:
            if a==b or b in done:continue
            A_,B_=ends[a],ends[b];fa,fb=F2[A_['i']],F2[B_['i']]
            if A_['i']==B_['i'] or W[fa['c']]<=W[fb['c']]:continue
            if A_['u'][0]*B_['u'][0]+A_['u'][1]*B_['u'][1]>-.6:continue
            if max(A_['z'],B_['z'])>=1:continue
            P=fb['P'] if B_['e']==0 else fb['P'][::-1]
            ln=LineString(P).length;Lt=min(max(4*(W[fa['c']]-W[fb['c']]),22),60,ln*.85)
            seg=along(P,Lt)
            if len(seg)<2:continue
            TF.append(taper(seg,W[fa['c']]/2,W[fb['c']]/2));TC.append(taper(seg,CW[fa['c']]/2,CW[fb['c']]/2));done.add(b);nt[(fa['c'],fb['c'])]+=1
print('tapers',dict(nt))
# a wide road that ends against the side of a narrower road running on in the same direction: trim the wide road and taper it down
nt2=0
for j,en in enumerate(ends):
    f=F2[en['i']]
    if f['k']=='deck' or en['z']>=1:continue
    p=en['p'];pt=Point(p);grp=near(p);gi={ends[x]['i'] for x in grp}
    thru=[x for x in tree.query(pt.buffer(1.6)) if x not in gi and L[x].distance(pt)<1.6]
    if not thru:continue
    others=[W[F2[x]['c']] for x in thru]+[W[F2[ends[x]['i']]['c']] for x in grp if ends[x]['i']!=en['i']]
    if max(others)>=W[f['c']]:continue
    best=None
    for x in thru:
        g=L[x];t=g.project(pt);a1=g.interpolate(max(0,t-3));b1=g.interpolate(min(g.length,t+3));dx,dy=b1.x-a1.x,b1.y-a1.y;dl=math.hypot(dx,dy) or 1
        dot=abs((dx*en['u'][0]+dy*en['u'][1])/dl)
        if dot>.8 and (best is None or W[F2[x]['c']]>W[F2[best]['c']]):best=x
    if best is None:continue
    wn=W[F2[best]['c']];cn=CW[F2[best]['c']]
    P=f['P'] if en['e']==0 else f['P'][::-1];ln=LineString(P).length
    Lt=min(max(4*(W[f['c']]-wn),22),60,ln*.45)
    seg=along(P,Lt)
    if len(seg)<2:continue
    # trim the wide road so its own round end does not show
    rest=LineString(P);from shapely.ops import substring
    keep=list(substring(rest,Lt-1,rest.length).coords)
    keep=[(x,y) for x,y in keep]
    f['P']=keep if en['e']==0 else keep[::-1];f['Z']=[0]*len(f['P'])
    TF.append(taper(seg,wn/2,W[f['c']]/2));TC.append(taper(seg,cn/2,CW[f['c']]/2));nt2+=1
print('wide ends tapered into a through road',nt2)

def encpoly(g):
    out=[]
    for p in getattr(g,'geoms',[g]):
        if p.geom_type=='Polygon' and p.area>1:out.append([enc(list(p.exterior.coords))]+[enc(list(h.coords)) for h in p.interiors])
    return out
d['road_tp']={'c':[r for g in TC for r in encpoly(g.simplify(.3))],'f':[r for g in TF for r in encpoly(g.simplify(.3))]}
# ---- 4. shadow strips where roads pass under a taxiway bridge ----
edge=TW.buffer(27).difference(TW.buffer(22))
sh=[]
for f in F2:
    if f['k'] in('o'+f['c'],):
        g=LineString(f['P']).buffer(W[f['c']]/2+1,cap_style=2).intersection(edge)
        if not g.is_empty:sh.append(g)
A['tsh']=encpoly(unary_union(sh).simplify(.4)) if sh else []
print('taxiway shadow pieces',len(A['tsh']))
# ---- write back ----
NR={k:[] for k in R if not k.startswith('u') or k in('ur',)}
for k in R:
    if k in 'mlpts' or k.startswith('u'):NR[k]=[]
NR['r']=R.get('r',[])
for f in F:
    if f['k']=='deck':
        dk=DK[f['i']];dk['pts']=[[round(x,1),round(y,1),round(z,2)] for (x,y),z in zip(f['P'],f['Z'])]
    else:NR.setdefault(f['k'],[]).append(enc(f['P']))
for k in list(R):
    if k not in NR:NR[k]=R[k]
d['road']=NR
print({k:len(v) for k,v in NR.items()})
json.dump(d,open(P_OUT,'w'),separators=(',',':'))
