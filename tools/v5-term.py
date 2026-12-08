import json, math
from PIL import Image, ImageDraw
from shapely.geometry import Polygon, Point, box, LineString, MultiPolygon
from shapely import affinity
D=json.load(open('map2.json'))
def dec(a):
    x=y=0;o=[]
    for i in range(0,len(a),2):
        x+=a[i];y+=a[i+1];o.append((x/10,y/10))
    return o
def enc(cs):
    o=[];px=py=0
    for x,y in cs:
        X=round(x*10);Y=round(y*10);o+=[X-px,Y-py];px,py=X,Y
    return o
B={b[0]:Polygon(dec(b[2][0]),[dec(r) for r in b[2][1:]]) for b in D['bld'] if b[0] in('t1','t2','cc','tc')}
tc=Point(D['tc'])
t1v=B['t1'].intersection(tc.buffer(335,128)).buffer(-4).buffer(4)
hall=affinity.rotate(box(-300,-150,300,150),21,origin=(0,0));hall=affinity.translate(hall,-383,537)
t2v=B['t2'].intersection(hall).buffer(-25).buffer(10)
tcb=B['tc'].intersection(tc.buffer(115,64))
def polys(g): return [p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>500]
def rings(p): return [enc(list(p.exterior.coords))]+[enc(list(h.coords)) for h in p.interiors]
def lines(g):
    out=[]
    for p in polys(g):
        out.append(enc(list(p.exterior.coords)))
        for h in p.interiors: out.append(enc(list(h.coords)))
    return out
T={'t1v':[rings(p) for p in polys(t1v)],'t2v':[rings(p) for p in polys(t2v)],'tcb':[rings(p) for p in polys(tcb)],
   'trim':{'t1':lines(B['t1'].difference(tc.buffer(338,128)).buffer(-14)),'cc':lines(B['cc'].buffer(-12)),'t2':lines(B['t2'].difference(t2v.buffer(6)).buffer(-16)),'t2v':lines(t2v.buffer(-14))}}
D['term']=T
json.dump(D,open('map2.json','w'),separators=(',',':'))
for nm,c,R,parts in [('T1',D['tc'],800,[B['t1'],t1v,tcb]),('T2',(-407,586),800,[B['t2'],t2v])]:
    im=Image.new('RGB',(800,800),'white');d=ImageDraw.Draw(im);sc=400/R
    f=lambda p:((p[0]-c[0])*sc+400,(c[1]-p[1])*sc+400)
    for i,g in enumerate(parts):
        for p in polys(g): d.polygon([f(q) for q in p.exterior.coords],fill=['#88cccc','#dddddd','#ee8888'][i],outline='black')
    k='t1' if nm=='T1' else 't2'
    for l in T['trim'][k]+(T['trim']['t2v'] if k=='t2' else []):
        d.line([f(q) for q in dec(l)],fill='blue',width=1)
    im.save(f'/tmp/ov/split_{nm}.png')
print({k:len(v) for k,v in T.items()})
