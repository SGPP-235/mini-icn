#!/usr/bin/env python3
"""v46: stands on the cargo, maintenance and remote aprons, and sheds (cargo terminals, warehouses) as their own building kind.
The map has no parking positions for these aprons, but every stand has a lead-in line (a taxilane that ends on the apron).
Each dead end of a taxi line that lies on an apron, away from the passenger gates, becomes a stand:
D['stands'] = [[x, y, heading, kind], ...] with (x, y) the stop point at the end of the lead-in (north-positive metres),
heading the way the aircraft faces, kind c (cargo) / m (maintenance) / r (remote).
Buildings: large plain buildings in the cargo/logistics zone east of the runways, around the maintenance hangars, or named as
cargo, logistics, customs, mail or catering become kind 'wh' (drawn as light sheds with roof bays and dock doors).
usage: v46-airside.py map_in.json map_out.json"""
import json,math,sys,collections
from shapely.geometry import Polygon,Point
from shapely.ops import unary_union
src,dst=sys.argv[1],sys.argv[2]
d=json.load(open(src));A=d['air']
def dec(r):
    x=y=0;out=[]
    for i in range(0,len(r),2):
        x+=r[i];y+=r[i+1];out.append((x/10,y/10))
    return out
polys=[]
for ap in A['apron']:
    rs=[dec(r) for r in ap]
    try:polys.append(Polygon(rs[0],rs[1:]).buffer(0))
    except Exception:pass
apron=unary_union(polys).buffer(3)
key=lambda q:(round(q[0]*10),round(q[1]*10))
deg=collections.Counter();lines=[]
for tw,ref,l in A['taxi']:
    p=dec(l);lines.append(p)
    for i,q in enumerate(p):deg[key(q)]+=1 if i in(0,len(p)-1) else 2
G=d['gates'];out=[]
for p in lines:
    for seq in(p,p[::-1]):
        a=seq[0]
        if deg[key(a)]!=1:continue
        if min(math.hypot(a[0]-g['x'],a[1]-g['y']) for g in G)<90:continue
        if not apron.contains(Point(a)):continue
        # the straight run into the stop point: at least 45 m without a bend over 8 degrees
        run=0;h0=None;j=1
        while j<len(seq):
            h=math.atan2(seq[j-1][0]-seq[j][0],seq[j-1][1]-seq[j][1])
            if h0 is None:h0=h
            if abs((h-h0+math.pi)%(2*math.pi)-math.pi)>math.radians(8):break
            run+=math.hypot(seq[j][0]-seq[j-1][0],seq[j][1]-seq[j-1][1]);j+=1
        if run<45:continue
        hdg=math.degrees(math.atan2(a[0]-seq[j-1][0],a[1]-seq[j-1][1]))%360
        x,y=a
        kind='c' if x>1400 and y>-300 else 'm' if x<-450 and y>1500 and x>-1250 else 'r'
        out.append([round(x,1),round(y,1),round(hdg,1),kind,round(run)])
# one stand per 45 m
out.sort(key=lambda s:-s[4]);keep=[]
for s in out:
    if all(math.hypot(s[0]-k[0],s[1]-k[1])>=45 for k in keep):keep.append(s)
keep.sort(key=lambda s:(s[3],round((s[0]*0.83+s[1]*0.56)/400),s[0]*0.56-s[1]*0.83))
d['stands']=[s[:4] for s in keep]
print('stands',len(keep),collections.Counter(s[3] for s in keep))
import re
def ring(r):
    x=y=0;o=[]
    for i in range(0,len(r),2):
        x+=r[i];y+=r[i+1];o.append((x/10,y/10))
    return o
NO=re.compile('호텔|하얏트|오피스|BMW|스튜디오|역$|마트|시티|메가|병원|학교|교회|아파트|타워|주차|광장|리조트')
YES=re.compile('카고|화물|물류|정비|기내식|케이터링|세관|우편|특송|창고|터미널 [A-C]동|DHL|AACT|FedEx|UPS',re.I)
nw=0
for b in d['bld']:
    if b[0] not in('b','i','a') or (len(b)>4 and b[4]):continue
    p=ring(b[2][0])
    if len(p)<4:continue
    try:ar=Polygon(p).area
    except Exception:continue
    cx=sum(q[0] for q in p)/len(p);cy=sum(q[1] for q in p)/len(p);nm=b[3] if len(b)>3 and b[3] else ''
    if NO.search(nm) or '여객터미널' in nm:continue
    zone=(1450<cx<4450 and -1900<cy<3300) or (-1400<cx<-300 and 1100<cy<2700)
    if (zone and ar>=1200) or (YES.search(nm) and ar>=600 and math.hypot(cx-420,cy+520)<7000):
        b[0]='wh';nw+=1
print('sheds',nw)
json.dump(d,open(dst,'w'),separators=(',',':'),ensure_ascii=False)
