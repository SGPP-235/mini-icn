const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
// quality tiers: render resolution, cached margin, cars, trees, 3D sprite budget per frame, rain/snow amount, grain, frame cap
const QL={high:{dpr:9,mg:1.5,veh:1,tree:5000,ts:.42,p3:24,wx:1,grain:1,fps:60},mid:{dpr:1,mg:1.35,veh:.55,tree:2200,ts:.6,p3:12,wx:.6,grain:1,fps:60},low:{dpr:.75,mg:1.2,veh:.25,tree:900,ts:.95,p3:6,wx:.3,grain:0,fps:30}};
const PHONE=matchMedia('(max-width:700px)'),WEAK=matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4;
let QM='auto';try{QM=localStorage.getItem('miniicn.q')||'auto'}catch(e){}let QK=QM==='auto'?(WEAK?'mid':'high'):QM,Q=QL[QK]||QL.high;
// ---- geometry: metres, x east, y north; drawing uses path coords (x,-y) ----
const LAT0=37.4628,LON0=126.4388,KX=111320*Math.cos(LAT0*Math.PI/180),KY=110570;
const ll2xy=(la,lo)=>[(lo-LON0)*KX,(la-LAT0)*KY];
// camera: looks toward the west-north-west from the Terminal 1 side, tilted about 32 degrees from straight down; runways run diagonally on screen
const B0=289.66*Math.PI/180,CB=Math.cos(B0),SB=Math.sin(B0),KC=.85,HF=.53,HB=.85,LAZ=B0-Math.PI/4;
const UP=[HB*SB/KC,-HB*CB/KC],CAM=[-SB,CB],LIT=[Math.sin(LAZ),-Math.cos(LAZ)],SHD=[-LIT[0]*.75,-LIT[1]*.75];
const R0=20000;
// liveries: [name, body, fin, accent, accentType, engine, types]
const AL={KAL:['대한항공','#84c4ee','#84c4ee','#061766','kal','#d8dde2',['B77W','A333','B789','B78X','A388','B748','A21N','B38M','B739']],
 AAR:['아시아나항공','#dcd8d2','#ada497','','aar','#cfd2d4',['A359','A333','A388','B772','A321','A21N','B77W']],
 JJA:['제주항공','#ffffff','#ff6a00','#ffffff','dot','#ff6a00',['B738','B38M']],TWB:['티웨이항공','#ffffff','#d6004c','#ffffff','dot','#e7e9ea',['B738','A333']],
 JNA:['진에어','#ffffff','#9ccc3b','#2e2a5a','dot','#e7e9ea',['B738','B772']],ABL:['에어부산','#ffffff','#0072bc','#ffffff','dot','#0072bc',['A321','A21N']],
 ASV:['에어서울','#ffffff','#00b4ab','#ffffff','dot','#e7e9ea',['A321']],ESR:['이스타항공','#ffffff','#e60012','#ffffff','dot','#e7e9ea',['B738','B38M']],
 APZ:['에어프레미아','#ffffff','#1e2e5c','#8fb0e0','dot','#e7e9ea',['B789']],CPA:['캐세이퍼시픽','#f2f2f0','#006564','#ffffff','dot','#d9dcdc',['A359','B77W','A333']],
 JAL:['일본항공','#ffffff','#ffffff','#d0021b','sun','#e7e9ea',['B789','A359','B738']],ANA:['전일본공수','#ffffff','#13448f','#1aa3e0','dot','#13448f',['B789','B77W','A321']],
 CES:['중국동방항공','#ffffff','#ffffff','#c8102e','sun','#e7e9ea',['A333','A321','B77W']],CCA:['중국국제항공','#ffffff','#ffffff','#d71921','dot','#e7e9ea',['A332','B77W','B738','A321']],
 CSN:['중국남방항공','#ffffff','#2a8ed4','#d71921','dot','#e7e9ea',['A333','A321','B738']],SIA:['싱가포르항공','#ffffff','#0b2a5c','#f2b632','dot','#e7e9ea',['A359','B77W','A388','B78X']],
 UAL:['유나이티드항공','#ffffff','#0b2a6b','#5aa0e0','dot','#e7e9ea',['B789','B77W']],DAL:['델타항공','#ffffff','#0b2a5c','#c8102e','dot','#e7e9ea',['A359','A333']],
 UAE:['에미레이트항공','#ffffff','#ffffff','','uae','#e7e9ea',['A388','B77W']],QTR:['카타르항공','#e6e4e2','#5c0632','#ffffff','dot','#e7e9ea',['A359','B77W']],
 DLH:['루프트한자','#ffffff','#0a1f5c','#ffffff','dot','#0a1f5c',['B748','A359']],AFR:['에어프랑스','#ffffff','#ffffff','','afr','#e7e9ea',['B77W','A359']],
 FDX:['페덱스','#ffffff','#4d148c','#ff6600','dot','#e7e9ea',['B77W']],UPS:['UPS','#ffffff','#351c15','#ffb500','dot','#e7e9ea',['B748']],
 EVA:['에바항공','#ffffff','#00704a','#f28c28','dot','#e7e9ea',['B77W','A333','B789']],VJC:['비엣젯','#ffffff','#e31837','#ffd400','dot','#e7e9ea',['A321','A21N']],
 HVN:['베트남항공','#ffffff','#00467f','#c9a14a','dot','#e7e9ea',['A359','B789','A321']],PAL:['필리핀항공','#ffffff','#0038a8','#d71921','dot','#e7e9ea',['A333','A321']],
 THY:['터키항공','#ffffff','#c8102e','#ffffff','dot','#e7e9ea',['B77W','A333']],KLM:['KLM','#00a1de','#00a1de','#ffffff','dot','#d9dde2',['B789','B77W']],
 PAC:['폴라에어카고','#ffffff','#1d3a6b','#ffffff','dot','#e7e9ea',['B748','B744']],AIH:['에어인천','#ffffff','#0d5fa8','#ffffff','dot','#e7e9ea',['B738']],
 HKE:['홍콩익스프레스','#ffffff','#5b2a86','#ffffff','dot','#e7e9ea',['A21N','A20N','A320']],HYT:['YTO 카고 에어라인','#ffffff','#4a2c7d','#f0b323','dot','#e7e9ea',['B752','B763']]};
// destinations by airline (IATA) and airport positions for headings
const MERGED=Date.now()>=Date.UTC(2026,11,16,15); // 2026-12-17 00:00 KST 통합 대한항공 출범
const DST={KAL:'NRT HND KIX FUK CTS NGO PVG PEK HKG TPE BKK SGN HAN SIN MNL CGK LAX JFK SFO SEA YVR LHR CDG FRA SYD DXB ATL',AAR:'NRT KIX FUK HKG PVG PEK TPE BKK SGN HAN SIN LAX JFK SFO FRA LHR SYD CEB',JJA:'NRT KIX FUK OKA CTS BKK DAD CEB MNL GUM SPN TPE HKG',
 TWB:'NRT KIX FUK OKA CTS DAD BKK TPE GUM SPN SYD',JNA:'NRT KIX FUK OKA CTS DAD BKK CEB GUM HNL',ABL:'KIX FUK NRT CEB DAD',ASV:'NRT KIX FUK OKA DAD TAG',ESR:'NRT KIX FUK BKK DAD TPE',APZ:'LAX JFK SFO NRT BKK HNL',
 CPA:'HKG',JAL:'NRT HND',ANA:'NRT HND',CES:'PVG SHA',CCA:'PEK TFU',CSN:'CAN SZX',SIA:'SIN',UAL:'SFO',DAL:'ATL DTW',UAE:'DXB',QTR:'DOH',DLH:'FRA MUC',AFR:'CDG',FDX:'MEM ANC',UPS:'ANC SDF',EVA:'TPE',VJC:'SGN HAN DAD',HVN:'SGN HAN',PAL:'MNL',THY:'IST',KLM:'AMS',PAC:'ANC',AIH:'KIX NRT PVG',HKE:'HKG',HYT:'HGH NKG'};
const AP={ICN:[37.46,126.44],HGH:[30.23,120.43],NKG:[31.74,118.86],NRT:[35.77,140.39],HND:[35.55,139.78],KIX:[34.43,135.24],FUK:[33.59,130.45],CTS:[42.78,141.69],OKA:[26.2,127.65],NGO:[34.86,136.81],PVG:[31.14,121.81],SHA:[31.2,121.34],PEK:[40.08,116.58],CAN:[23.39,113.3],SZX:[22.64,113.81],TFU:[30.31,104.44],TAO:[36.36,120.09],DLC:[38.97,121.54],HKG:[22.31,113.91],TPE:[25.08,121.23],BKK:[13.69,100.75],SGN:[10.82,106.65],HAN:[21.22,105.81],DAD:[16.04,108.2],SIN:[1.36,103.99],MNL:[14.51,121.02],CEB:[10.31,123.98],CGK:[-6.13,106.66],GUM:[13.48,144.8],SPN:[15.12,145.73],HNL:[21.32,-157.92],LAX:[33.94,-118.41],SFO:[37.62,-122.38],SEA:[47.45,-122.31],JFK:[40.64,-73.78],ATL:[33.64,-84.43],DTW:[42.21,-83.35],YVR:[49.19,-123.18],ANC:[61.17,-149.99],MEM:[35.04,-89.98],SDF:[38.17,-85.74],LHR:[51.47,-.45],CDG:[49.01,2.55],FRA:[50.04,8.56],MUC:[48.35,11.79],AMS:[52.31,4.76],IST:[41.26,28.74],DXB:[25.25,55.36],DOH:[25.27,51.61],SYD:[-33.94,151.18],VVO:[43.4,132.15],TAG:[9.66,123.85],UBN:[47.65,106.82],MFM:[22.15,113.59]};
const OVER=[['PEK','NRT'],['PVG','NRT'],['PVG','HND'],['PEK','HND'],['TAO','NRT'],['DLC','KIX'],['SHA','HND'],['PEK','KIX'],['TPE','VVO'],['PVG','VVO'],['UBN','NRT'],['HKG','ANC'],['TPE','ANC'],['PVG','ANC']];
const brg=(a,b)=>{const [la1,lo1]=AP[a].map(v=>v*Math.PI/180),[la2,lo2]=AP[b].map(v=>v*Math.PI/180),y=Math.sin(lo2-lo1)*Math.cos(la2),x=Math.cos(la1)*Math.sin(la2)-Math.sin(la1)*Math.cos(la2)*Math.cos(lo2-lo1);return Math.atan2(y,x)};
const dstOf=k=>pick((DST[k]||'NRT').split(' '));
const PH={arr:['도착 접근','var(--arr)'],dep:['이륙 상승','var(--dep)'],taxi:['지상 이동','var(--gnd)'],park:['주기','var(--gnd)'],cru:['통과','var(--cru)']};
const AREAS=['제1여객터미널','탑승동','제2여객터미널','화물계류장','원격주기장','정비계류장'];
const KT=.5144;
// ---- state ----
let planes=new Map(),mode='init',speed=1,sel=null,tab='fl',lastFetch=0,simNext={arr:0,dep:0},M=null,gates=[],RW=[],TOWER=null;
// which map texts are shown (the 글자 menu); kept between visits when storage is allowed
const TXT={ac:1,bld:1,gate:1,floor:1,rwy:1,twy:1};try{Object.assign(TXT,JSON.parse(localStorage.getItem('miniicn.txt')||'{}'))}catch(e){}
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
const view={x:0,y:0,s:.1,tx:0,ty:0,ts:.1};
// ---- map data ----
const dec=a=>{const o=new Float32Array(a.length);let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o[i]=x/10;o[i+1]=-y/10}return o};
function feat(rings,closed){const p=new Path2D();let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const pts=[];for(const r of rings){const d=dec(r);pts.push(d);for(let i=0;i<d.length;i+=2){const x=d[i],y=d[i+1];i?p.lineTo(x,y):p.moveTo(x,y);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(closed)p.closePath()}return{p,pts,x0,y0,x1,y1,sz:Math.max(x1-x0,y1-y0)}}
const polys=a=>a.map(r=>feat(r,true)),lines=a=>a.map(l=>feat([l],false));
const depth=(px,py)=>-SB*px+CB*py;
// the clip of a wrapping building's second pass at zoom s: the band of each screen column, widened sideways and up and down by a margin
// (1.2 m plus about 1.6 screen pixels) so the wrapped building's outline, window strokes and edge smoothing are covered too
const clipPath=(o,s)=>{const k=Math.round(Math.log2(s)*2);let p=o.cps.get(k);if(p)return p;const m=Math.min(8,1.2+1.6/Math.pow(2,k/2)),S=o.smp,st=Math.max(.5,m/2);p=new Path2D();let run=null;
  const flush=()=>{if(run&&run.length>1){run.forEach(([u,t],i)=>{const x=CB*u-SB*t,y=SB*u+CB*t;i?p.lineTo(x,y):p.moveTo(x,y)});for(let i=run.length-1;i>=0;i--){const [u,,q]=run[i];p.lineTo(CB*u-SB*q,SB*u+CB*q)}p.closePath()}run=null};
  let j0=0;for(let u=S[0][0]-m;u<=S[S.length-1][0]+m+1e-6;u+=st){while(j0<S.length&&S[j0][0]<u-m)j0++;let t=1e9,q=-1e9;for(let j=j0;j<S.length&&S[j][0]<=u+m;j++)if(S[j][1]!==null){if(S[j][1]<t)t=S[j][1];if(S[j][2]>q)q=S[j][2]}
   if(t<q)(run||(run=[])).push([u,t-m,q+m]);else flush()}flush();o.cps.set(k,p);return p};
// taxi graph
const G={key:new Map(),x:[],y:[],adj:[],rw:[]};
function node(x,y){const k=Math.round(x*10)+','+Math.round(y*10);let i=G.key.get(k);if(i==null){i=G.x.length;G.key.set(k,i);G.x.push(x);G.y.push(y);G.adj.push([]);G.rw.push(0)}return i}
function addLine(d,w,isRw){const ids=[];for(let i=0;i<d.length;i+=2){const n=node(d[i],-d[i+1]);if(isRw)G.rw[n]=1;if(i){const m=ids[ids.length-1],L=Math.hypot(G.x[n]-G.x[m],G.y[n]-G.y[m])*w;G.adj[n].push([m,L]);G.adj[m].push([n,L])}ids.push(n)}return ids}
// routes on the taxi graph: Dijkstra over directed edges, so a route never doubles back and turns no sharper than 120°;
// h0 (unit vector) is the way the aircraft faces at the start, end the way it should face when it gets there
let GE=null;
function gEdges(){if(GE)return GE;const N=G.x.length,off=new Int32Array(N+1);for(let u=0;u<N;u++)off[u+1]=off[u]+G.adj[u].length;
 const K=off[N],to=new Int32Array(K),fr=new Int32Array(K),w=new Float64Array(K),dx=new Float32Array(K),dy=new Float32Array(K);
 for(let u=0;u<N;u++){let k=off[u];for(const [v,L] of G.adj[u]){const ex=G.x[v]-G.x[u],ey=G.y[v]-G.y[u],l=Math.hypot(ex,ey)||1;to[k]=v;fr[k]=u;w[k]=L;dx[k]=ex/l;dy[k]=ey/l;k++}}
 // spatial grid of edges (40 m cells) for matching live positions to taxi lines
 const grid=new Map();for(let k=0;k<K;k++){if(fr[k]>to[k])continue;const a=fr[k],b=to[k];for(let i=Math.floor(Math.min(G.x[a],G.x[b])/40);i<=Math.floor(Math.max(G.x[a],G.x[b])/40);i++)for(let j=Math.floor(Math.min(G.y[a],G.y[b])/40);j<=Math.floor(Math.max(G.y[a],G.y[b])/40);j++){const c=i+','+j;if(!grid.has(c))grid.set(c,[]);grid.get(c).push(k)}}
 return GE={off,to,fr,w,dx,dy,grid}}
function hpush(h,d,v){h.push([d,v]);let i=h.length-1;while(i){const q=(i-1)>>1;if(h[q][0]<=h[i][0])break;[h[q],h[i]]=[h[i],h[q]];i=q}}
function hpop(h){const t=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<h.length&&h[a][0]<h[m][0])m=a;if(b<h.length&&h[b][0]<h[m][0])m=b;if(m===i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}return t}
function route(a,b,h0,end){if(a===b)return[a];if(a<0||b<0)return null;const E=gEdges(),K=E.to.length,dist=new Float64Array(K).fill(1e18),prev=new Int32Array(K).fill(-1),h=[];
 for(let k=E.off[a];k<E.off[a+1];k++){if(h0&&E.dx[k]*h0[0]+E.dy[k]*h0[1]<-.25)continue;dist[k]=E.w[k];hpush(h,E.w[k],k)}
 let best=-1,bd=1e18;
 while(h.length){const [d,k]=hpop(h);if(d>dist[k])continue;if(d>=bd)break;const v=E.to[k];
  if(v===b){const pen=end&&E.dx[k]*end[0]+E.dy[k]*end[1]<-.3?600:0;if(d+pen<bd){bd=d+pen;best=k}continue}
  for(let j=E.off[v];j<E.off[v+1];j++){if(E.to[j]===E.fr[k])continue;const c=E.dx[k]*E.dx[j]+E.dy[k]*E.dy[j];if(c<-.5)continue;const nd=d+E.w[j]+(c<.5?(.5-c)*40:0);if(nd<dist[j]){dist[j]=nd;prev[j]=k;hpush(h,nd,j)}}}
 if(best<0)return h0||end?route(a,b):routeAny(a,b);
 const out=[b];for(let k=best;k>=0;k=prev[k])out.push(E.fr[k]);return out.reverse()}
function routeAny(a,b){const N=G.x.length,dist=new Float64Array(N).fill(1e18),prev=new Int32Array(N).fill(-1),h=[[0,a]];dist[a]=0;
 while(h.length){const [d,u]=hpop(h);if(u===b)break;if(d>dist[u])continue;for(const [v,w] of G.adj[u]){const nd=d+w;if(nd<dist[v]){dist[v]=nd;prev[v]=u;hpush(h,nd,v)}}}
 const out=[];for(let u=b;u>=0;u=prev[u])out.push(u);return out.reverse()[0]===a?out:null}
const hv=t=>{const a=(t||0)*Math.PI/180;return[Math.sin(a),Math.cos(a)]},unit=(x,y)=>{const l=Math.hypot(x,y);return l>1e-6?[x/l,y/l]:null};
// flight paths: turns of radius R joined by a straight line (Dubins), from pose (x0,y0,h0) to (x1,y1,h1), headings in degrees from north
function dubins(x0,y0,h0,x1,y1,h1,R){const f0=(90-h0)*Math.PI/180,f1=(90-h1)*Math.PI/180,TAU=Math.PI*2,md=a=>((a%TAU)+TAU)%TAU;
 const ctr=(x,y,f,s)=>s>0?[x-R*Math.sin(f),y+R*Math.cos(f)]:[x+R*Math.sin(f),y-R*Math.cos(f)],on=(c,s,f)=>s>0?[c[0]+R*Math.sin(f),c[1]-R*Math.cos(f)]:[c[0]-R*Math.sin(f),c[1]+R*Math.cos(f)];let b=null;
 for(const [s0,s1] of[[1,1],[-1,-1],[1,-1],[-1,1]]){const c0=ctr(x0,y0,f0,s0),c1=ctr(x1,y1,f1,s1),vx=c1[0]-c0[0],vy=c1[1]-c0[1],D=Math.hypot(vx,vy),th=Math.atan2(vy,vx);let psi,l;
  if(s0===s1){psi=th;l=D}else{if(D<2*R)continue;l=Math.sqrt(D*D-4*R*R);psi=th+s0*Math.atan2(2*R,l)}
  const a1=s0>0?md(psi-f0):md(f0-psi),a2=s1>0?md(f1-psi):md(psi-f1),len=R*(a1+a2)+l;if(!b||len<b.len)b={len,s0,s1,c0,c1,a1,a2,psi}}
 const out=[[x0,y0]],arc=(c,s,fa,da)=>{const n=Math.ceil(da/(5*Math.PI/180));for(let k=1;k<=n;k++)out.push(on(c,s,fa+s*da*k/n))};
 arc(b.c0,b.s0,f0,b.a1);out.push(on(b.c1,b.s1,b.psi));arc(b.c1,b.s1,b.psi,b.a2);out[out.length-1]=[x1,y1];return out}
// a turn of radius R from pose (x0,y0,h0) onto the straight line to (x1,y1)
function turnTo(x0,y0,h0,x1,y1,R){const f0=(90-h0)*Math.PI/180,TAU=Math.PI*2,md=a=>((a%TAU)+TAU)%TAU,s=Math.sin(f0)*(y1-y0)-Math.cos(f0)*(x1-x0)>=0?-1:1;
 const c=s>0?[x0-R*Math.sin(f0),y0+R*Math.cos(f0)]:[x0+R*Math.sin(f0),y0-R*Math.cos(f0)],D=Math.hypot(x1-c[0],y1-c[1]);if(D<=R*1.05)return[[x0,y0],[x1,y1]];
 const l=Math.sqrt(D*D-R*R),psi=Math.atan2(y1-c[1],x1-c[0])+s*Math.atan2(R,l),da=s>0?md(psi-f0):md(f0-psi),n=Math.ceil(da/(5*Math.PI/180)),out=[[x0,y0]];
 for(let k=1;k<=n;k++){const f=f0+s*da*k/n;out.push(s>0?[c[0]+R*Math.sin(f),c[1]-R*Math.cos(f)]:[c[0]-R*Math.sin(f),c[1]+R*Math.cos(f)])}out.push([x1,y1]);return out}
// path points along a line, height and speed changing evenly with distance
function along(line,a0,s0,a1,s1,ph){const cum=[0];for(let i=1;i<line.length;i++)cum.push(cum[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));const L=cum[cum.length-1]||1;
 return line.map((q,i)=>PT(q[0],q[1],Math.round(a0+(a1-a0)*cum[i]/L),s0+(s1-s0)*cum[i]/L,ph))}
const turnR=kt=>{const v=kt*.5144;return Math.max(900,Math.min(4500,v*v/(9.81*.466)))};// 25° bank
// corners of a path are rounded: taxi corners with the radius of a taxiway fillet, flight corners with a 25° bank turn (as far as the legs allow)
function roundPts(pts){const out=[pts[0]];
 for(let i=1;i<pts.length-1;i++){const A=pts[i-1],B=pts[i],C=pts[i+1];
  const ok=!A.rev&&!B.rev&&!B.w&&!A.tow&&!B.tow&&((A.alt>0&&B.alt>0&&C.alt>0)||(!A.alt&&!B.alt&&!C.alt));if(!ok){out.push(B);continue}
  const l1=Math.hypot(B.x-A.x,B.y-A.y),l2=Math.hypot(C.x-B.x,C.y-B.y);if(l1<.5||l2<.5){out.push(B);continue}
  const u1=[(B.x-A.x)/l1,(B.y-A.y)/l1],u2=[(C.x-B.x)/l2,(C.y-B.y)/l2],th=Math.acos(Math.max(-1,Math.min(1,u1[0]*u2[0]+u1[1]*u2[1])));if(th<.04||th>2.6){out.push(B);continue}
  let r=B.alt>0?turnR(B.spd):B.spd>25?90:38,t=r*Math.tan(th/2);const tm=.45*Math.min(l1,l2);if(t>tm){t=tm;r=t/Math.tan(th/2)}
  const sg=u1[0]*u2[1]-u1[1]*u2[0]>0?1:-1,P1=[B.x-u1[0]*t,B.y-u1[1]*t],cx=P1[0]-sg*u1[1]*r,cy=P1[1]+sg*u1[0]*r,a0=Math.atan2(P1[1]-cy,P1[0]-cx),n=Math.max(2,Math.ceil(th/(6*Math.PI/180)));
  const f1=1-t/l1,f2=t/l2,at=(P,Q,f,k)=>P[k]+(Q[k]-P[k])*f;
  for(let k=0;k<=n;k++){const f=k/n,a=a0+sg*th*f,first=f<.5,src=first?A:B,alt=first?at(A,B,f1+(1-f1)*f*2,'alt'):at(B,C,f2*(f-.5)*2,'alt'),spd=first?at(A,B,f1+(1-f1)*f*2,'spd'):at(B,C,f2*(f-.5)*2,'spd');
   const q=PT(cx+Math.cos(a)*r,cy+Math.sin(a)*r,Math.round(alt),spd,src.ph);if(!first&&B.dep)q.dep=B.dep;out.push(q)}}
 out.push(pts[pts.length-1]);return out}
const mkPath=pts=>({pts:roundPts(pts),i:0,d:0});
// buildings: footprint, oblique walls and roof, precomputed for the fixed camera
const TERM_K={t1:1,t1v:1,t2:1,t2v:1,cc:1,ccv:1,tc:1,tcp:1,tcx:1,tcd:1,tcg:1,tck:1,tcc:1};
// wall colours where they differ from the roof (resort buildings follow their photos and renders)
const WALLC={hp:'#d8dad9',hpg:'#d8dad9',ins:'#b9683f',arn:'#27324f',arc:'#c4cbd3',dom:'#3f70b5',dmt:'#3f70b5',par:'#e6ddcb',pal:'#e0d6c4',pcv:'#e2d9c8',pgd:'#ddd3c1',pgl:'#ddd5c5',hyw:'#6d8ea8',hye:'#7792a8',hyp:'#d3cfc6',nst:'#8a8c88',wh:'#cdd0d0',h:'#c3c9cd'},NOFL={dom:1,dmt:1,arc:1,arn:1,ins:1,wh:1,h:1,pgd:1,pgl:1};
const ROOFS={t2c:['#86a9b4'],t2g:['#7fa6b3'],t2s:['#727d86'],t2w:['#eef1f0'],b:['#7d8f78','#8d8e88','#9a6b52','#6f7f8f','#a59a83','#6e8a6a','#8a8f94'],a:['#c9c3b4','#bfb9ab','#d2ccbd'],o:['#9da3a6','#b3aea2','#8e969a'],i:['#9a9a92','#8f9498','#a7a299'],r:['#8c8a82'],c:['#a9b0b3'],h:['#cfd5d9','#c6cdd2'],wh:['#dfe2e3','#d5d9db','#e6e5df','#cdd5db','#dad8d0','#e2e4e6'],ht:['#93abbf','#a3b6c4'],hp:['#c9cbc8','#bfc3c3'],hpg:['#86a565','#7c9c5c'],ins:['#e8e6e0'],arn:['#2a3656'],arc:['#e6e9ec'],dom:['#5d8fd0'],dmt:['#3d6fae'],par:['#41464c'],pgd:['#7c9b62'],pgl:['#bcd2d8'],hyw:['#b4bec4'],hye:['#aeb8bd'],hyp:['#a7ab9f'],nst:['#6c6f6d'],pal:['#4b5056','#53585d'],pcv:['#d6d2c8'],k:['#d5d3ca'],p:['#8f8f88'],tc:['#b9c3ca'],tcp:['#b9ccd4'],tcx:['#1a2632'],tcd:['#86a6bb'],tcg:['#6a8ea6'],tck:['#7c9db3'],tcc:['#5f7f95'],t1:['#9ccbb6'],t1v:['#d3d6d8'],ccv:['#d3d8d6'],t2:['#dfe4e7'],t2v:['#e6eaec'],cc:['#9ccbb6']};
const shade=(hex,f)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*f))).toString(16).padStart(2,'0')).join('');
// glass walls: mullions every `step` m along each wall the camera sees, and a line along the top
function mullions(b,step){const q=b.mul=new Path2D(),z0=b.z0||0;for(const d of b.pts){let ar=0;for(let i=0;i<d.length-2;i+=2)ar+=d[i]*d[i+3]-d[i+2]*d[i+1];const sg=ar>0?1:-1;
  for(let i=0;i<d.length-2;i+=2){const px=d[i],py=d[i+1],ex=d[i+2]-px,ey=d[i+3]-py,el=Math.hypot(ex,ey);if(el<.3||(sg*ey*CAM[0]-sg*ex*CAM[1])/el<=0)continue;const n=Math.max(1,Math.round(el/step));
   for(let k=1;k<n;k++){const x=px+ex*k/n,y=py+ey*k/n;q.moveTo(x+UP[0]*z0,y+UP[1]*z0);q.lineTo(x+UP[0]*b.h,y+UP[1]*b.h)}q.moveTo(px+UP[0]*b.h,py+UP[1]*b.h);q.lineTo(px+ex+UP[0]*b.h,py+ey+UP[1]*b.h)}}}
function mkBuilding([kind,h,rings,name],z0=0,ksh=0){const f=feat(rings,true),hh=h*1,ux=UP[0]*hh,uy=UP[1]*hh,bx0=UP[0]*z0,by0=UP[1]*z0,roof=new Path2D(),sh=new Path2D(),walls=[new Path2D(),new Path2D(),new Path2D()],fl=new Path2D();
 roof.addPath(f.p,new DOMMatrix([1,0,0,1,ux,uy]));sh.addPath(f.p,new DOMMatrix([1,0,0,1,SHD[0]*hh,SHD[1]*hh]));
 for(const d of f.pts){let ar=0;for(let i=0;i<d.length-2;i+=2)ar+=d[i]*d[i+3]-d[i+2]*d[i+1];const sg=ar>0?1:-1;
  for(let i=0;i<d.length-2;i+=2){const ax=d[i],ay=d[i+1],bx=d[i+2],by=d[i+3],ex=bx-ax,ey=by-ay,el=Math.hypot(ex,ey)||1,nx=sg*ey/el,ny=-sg*ex/el;
   sh.moveTo(ax,ay);sh.lineTo(bx,by);sh.lineTo(bx+SHD[0]*hh,by+SHD[1]*hh);sh.lineTo(ax+SHD[0]*hh,ay+SHD[1]*hh);sh.closePath();
   if(nx*CAM[0]+ny*CAM[1]<=0)continue;const l=nx*LIT[0]+ny*LIT[1],w=walls[l>.35?0:l>-.35?1:2];w.moveTo(ax+bx0,ay+by0);w.lineTo(bx+bx0,by+by0);w.lineTo(bx+ux,by+uy);w.lineTo(ax+ux,ay+uy);w.closePath();
   if(h>=14&&el>6&&(!NOFL[kind]||kind==='ins'))for(let z=z0+3.3;z<h-1;z+=3.3){fl.moveTo(ax+UP[0]*z,ay+UP[1]*z);fl.lineTo(bx+UP[0]*z,by+UP[1]*z)}}}
 // sheds (cargo terminals, warehouses) and hangars: the long axis for the roof bays, and doors on the walls the camera sees:
 // one big sliding door where a hangar faces the apron, wide airside doors and smaller truck docks on a cargo shed
 let ext=null,dk=null,dkl=null,dks=null;
 if((kind==='wh'||kind==='h')&&!z0){const d=f.pts[0];let ar=0,bl=0,ax=[1,0];for(let i=0;i<d.length-2;i+=2){ar+=d[i]*d[i+3]-d[i+2]*d[i+1];const el=Math.hypot(d[i+2]-d[i],d[i+3]-d[i+1]);if(el>bl){bl=el;ax=[(d[i+2]-d[i])/el,(d[i+3]-d[i+1])/el]}}
  const sg=ar>0?1:-1;dk=new Path2D();dkl=new Path2D();dks=new Path2D();let a0=1e9,a1=-1e9,n0=1e9,n1=-1e9;for(let i=0;i<d.length;i+=2){const a=d[i]*ax[0]+d[i+1]*ax[1],n=-d[i]*ax[1]+d[i+1]*ax[0];a0=Math.min(a0,a);a1=Math.max(a1,a);n0=Math.min(n0,n);n1=Math.max(n1,n)}
  for(let i=0;i<d.length-2;i+=2){const px=d[i],py=d[i+1],ex=d[i+2]-px,ey=d[i+3]-py,el=Math.hypot(ex,ey);if(el<22)continue;const nx=sg*ey/el,ny=-sg*ex/el;if(nx*CAM[0]+ny*CAM[1]<=.05)continue;
   const q=(t,z)=>[px+ex/el*t+UP[0]*z,py+ey/el*t+UP[1]*z],rect=(P,t0,t1,za,zb)=>{P.moveTo(...q(t0,za));P.lineTo(...q(t1,za));P.lineTo(...q(t1,zb));P.lineTo(...q(t0,zb));P.closePath()};
   const air=!!PAVE&&(onPave(px+ex/2+nx*40,-(py+ey/2+ny*40))||onPave(px+ex/2+nx*75,-(py+ey/2+ny*75)));
   if(kind==='h'){if(air&&el>40){rect(dk,el*.05,el*.95,0,h*.8);rect(dks,el*.05,el*.95,h*.6,h*.68);const np=Math.max(2,Math.round(el*.9/14));for(let j=0;j<=np;j++){const t=el*.05+el*.9*j/np;dkl.moveTo(...q(t,0));dkl.lineTo(...q(t,h*.8))}}}
   else{const st=air?15:9,w=air?7.5:3.6,hh=air?5.6:4.2;for(let t=st*.5;t+w<el-2;t+=st)rect(dk,t,t+w,air?0:1.1,hh)}}
  ext={ax,a0,a1,n0,n1}}
 const hash=Math.abs(Math.sin(f.x0*12.9898+f.y0*78.233)*43758.5453)%1,pal=ROOFS[kind]||ROOFS.b,col=pal[Math.floor(hash*pal.length)];
 const cx=(f.x0+f.x1)/2,cy=(f.y0+f.y1)/2;
 const wcl=WALLC[kind]||col;return Object.assign(f,{kind,h,z0,name,roof,sh:z0&&!ksh?null:sh,walls,fl,ext,dk,dkl,dks,dkc:/대한항공/.test(name||'')?'#2f6fb5':/아시아나/.test(name||'')?'#b5483c':'#5d7d9c',col,wc:[shade(wcl,.86),shade(wcl,.7),shade(wcl,.54)],hash,cx,cy,dp:depth(cx,cy),bx0:Math.min(f.x0,f.x0+ux),bx1:Math.max(f.x1,f.x1+ux),by0:Math.min(f.y0,f.y0+uy),by1:Math.max(f.y1,f.y1+uy)})}
function prep(D){M={land:polys(D.land),water:polys(D.water),wline:D.wline.map(([w,l])=>Object.assign(feat([l],false),{w})),cover:{},infra:{},road:{},tc:[D.tc[0],-D.tc[1]]};
 for(const k in D.cover)M.cover[k]=polys(D.cover[k]);for(const k in D.infra)M.infra[k]=k==='prl'?lines(D.infra[k]):polys(D.infra[k]);for(const k in D.road)M.road[k]=lines(D.road[k]);M.rd={};for(const c of'mlpts')M.rd[c]=(M.road[c]||[]).concat(M.road['o'+c]||[]);{const T=D.road_tp||{};M.tpC=polys(T.c||[]);M.tpF=polys(T.f||[])};{const S=D.road_surf||{};M.rsF=polys(S.f||[]);M.rsC=polys(S.c||[]);M.rsI=polys(S.i||[])}
 const A=D.air;M.area=polys(A.area);M.apron=polys(A.apron);M.twp=polys(A.twp);M.conc=polys(A.conc||[]);M.heli=polys(A.heli);M.stop=lines(A.stop);M.tsh=polys(A.tsh||[]);M.tedge=lines(A.tedge||[]);M.twpA=polys(A.twpA||[]);M.twpC=polys(A.twpC||[]);M.tws=polys(A.tws||[]);M.brg=A.brg||[];
 // apron service lanes: two white edge lines 3.2 m either side of the mapped centre line
 M.saE=(M.road.sa||[]).map(f=>{const p=new Path2D();for(const d of f.pts){const n=d.length/2;for(const sd of[-3.2,3.2]){for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1),dx=d[b*2]-d[a*2],dy=d[b*2+1]-d[a*2+1],l=Math.hypot(dx,dy)||1,x=d[i*2]-dy/l*sd,y=d[i*2+1]+dx/l*sd;i?p.lineTo(x,y):p.moveTo(x,y)}}}return{p,x0:f.x0-4,x1:f.x1+4,y0:f.y0-4,y1:f.y1+4,sz:f.sz}});M.hold=A.hold||[];M.tlab=A.tlab||[];
 M.taxi=A.taxi.map(([tw,ref,l])=>{const f=feat([l],false);f.tw=tw;f.ref=ref;addLine(f.pts[0],tw?1:1.15,0);return f});
 RW=A.rwy.map(r=>{const f=feat([r.l],false),d=f.pts[0],n=d.length,ids=addLine(d,6,1),a=[d[0],-d[1]],b=[d[n-2],-d[n-1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),brg=(Math.atan2(b[0]-a[0],b[1]-a[1])*180/Math.PI+360)%360,nm=r.ref.split('/'),df=s=>Math.abs(((parseInt(s)*10-brg+540)%360)-180),first=df(nm[0])<df(nm[1])?0:1;
  return Object.assign(f,{ref:r.ref,w:r.w,ce:r.ce||300,a,b,L,brg,ids,names:[nm[first],nm[1-first]]})});
 // pavement mask of the movement area (runways, taxiways, aprons) at 4 m, grown by one cell: aircraft on the ground stay on it
 {let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const f of[...M.apron,...M.twpC,...M.twp,...RW])if(f.x1-f.x0<20000){x0=Math.min(x0,f.x0);y0=Math.min(y0,f.y0);x1=Math.max(x1,f.x1);y1=Math.max(y1,f.y1)}
  const C=4,W=Math.ceil((x1-x0)/C)+40,H=Math.ceil((y1-y0)/C)+40,ox=x0-80,oy=y0-80,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.setTransform(1/C,0,0,1/C,-ox/C,-oy/C);c.fillStyle='#fff';
  for(const f of[...M.apron,...M.twpC,...M.twp,...M.conc])c.fill(f.p,'evenodd');c.strokeStyle='#fff';c.lineCap='butt';for(const r of RW){c.lineWidth=r.w+6;c.stroke(r.p)}
  const im=c.getImageData(0,0,W,H).data,m0=new Uint8Array(W*H),m=new Uint8Array(W*H);for(let i=0;i<W*H;i++)m0[i]=im[i*4+3]>60?1:0;
  for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const k=j*W+i;m[k]=m0[k]|m0[k-1]|m0[k+1]|m0[k-W]|m0[k+W]}PAVE={m,W,H,ox,oy,C}}
 // taxiway centre lines that the map draws across grass (loops and cut corners where no pavement is mapped) are neither driven nor painted
 {let cut=0;for(let u=0;u<G.x.length;u++){if(G.rw[u])continue;G.adj[u]=G.adj[u].filter(([v])=>{if(G.rw[v])return true;const ok=offPave(G.x[u],G.y[u],G.x[v],G.y[v])<.15;if(!ok)cut++;return ok})}G.cut=cut/2;
  for(const f of M.taxi){const p=new Path2D(),d=f.pts[0];let on=false;for(let i=0;i<d.length-2;i+=2){const ax=d[i],ay=d[i+1],bx=d[i+2],by=d[i+3],n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/4));
    for(let k=0;k<=n;k++){const x=ax+(bx-ax)*k/n,y=ay+(by-ay)*k/n,o=onPave(x,-y);if(o){on?p.lineTo(x,y):p.moveTo(x,y)}on=o}}f.pd=p}}
  const HT={t1:22,t2:22};M.bld=D.bld.map(b=>mkBuilding(HT[b[0]]?[b[0],HT[b[0]],b[2],b[3]]:b,b[4]||0));
 const T=D.term||{};M.trim={};for(const k in T.trim||{})M.trim[k]=lines(T.trim[k]);
 for(const [k,pk,z0,h] of[['t1v','t1',22,32],['ccv','cc',26,31],['t2v','t2',22,34]]){const par=M.bld.find(b=>b.kind===pk);for(const r of T[k]||[]){const b=mkBuilding([k,h,r],z0);if(par)b.dp=par.dp+.01;M.bld.push(b)}}
 const LB={};for(const b of M.bld)if(TERM_K[b.kind])LB[b.kind]=LB[b.kind]||b;let li=0;
 for(const [k,z0,z,r] of T.layers||[]){const par=LB[k];const b=mkBuilding([k,z,r],z0);b.layer=1;b.wc=[shade(b.col,.98),shade(b.col,.9),shade(b.col,.8)];b.dp=(par?par.dp:b.dp)+.01+(++li)*1e-5;M.bld.push(b)}
 // Terminal 1 hall (v62): the vault's bays fan out from the centre of the hall's two arcs (angles turn the other way on the screen);
 // the Concourse centre vault; masts with their stays along the centre lines of the teal roofs (roof tops at 29 m and 33 m)
 if(T.t1g){const [x,y,r1,rv,r2,a0,st,n]=T.t1g,R=Math.PI/180;M.t1g={o:[x,-y],r1,rv,r2,a0:-(a0+st*n)*R,st:st*R,n}}
 if(T.ccg){const [x,y,a,L,W]=T.ccg,t=a*Math.PI/180;M.ccg={c:[x,-y],u:[Math.cos(t),-Math.sin(t)],L,W}}
 M.mast={};for(const k in T.mast||{}){const z=k==='cc'?33:29,H=14,p=new Path2D(),c=new Path2D(),bx=UP[0]*z,by=UP[1]*z,tx=UP[0]*(z+H),ty=UP[1]*(z+H);
  for(const [x,yn,ux,un] of T.mast[k]){const y=-yn,uy=-un;p.moveTo(x+bx,y+by);p.lineTo(x+tx,y+ty);for(const [a,b] of[[17,10],[17,-10],[-17,10],[-17,-10]]){c.moveTo(x+tx,y+ty);c.lineTo(x+ux*a-uy*b+bx,y+uy*a+ux*b+by)}}M.mast[k]={p,c}}
 // Transport Centre (v62): parts in draw order; a part with order<0 stands behind the shell. Walls take the roof colour, lighter where the sun falls.
 {const TC=M.bld.find(b=>b.kind==='tc'),TW={tc:[1.04,.95,.84],tcp:[1.04,.93,.8],tcd:[1.2,1.02,.84],tcg:[1.12,.94,.78],tck:[1.18,.98,.8],tcc:[1.22,1,.82]};let i=0;
  for(const [k,z0,z,r,f,o] of T.tcp||[]){const b=mkBuilding([k,z,r],z0,1);b.layer=1;b.tcp=1;b.sf=f||1;if(f&&f!==1)b.col=shade(b.col,f);b.wc=(TW[k]||TW.tc).map(v=>shade(b.col,v));if(o===2)b.own=1;else b.dp=(TC?TC.dp:b.dp)+(o<0?-.02:.02)+(++i)*1e-5;if(k==='tck'||k==='tcc')mullions(b,2.6);M.bld.push(b)}
  // what is painted on the shell: the glazed delta over the Great Hall with its beams (fanning out from the head, 4.5° apart), the glass strips
  // on the wing crests with cross ribs every 4 m, the eye-shaped window bands of the head and the steel domes of the glass vaults
  const F=T.tcf;if(F){const G=feat(F.G,true),Gr=new Path2D(),W=feat(F.W,true),Wr=new Path2D(),L=G.sz;
   {const fx=F.gf[0],fy=-F.gf[1];for(let a=-170;a<=-55;a+=4.5){const t=a*Math.PI/180;Gr.moveTo(fx,fy);Gr.lineTo(fx+Math.cos(t)*L*1.5,fy+Math.sin(t)*L*1.5)}}
   for(const q of W.pts){let bl=0,ax=[1,0],x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<q.length-2;i+=2){const el=Math.hypot(q[i+2]-q[i],q[i+3]-q[i+1]);if(el>bl){bl=el;ax=[(q[i+2]-q[i])/el,(q[i+3]-q[i+1])/el]}}
    for(let i=0;i<q.length;i+=2){x0=Math.min(x0,q[i]);x1=Math.max(x1,q[i]);y0=Math.min(y0,q[i+1]);y1=Math.max(y1,q[i+1])}const mx=(x0+x1)/2,my=(y0+y1)/2,l=Math.hypot(x1-x0,y1-y0)/2+4;
    for(let d=-l;d<=l;d+=4){const x=mx+ax[0]*d,y=my+ax[1]*d;Wr.moveTo(x+ax[1]*9,y-ax[0]*9);Wr.lineTo(x-ax[1]*9,y+ax[0]*9)}}
   M.tcf={G:G.p,Gr,W:W.p,Wr,win:F.win.map(([x,y,zm,hz,w,dx,dy])=>[x,-y,zm,hz,w,dx,-dy]),cap:F.cap.map(([x,y,r])=>[x,-y,r]),pod:F.pod?[F.pod[0],-F.pod[1],F.pod[2],-F.pod[3]]:[1243,1716,.39,.92]};
   for(const b of M.bld)if(b.tcp&&b.kind==='tc'){b.gc=shade('#4c6d85',.9+.2*(b.sf-.88)/.24);b.wg=shade('#7a9fb8',b.sf)}}}
 // Terminal 2 Transport Centre (v65): the glass body under the shell in steps, then the shell, in list order right after the block they stand on
 // (their place in the order is set once the buildings are sorted out below). The shell is a curved surface: seen from here every point of it is in
 // view (it is nowhere steeper than the line of sight), so its picture is simply the roof edge lifted to the shell's height, point by point, and the
 // fascia, the rim, the lattice and the skylight are lifted the same way from the height grid t2f.hg (3 m cells laid along the centre line).
 const T2G=['#9fc9c6','#77a5a6','#5b8388'];
 {let i=0;for(const [k,z0,z,r,f,o] of T.t2p||[]){const b=mkBuilding([k,z,r],z0,1);b.layer=1;if(o===2)b.own=1;else b.t2i=++i;b.sf=f||1;b.wc=k==='t2w'?['#f4f6f5','#dde3e2','#bec7c8']:T2G;M.bld.push(b)}
  const F=T.t2f;if(F&&F.hg){const H=F.hg,ux=F.ax[0],uy=F.ax[1],nx=H.n[0],
   hz=(X,Y)=>{const x=X-H.o[0],y=-Y-H.o[1],a=Math.max(0,Math.min(nx-1.001,(x*ux+y*uy)/H.d)),c=Math.max(0,Math.min(H.n[1]-1.001,(y*ux-x*uy)/H.d)),i=a|0,j=c|0,fa=a-i,fc=c-j,q=j*nx+i,Z=H.z;return((Z[q]*(1-fa)+Z[q+1]*fa)*(1-fc)+(Z[q+nx]*(1-fa)+Z[q+nx+1]*fa)*fc)/10},
   up=(x,y,dz)=>{const z=hz(x,y)+(dz||0);return[x+UP[0]*z,y+UP[1]*z]},
   // a ring with a point every 2 m at most, counter-clockwise or clockwise as mapped (sg tells which), and the same ring moved in by w
   dense=r=>{const d=feat([r],true).pts[0],o=[];let n=d.length,ar=0;if(d[0]===d[n-2]&&d[1]===d[n-1])n-=2;for(let i=0;i<n;i+=2){const j=(i+2)%n,ax=d[i],ay=d[i+1],bx=d[j],by=d[j+1],k=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/2));ar+=ax*by-bx*ay;for(let t=0;t<k;t++)o.push([ax+(bx-ax)*t/k,ay+(by-ay)*t/k])}o.sg=ar>0?1:-1;return o},
   inset=(P,w)=>P.map((p,i)=>{const a=P[(i+P.length-1)%P.length],b=P[(i+1)%P.length],ex=b[0]-a[0],ey=b[1]-a[1],el=Math.hypot(ex,ey)||1;return[p[0]-P.sg*ey/el*w,p[1]+P.sg*ex/el*w]}),
   path=(P,dz,q)=>{q=q||new Path2D();P.forEach((p,i)=>{const [x,y]=up(p[0],p[1],dz);i?q.lineTo(x,y):q.moveTo(x,y)});q.closePath();return q},
   E=dense(F.E),K=dense(F.K),G=dense(F.G),fas=[new Path2D(),new Path2D(),new Path2D()],lat=new Path2D(),a=[ux,-uy],o=[F.o[0],-F.o[1]];
   // fascia: under the edge wherever the edge faces this way
   E.forEach((p,i)=>{const q=E[(i+1)%E.length],ex=q[0]-p[0],ey=q[1]-p[1],el=Math.hypot(ex,ey)||1,mx=E.sg*ey/el,my=-E.sg*ex/el;if(mx*CAM[0]+my*CAM[1]<=0)return;const l=mx*LIT[0]+my*LIT[1],w=fas[l>.35?0:l>-.35?1:2],A=up(p[0],p[1]),B=up(q[0],q[1]),C=up(q[0],q[1],-F.fh),D=up(p[0],p[1],-F.fh);w.moveTo(A[0],A[1]);w.lineTo(B[0],B[1]);w.lineTo(C[0],C[1]);w.lineTo(D[0],D[1]);w.closePath()});
   // lattice: two families of lines 32 degrees either side of the centre line, 3.4 m apart, bent over the shell
   for(const sg of[1,-1]){const dx=a[0]*.848-sg*a[1]*.53,dy=a[1]*.848+sg*a[0]*.53;for(let e=-78.2;e<=78.2;e+=3.4){let on=0;for(let t=-96;t<=96;t+=2.4){const x=o[0]+a[0]*34-dy*e+dx*t,y=o[1]+a[1]*34+dx*e+dy*t,s=(x-H.o[0])*ux+(-y-H.o[1])*uy,v=(-y-H.o[1])*ux-(x-H.o[0])*uy;if(s<0||v<0||s>(nx-1)*H.d||v>(H.n[1]-1)*H.d){on=0;continue}const [X,Y]=up(x,y);on?lat.lineTo(X,Y):lat.moveTo(X,Y);on=1}}}
   const rim=path(E);path(inset(E,1.8),0,rim);const c=up(o[0]+a[0]*30,o[1]+a[1]*30);
   M.t2f={E:path(E),rim,grn:path(inset(E,2.15)),fas,lat,K:path(K,.3),G:path(G,.3),Gi:path(inset(G,1.1),.3),lit:[c[0]-LIT[0]*60,c[1]-LIT[1]*60,c[0]+LIT[0]*60,c[1]+LIT[1]*60],a};
   // what the shell hides: its own picture and the fascia (not the ground under the overhang: the drop-off road shows under the arch)
   M.t2f.sil=path(E);for(const w of fas)M.t2f.sil.addPath(w)}}

 {const tops={};for(const b of M.bld)if(b.layer)tops[b.kind]=Math.max(tops[b.kind]||0,b.h);for(const b of M.bld)if(b.layer&&b.h>=tops[b.kind]-.01)b.top=1;for(const b of M.bld)if(TERM_K[b.kind]&&!b.layer&&!M.bld.some(o=>o.layer&&o.kind===b.kind))b.top=1}
 M.curb=[];M.ramp=[];M.over=[];for(const d of T.decks||[]){let P=new Float32Array(d.pts.length*2),Z=d.pts.map(q=>q[2]);d.pts.forEach((q,i)=>{P[i*2]=q[0];P[i*2+1]=-q[1]});let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<P.length;i+=2){x0=Math.min(x0,P[i]);x1=Math.max(x1,P[i]);y0=Math.min(y0,P[i+1]);y1=Math.max(y1,P[i+1])}
  const zm=Math.max(...Z),o={kind:'deck',cls:d.cls,lv:d.lv,P,Z,w:d.w,x0,y0,x1,y1,sz:Math.max(x1-x0,y1-y0),h:Math.max(8,zm),zm,r:d.r,bx0:x0-20,bx1:x1+20,by0:y0-20-zm,by1:y1+20,dp:depth((x0+x1)/2,(y0+y1)/2)+zm*8};o.f={x0:o.bx0,x1:o.bx1,y0:o.by0,y1:o.by1};const nt=Math.hypot((x0+x1)/2-M.tc[0],(y0+y1)/2-M.tc[1])<900;if(d.br){o.br=d.br;o.low=d.low}else(d.r?M.ramp:nt?M.bld:M.over).push(o);M.curb.push(o)}M.ramp.sort((a,b)=>a.zm-b.zm);for(const b of M.bld)if(!TERM_K[b.kind]&&Math.hypot(b.cx-420,b.cy-520)>6500)b.far=1;M.over.sort((a,b)=>a.lv-b.lv||a.zm-b.zm);
 M.flabels=(T.labels||[]).map(([x,y,z,t])=>[x,-y,z,t]);
 // the two sea bridges: centre line and deck heights from tools/v63-bridges.py; pylons and towers stand among the buildings
 M.bridges=[];for(const [k,v] of Object.entries(D.bridges||{})){const n=v.ax.length/4,P=new Float32Array(n*2),Z=new Float32Array(n),H=new Float32Array(n),S=new Float32Array(n);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(let i=0;i<n;i++){const x=v.ax[i*4]/10,y=-v.ax[i*4+1]/10;P[i*2]=x;P[i*2+1]=y;Z[i]=v.ax[i*4+2]/10;H[i]=v.ax[i*4+3]/10;if(i)S[i]=S[i-1]+Math.hypot(x-P[i*2-2],y-P[i*2-1]);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const b={kind:k,P,Z,H,S,n,s0:v.s0,lo:-v.s0,hi:S[n-1]-v.s0,x0:x0-340,x1:x1+220,y0:y0-220,y1:y1+140};b.c=brAt(b,0).slice(0,2);M.bridges.push(b);
  for(const d of k==='ib'?[-400,400]:[-150,150]){const q=brAt(b,d),R=k==='ib'?430:300,H=k==='ib'?240:110;M.bld.push({kind:'bt',br:b,d,dp:depth(q[0],q[1]),bx0:q[0]-R-H,bx1:q[0]+R,by0:q[1]-R-H*.4,by1:q[1]+R,sz:R*2,h:H})}}
 M.ships=[];for(const [x,y0,hd,t,L,B,seed,q] of D.ships||[]){const a=hd*Math.PI/180,u=[Math.sin(a),-Math.cos(a)],n=[-u[1],u[0]],y=-y0,R=L/2+8;M.bld.push({kind:'ship',x,y,u,n,L,B,t,seed,q,F:Math.max(6,Math.min(14,L*.06)),dp:depth(x,y),bx0:x-R,bx1:x+R,by0:y-R-70,by1:y+R,sz:L,h:6});M.ships.push(M.bld[M.bld.length-1])}
 {const v=M.bld.find(b=>b.kind==='t2v');if(v){let sxx=0,sxy=0,syy=0,n=0;const d=v.pts[0];for(let i=0;i<d.length;i+=2){const x=d[i]-v.cx,y=d[i+1]-v.cy;sxx+=x*x;sxy+=x*y;syy+=y*y;n++}M.t2ax=T.t2ax!=null?-T.t2ax:.5*Math.atan2(2*sxy,sxx-syy)}}
 const t2=M.bld.find(b=>b.kind==='t2');M.t2c=t2?[t2.cx,t2.cy]:[0,0];
 TOWER=D.tower&&D.tower[0]?{kind:'tower',px:D.tower[0][0],py:-D.tower[0][1],h:100,dp:depth(D.tower[0][0],-D.tower[0][1]),bx0:D.tower[0][0]-26,bx1:D.tower[0][0]+26,by0:-D.tower[0][1]-100,by1:-D.tower[0][1]+10,sz:30}:null;
 // draw order of buildings: pairs that overlap on screen are ordered by their footprints along the view direction (box centres misorder big next to small).
 // Buildings standing on a roof (z0) take part too and come after their base. A building whose footprint lies both behind and in front of another's
 // in the same screen column (an arm reaching into a notch) is drawn before it, then its front part again right after it, clipped to where they meet.
 // Each "draw b before c" carries a weight (stacks, then wraps, then screen overlap); where the rules go round in a circle the lightest one is dropped.
 {const OB=M.bld.filter(b=>b.pts&&!TERM_K[b.kind]&&!b.layer&&b.kind!=='deck'),KH=HB/KC,C=new Map(),CS=60,WR=[],EW=new Map();
  const add=(b,c,w)=>{let m=EW.get(b);if(!m)EW.set(b,m=new Map());if(!m.has(c))(b.fr||(b.fr=[])).push(c);m.set(c,Math.max(m.get(c)||0,w))},del=(b,c)=>{const m=EW.get(b);if(m)m.delete(c)},has=(b,c)=>{const m=EW.get(b);return!!m&&m.has(c)};
  for(const b of OB){let a0=1e9,a1=-1e9,d0=1e9,d1=-1e9;for(const d of b.pts)for(let i=0;i<d.length;i+=2){const a=CB*d[i]+SB*d[i+1],e=-SB*d[i]+CB*d[i+1];if(a<a0)a0=a;if(a>a1)a1=a;if(e<d0)d0=e;if(e>d1)d1=e}Object.assign(b,{a0,a1,d0,d1,tp:d0-b.h*KH,fr:[],dp0:b.dp});
   for(let i=Math.floor(a0/CS);i<=Math.floor(a1/CS);i++)for(let j=Math.floor(b.tp/CS);j<=Math.floor(d1/CS);j++){const k=i*65536+j;let c=C.get(k);if(!c)C.set(k,c=[]);c.push(b)}}
  // the footprint's spans along the screen column u, as [back edge, front edge] pairs from back to front
  const span=(b,u)=>{const o=[];for(const d of b.pts)for(let i=0;i<d.length-2;i+=2){const ax=d[i],ay=d[i+1],bx=d[i+2],by=d[i+3],ua=CB*ax+SB*ay,ub=CB*bx+SB*by;if(ua===ub||(ua-u)*(ub-u)>0)continue;const t=(u-ua)/(ub-ua);o.push(-SB*(ax+(bx-ax)*t)+CB*(ay+(by-ay)*t))}o.sort((x,y)=>x-y);
   if(o.length%2)return o.length?[[o[0],o[o.length-1]]]:[];const r=[];for(let i=0;i<o.length;i+=2)r.push([o[i],o[i+1]]);return r};
  // does W have parts both behind and in front of A in this column, and none inside A's depth range?
  const wraps=(W,A)=>{const l=A[0][0],h=A[A.length-1][1];let bk=0,fw=0;for(const [p,q] of W){if(q<=l+.5)bk=1;else if(p>=h-.5)fw=1;else return 0}return bk&&fw};
  const seen=new Set();for(const c of C.values())for(let x=0;x<c.length;x++)for(let y=x+1;y<c.length;y++){const A=c[x],B=c[y],o0=Math.max(A.a0,B.a0),o1=Math.min(A.a1,B.a1);if(o1-o0<.3||Math.max(A.tp,B.tp)>=Math.min(A.d1,B.d1))continue;
   const id=A.dp0<B.dp0?A.dp0+':'+B.dp0:B.dp0+':'+A.dp0;if(seen.has(id))continue;seen.add(id);let v=0,wa=0,wb=0;
   for(let f=.1;f<.95;f+=.1){const u=o0+(o1-o0)*f+.013,sa=span(A,u),sb=span(B,u);if(!sa.length||!sb.length)continue;const la=sa[0][0],ha=sa[sa.length-1][1],lb=sb[0][0],hb=sb[sb.length-1][1];
    if(ha<=lb+.5)v--;else if(hb<=la+.5)v++;else if(wraps(sb,sa))wb++;else if(wraps(sa,sb))wa++}
   const w=(o1-o0)*Math.min(A.h,B.h)*Math.abs(v);if(wb&&!wa){add(B,A,1e8);WR.push([B,A])}else if(wa&&!wb){add(A,B,1e8);WR.push([A,B])}else if(v<0)add(A,B,w);else if(v>0)add(B,A,w)}
  // a building that stands on another's roof (z0) comes after it
  const ST=M.bld.filter(b=>b.z0&&b.pts&&!b.layer).sort((a,b)=>a.z0-b.z0),N=new Set(OB),kids=new Map();for(const t of ST){const Q=[];for(let i=1;i<6;i++)for(let j=1;j<6;j++){const x=t.x0+(t.x1-t.x0)*i/6,y=t.y0+(t.y1-t.y0)*j/6;if(PIP.isPointInPath(t.p,x,y,'evenodd'))Q.push([x,y])}let base=null,bn=0;
   for(const b of M.bld){if(b===t||!b.pts||b.layer||(b.z0||0)>=t.z0||b.h>t.z0+.6||b.x1<t.x0||b.x0>t.x1||b.y1<t.y0||b.y0>t.y1)continue;const n=Q.filter(q=>PIP.isPointInPath(b.p,q[0],q[1],'evenodd')).length;if(n>bn||n&&n===bn&&b.h>base.h){bn=n;base=b}}
   if(base){t.base=base;add(base,t,1e9);N.add(base);N.add(t);let k=kids.get(base);if(!k)kids.set(base,k=[]);k.push(t)}}
  // whatever stands on a wrapped building is wrapped with it: its order against the wrapper comes from the two passes
  for(const w of WR){const [W,A]=w,D=[],st=[A];while(st.length)for(const t of kids.get(st.pop())||[]){D.push(t);st.push(t)}w.push(D);for(const t of D){del(W,t);del(t,W)}}
  // break circles: depth-first search; at a back edge drop the lightest rule on the circle and step back to it
  {const col=new Map();for(const s0 of N){if(col.get(s0))continue;const st=[[s0,0]];col.set(s0,1);
    while(st.length){const top=st[st.length-1],b=top[0],fr=b.fr||[];if(top[1]>=fr.length){col.set(b,2);st.pop();continue}const c=fr[top[1]++];if(!has(b,c))continue;const cc=col.get(c);
     if(!cc){col.set(c,1);st.push([c,0]);continue}if(cc!==1)continue;let i0=st.findIndex(e=>e[0]===c),mi=st.length-1,mw=EW.get(b).get(c);
     for(let i=i0;i<st.length-1;i++){const x=EW.get(st[i][0]).get(st[i+1][0]);if(x<mw){mw=x;mi=i}}
     if(mi===st.length-1){del(b,c);continue}del(st[mi][0],st[mi+1][0]);while(st.length>mi+1)col.delete(st.pop()[0])}}}
  for(const b of N)if(b.fr)b.fr=b.fr.filter(c=>has(b,c));
  // push each building in front of everything that must be drawn before it, in topological order
  {const ind=new Map();for(const b of N)for(const c of b.fr||[])ind.set(c,(ind.get(c)||0)+1);const q=[...N].filter(b=>!ind.get(b));
   for(let i=0;i<q.length;i++){const b=q[i];for(const c of b.fr||[]){if(c.dp<=b.dp)c.dp=b.dp+.01;const n=ind.get(c)-1;ind.set(c,n);if(!n)q.push(c)}}}
  // the second pass of a wrapping building: its rendering again, clipped to the screen band where its front part covers the wrapped building and what stands on it
  WR.sort((p,q)=>(p[0].z0||0)-(q[0].z0||0)||p[0].dp-q[0].dp);const nA=new Map();
  for(const [W,A,D] of WR){if(!has(W,A))continue;const o0=Math.max(A.a0,W.a0),o1=Math.min(A.a1,W.a1),hT=Math.max(A.h,...D.map(t=>t.h)),U=[];for(let u=o0;u<o1;u+=1.5)U.push(u);for(const b of[A,W])for(const d of b.pts)for(let i=0;i<d.length;i+=2){const u=CB*d[i]+SB*d[i+1];if(u>o0&&u<o1)U.push(u-.03,u+.03)}U.push(o1);U.sort((x,y)=>x-y);
   const S=[];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const u of U){const sa=span(A,u),sw=span(W,u);let t=null,q=null;if(sa.length){const la=sa[0][0],ha=sa[sa.length-1][1],f=sw.find(s=>s[0]>=ha-.5);if(f){q=ha-(A.z0||0)*KH;t=Math.max(f[0]-W.h*KH,la-hT*KH);if(t>=q)t=q=null}}
    S.push([u,t,q]);if(t!==null)for(const e of[t,q]){const x=CB*u-SB*e,y=SB*u+CB*e;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}
   if(x0>x1)continue;const k=(nA.get(A)||0)+1;nA.set(A,k);const DW=[],sw=[W];while(sw.length)for(const t of kids.get(sw.pop())||[]){DW.push(t);sw.push(t)}const o={kind:'clip',of:W,stk:[W,...DW.sort((p,q)=>p.dp-q.dp)],smp:S,cps:new Map(),h:W.h,sz:W.sz,dp:Math.max(A.dp,...D.map(t=>t.dp))+k*1e-5,bx0:x0-9,bx1:x1+9,by0:y0-9,by1:y1+9,fr:W.fr};A.fr.push(o);for(const t of D)t.fr.push(o);M.bld.push(o)}}
 // parts that take their own place in the draw order (order 2 in term.tcp / term.t2p: the skybridges to the terminals, their stair towers and
 // piers): the front-most point of the footprint. A bridge also comes after the road decks it crosses, since traffic on them passes under it
 // (the deck keeps it in k.ovr: a deck put back over a vehicle is drawn whole, so its bridges have to be put back after it), and a stair tower
 // after the bridge that leaves it (the tower stands in front of the bridge's end)
 {const own=M.bld.filter(b=>b.own),D=M.bld.filter(b=>b.kind==='deck');
  const pd=(p,a,b)=>{const vx=b[0]-a[0],vy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*vx+(p[1]-a[1])*vy)/(vx*vx+vy*vy||1)));return Math.hypot(p[0]-a[0]-vx*t,p[1]-a[1]-vy*t)},
   o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]),sd=(a,b,c,d)=>o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0?0:Math.min(pd(a,c,d),pd(b,c,d),pd(c,a,b),pd(d,a,b));
  for(const b of own){let m=-1e18;for(const d of b.pts)for(let j=0;j<d.length;j+=2)m=Math.max(m,depth(d[j],d[j+1]));b.dp=m;if((b.z0||0)<2)continue;
   const d=b.pts[0],E=[];for(let j=0;j+3<d.length;j+=2)E.push([Math.hypot(d[j+2]-d[j],d[j+3]-d[j+1]),(d[j]+d[j+2])/2,(d[j+1]+d[j+3])/2]);E.sort((p,q)=>p[0]-q[0]);if(E.length<4)continue;
   const a=[E[0][1],E[0][2]],c=[E[1][1],E[1][2]],hw=E[0][0]/2;
   for(const k of D){if(k.x1<b.bx0-20||k.x0>b.bx1+20||k.y1<b.by0-20||k.y0>b.by1+20)continue;for(let j=0;j+3<k.P.length;j+=2)if(sd(a,c,[k.P[j],k.P[j+1]],[k.P[j+2],k.P[j+3]])<hw+k.w/2+.5){b.dp=Math.max(b.dp,k.dp+1e-3);(k.ovr||(k.ovr=[])).push(b);break}}}
  for(const t of own)if(!(t.z0>2)&&t.h>12&&t.sz>5)for(const b of own)if(b.z0>2&&b.bx0<t.bx1&&b.bx1>t.bx0&&b.by0<t.by1&&b.by1>t.by0)t.dp=Math.max(t.dp,b.dp+1e-4)}
 // Terminal 2 Transport Centre: its parts follow the ground storey; glass walls get mullions every 3 m (laid out along and across the centre line,
 // so they line up from one storey to the next) and a transom at each storey's top
 {const A=M.bld.find(b=>b.kind==='t2c');if(A){A.wc=T2G;const a=M.t2f?M.t2f.a:[1,0];for(const b of M.bld){if(b.t2i)b.dp=A.dp+b.t2i*1e-7;if(b!==A&&b.kind!=='t2g')continue;
   const q=b.mul=new Path2D(),z0=b.z0||0,bx0=UP[0]*z0,by0=UP[1]*z0,tx=UP[0]*b.h,ty=UP[1]*b.h;for(const d of b.pts){let ar=0;for(let i=0;i<d.length-2;i+=2)ar+=d[i]*d[i+3]-d[i+2]*d[i+1];const sg=ar>0?1:-1;
    for(let i=0;i<d.length-2;i+=2){const px=d[i],py=d[i+1],ex=d[i+2]-px,ey=d[i+3]-py,el=Math.hypot(ex,ey);if(el<.3||(sg*ey*CAM[0]-sg*ex*CAM[1])/el<=0)continue;
     const al=Math.abs(ex*a[0]+ey*a[1])>Math.abs(ex*a[1]-ey*a[0]),c0=al?px*a[0]+py*a[1]:px*a[1]-py*a[0],c1=c0+(al?ex*a[0]+ey*a[1]:ex*a[1]-ey*a[0]);
     for(let c=Math.ceil(Math.min(c0,c1)/3)*3;c<Math.max(c0,c1);c+=3){const t=(c-c0)/(c1-c0),x=px+ex*t,y=py+ey*t;q.moveTo(x+bx0,y+by0);q.lineTo(x+tx,y+ty)}
     q.moveTo(px+tx,py+ty);q.lineTo(px+ex+tx,py+ey+ty)}}}}}
 if(TOWER)M.bld.push(TOWER);M.bld.sort((a,b)=>a.dp-b.dp);
 // far from the airport (beyond 6.5 km: the new town to the east, the mainland, the port) ordinary buildings are drawn plainly
 for(const b of M.bld)if(b.pts&&b.walls&&b.p&&!b.layer&&b.kind!=='clip'&&b.kind!=='dmt'&&Math.hypot((b.bx0+b.bx1)/2-400,(b.by0+b.by1)/2-560)>6500)b.far=1;
 // spatial grid for occlusion of aircraft and vehicles: tall buildings by 250 m cell (bx0..by1 already span the footprint and the roof)
 M.grid=new Map();for(const b of M.bld){if(b.h<8&&b.kind!=='t1')continue;b.tall=1;for(let gx=Math.floor(b.bx0/250);gx<=Math.floor(b.bx1/250);gx++)for(let gy=Math.floor(b.by0/250);gy<=Math.floor(b.by1/250);gy++){const k=gx*4096+gy;if(!M.grid.has(k))M.grid.set(k,[]);M.grid.get(k).push(b)}}
 // forests: trees are generated lazily per polygon
 M.forest=[...(M.cover.fo||[]),...(M.cover.lf||[])];
 const main=new Uint8Array(G.x.length),st=[RW[0].ids[0]];main[st[0]]=1;while(st.length){const u=st.pop();for(const [v] of G.adj[u])if(!main[v]){main[v]=1;st.push(v)}}G.main=main;
 gates=D.gates.map(g=>({...g,node:nearNode(g.x,g.y),occ:null,res:null}));
 // stands on the cargo, maintenance and remote aprons: the map gives the stop point at the end of each lead-in line. The lead-in is walked back
 // to where it leaves the taxilane (node); aircraft taxi in along it and are pushed back along it. These stands have no jet bridge and no real number.
 {const KN={c:'화물계류장',m:'정비계류장',r:'원격주기장'},SH={c:'화물',m:'정비',r:'원격'},cnt={c:0,m:0,r:0};
  for(const [sx,sy,hd,k] of D.stands||[]){const n0=G.key.get(Math.round(sx*10)+','+Math.round(sy*10));if(n0==null||!G.main[n0]||G.adj[n0].length!==1)continue;
   const lead=[[sx,sy]];let u=n0,pv=-1,len=0;while(G.adj[u].length===(pv<0?1:2)&&len<420){const nx=G.adj[u].find(([v])=>v!==pv)[0];len+=Math.hypot(G.x[nx]-G.x[u],G.y[nx]-G.y[u]);pv=u;u=nx;lead.unshift([G.x[u],G.y[u]])}
   if(u===n0||G.adj[u].length<3)continue;const a=hd*Math.PI/180;
   gates.push({id:SH[k]+' '+(++cnt[k]),area:KN[k],x:sx-Math.sin(a)*24,y:sy-Math.cos(a)*24,sx,sy,hdg:hd,jb:0,rem:k,lead,node:u,occ:null,res:null})}}
 // a stand whose lead-in crosses a mapped grass strip gets that strip paved (drawn as apron and added to the movement area)
 {const P=new Path2D(),{m,W,H,ox,oy,C}=PAVE;let n=0;for(const g of gates){if(g.node<0||g.rem)continue;const nx=G.x[g.node],ny=G.y[g.node];if(offPave(g.x,g.y,nx,ny)<.02)continue;P.moveTo(g.x,-g.y);P.lineTo(nx,-ny);n++;
   const L=Math.hypot(nx-g.x,ny-g.y),R=Math.ceil(22/C);for(let t=0;t<=L;t+=2){const x=g.x+(nx-g.x)*t/L,y=-(g.y+(ny-g.y)*t/L),ci=Math.floor((x-ox)/C),cj=Math.floor((y-oy)/C);for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++)if(i*i+j*j<=R*R){const I=ci+i,J=cj+j;if(I>=0&&J>=0&&I<W&&J<H)m[J*W+I]=1}}}M.lead=P;M.leadN=n}
 {const TK={t1:1,t1v:1,t2:1,t2v:1,cc:1,ccv:1,tc:1,tcb:1};for(const g of gates){if(g.rem)continue;const fx=g.gx,fy=-g.gy,BS=M.bld.filter(b=>TK[b.kind]&&b.bx0<fx+15&&b.bx1>fx-15&&b.by0<fy+15&&b.by1>fy-15);if(!BS.length)continue;const behind=depth(g.x,-g.y)<depth(fx,fy);g.dpo=behind?Math.min(...BS.map(b=>b.dp))-.02:Math.max(...BS.map(b=>b.dp))+.02;
  // on the far side of a terminal its roof hides a strip of apron next to the wall; measure how far it reaches so long aircraft park clear of it
  g.D=Math.hypot(g.x-g.gx,g.y-g.gy);if(!behind)continue;const BW=M.bld.filter(b=>TK[b.kind]&&b.bx0<fx+90&&b.bx1>fx-90&&b.by0<fy+90&&b.by1>fy-90),a=g.hdg*Math.PI/180,ux=Math.sin(a),uy=-Math.cos(a);let r=0;
  for(let d=0;d<=40;d+=1){const x=fx-ux*d+UP[0]*4.5,y=fy-uy*d+UP[1]*4.5;if(BW.some(b=>PIP.isPointInPath(b.roof,x,y)||b.walls.some(w=>PIP.isPointInPath(w,x,y))))r=d}g.reach=r}}
 for(const g of gates){g.blk=gates.filter(o=>o!==g&&Math.hypot(o.x-g.x,o.y-g.y)<44);g.nar=gates.some(o=>o!==g&&Math.hypot(o.x-g.x,o.y-g.y)<66)}}
function treesOf(f){if(f.trees)return f.trees;const out=[],SP=11;let s=Math.floor(Math.abs(f.x0*7+f.y0*3))%2147483646+1;const r=()=>(s=s*16807%2147483647)/2147483647;
 const E=[];for(const d of f.pts)for(let i=0;i<d.length-2;i+=2)E.push(d[i],d[i+1],d[i+2],d[i+3]);
 for(let y=f.y0+SP/2;y<f.y1;y+=SP){const xs=[];for(let i=0;i<E.length;i+=4){const ay=E[i+1],by=E[i+3];if((ay>y)!==(by>y))xs.push(E[i]+(y-ay)*(E[i+2]-E[i])/(by-ay))}xs.sort((a,b)=>a-b);
  for(let k=0;k+1<xs.length;k+=2)for(let x=xs[k]+r()*SP;x<xs[k+1];x+=SP*(.7+r()*.6)){const yy=y+(r()-.5)*SP*.9;if(r()<.1)continue;out.push([x,yy,6+r()*5,Math.floor(r()*TREE_N),depth(x,yy)])}}
 out.sort((a,b)=>a[4]-b[4]);return f.trees=out}
// ---- simulation on the real taxiway network ----
const alKeys=Object.keys(AL).filter(k=>!(MERGED&&k==='AAR'));
const isWide=t=>/^(B77|B78|B74|A33|A35|A38|B76|B772)/.test(t||'');
// freighters use the cargo aprons, aircraft in maintenance belong to the home carriers, passenger gates get no all-cargo airline
const CGO={KAL:MERGED?['B748','B77L','B744','B763']:['B748','B77L'],AAR:['B744','B763'],FDX:['B77L','B763'],UPS:['B748','B763'],PAC:['B748','B77L'],AIH:['B763','B738'],HYT:['B752','B763']},cgKeys=Object.keys(CGO).filter(k=>!(MERGED&&k==='AAR')),paxKeys=alKeys.filter(k=>!/^(FDX|UPS|PAC|AIH|HYT)$/.test(k));
const isCgo=p=>!!p.cgo||/^(FDX|UPS|PAC|AIH|HYT|GTI|CLX|CKS|ABW|NCA|CKK|CAO|SQC|BOX|GEC|ABD|CJT|MSX|SOO|AZG|TAY|BCS)/.test(p.cs||'');
function mkFlight(nar,kind){const cg=kind==='c',k=cg?pick(cgKeys):kind==='m'?pick(MERGED?['KAL','KAL','KAL','KAL','JNA','JJA','TWB']:['KAL','KAL','AAR','AAR','JNA','JJA','TWB']):pick(paxKeys),a=AL[k];let ty=cg?pick(CGO[k]):pick(a[6]);if(nar&&isWide(ty))ty=pick((cg?CGO[k]:a[6]).filter(t=>!isWide(t)).concat(cg?['B738']:['A321','B738']));return{cs:k+(100+Math.floor(rnd()*8800)),al:k,t:ty,reg:'HL'+(7000+Math.floor(rnd()*999)),liv:1,org:dstOf(k),dst:'ICN',cgo:cg?1:0}}
const gFree=g=>!g.occ&&!g.res&&g.blk.every(o=>!o.occ&&!o.res);
function freeGate(){const f=gates.filter(g=>gFree(g)&&g.rem!=='m');return f.length?pick(f):null}
// where an aircraft stops at a gate: the stand, moved back along the lead-in line when its nose would sit under the terminal roof
const PIP=document.createElement('canvas').getContext('2d');
function standOf(g,p){const L=p&&typeof MODEL!=='undefined'?MODEL[typeKey(p.t||'')].L:40;if(g.rem){const o=Math.min(36,.38*L),a=g.hdg*Math.PI/180;return[g.sx-Math.sin(a)*o,g.sy-Math.cos(a)*o]}// nose wheel on the stop point
 const off=g.reach!=null?Math.min(30,Math.max(0,g.reach+3+L/2-g.D)):0,a=g.hdg*Math.PI/180;return[g.x-Math.sin(a)*off,g.y-Math.cos(a)*off]}
function park(p,g){const [sx,sy]=standOf(g,p);Object.assign(p,{x:sx,y:sy,alt:0,gs:0,trk:g.hdg,ph:'park',gate:g.id,path:null,vr:0,roll:0,landed:0,pk:Date.now()});g.occ=p.id;g.res=null}
const PT=(x,y,alt,spd,ph,rev)=>({x,y,alt,spd,ph,rev});
// the last metres into a stand: along the lead-in line where the stand has one, then to the stop position
const inDir=(g,so)=>g.rem?unit(g.lead[1][0]-g.lead[0][0],g.lead[1][1]-g.lead[0][1]):unit(so[0]-G.x[g.node],so[1]-G.y[g.node]);
function intoStand(pts,g,so){if(g.rem){const a=g.hdg*Math.PI/180,hx=Math.sin(a),hy=Math.cos(a);for(const q of g.lead.slice(1))if((so[0]-q[0])*hx+(so[1]-q[1])*hy>3)pts.push(PT(q[0],q[1],0,12,'taxi'))}pts.push(PT(so[0],so[1],0,5,'taxi'))}
function rwyUse(r){const wd=(typeof eff==='function'?eff().wdir:null)??315,fwd=Math.cos((wd-r.brg)*Math.PI/180)>=0;return fwd?{thr:r.a,end:r.b,ids:r.ids,brg:r.brg}:{thr:r.b,end:r.a,ids:[...r.ids].reverse(),brg:(r.brg+180)%360}}
const byRef=s=>RW.find(r=>r.ref===s)||RW[0];
function arrival(prog){const g=freeGate();if(!g||g.node<0)return;const f=mkFlight(g.nar,g.rem),r=rwyUse(byRef(rnd()<.5?'15L/33R':'16R/34L')),ux=(r.end[0]-r.thr[0]),uy=(r.end[1]-r.thr[1]),L=Math.hypot(ux,uy),dx=ux/L,dy=uy/L;
 const cand=[];for(const id of r.ids){const d=(G.x[id]-r.thr[0])*dx+(G.y[id]-r.thr[1])*dy;if(d<1500||d>2900)continue;for(const [v] of G.adj[id]){if(G.rw[v])continue;const ex=G.x[v]-G.x[id],ey=G.y[v]-G.y[id],el=Math.hypot(ex,ey)||1;if((ex*dx+ey*dy)/el>.25)cand.push([id,v])}}
 let ex=cand.length?pick(cand):null;if(!ex){const id=r.ids[Math.floor(r.ids.length*.7)];ex=[id,id]}
 const so=standOf(g,f),rt=route(ex[1],g.node,unit(G.x[ex[1]]-G.x[ex[0]],G.y[ex[1]]-G.y[ex[0]]),inDir(g,so));if(!rt)return;g.res=1;
 const bo=brg('ICN',f.org)+(rnd()-.5)*.3,fx=r.thr[0]-dx*18000,fy=r.thr[1]-dy*18000,ix=Math.sin(bo),iy=Math.cos(bo);
 const sx=fx+ix*42000,sy=fy+iy*42000,pts=[...along(dubins(sx,sy,Math.atan2(fx-sx,fy-sy)*180/Math.PI,fx,fy,r.brg,turnR(190)),11000,270,3200,180,'arr'),PT(r.thr[0],r.thr[1],50,140,'arr'),PT(r.thr[0]+dx*400,r.thr[1]+dy*400,0,132,'taxi'),PT(G.x[ex[0]],G.y[ex[0]],0,34,'taxi')];
 for(const n of rt)pts.push(PT(G.x[n],G.y[n],0,20,'taxi'));intoStand(pts,g,so);
 const p={id:'s'+f.cs,...f,gate:null,dest:g,path:mkPath(pts),trail:[]};set(p);planes.set(p.id,p);if(prog)adv(p,prog)}
// pushback: tail first on a curve from the stand onto the taxilane, so the nose ends up pointing the way out; then the tug lets go
function pushPts(p,g,rt){const N=g.node,S=[p.x,p.y],out=[];let k=1;while(k<rt.length-1&&Math.hypot(G.x[rt[k]]-G.x[N],G.y[rt[k]]-G.y[N])<15)k++;
 const u=rt.length>1?unit(G.x[rt[k]]-G.x[N],G.y[rt[k]]-G.y[N]):null;let P=[G.x[N],G.y[N]];
 if(u){const Lp=22+(typeof MODEL!=='undefined'?MODEL[typeKey(p.t||'')].L:40)*.35;let a=N,dir=[-u[0],-u[1]],left=Lp,pos=null;
  while(left>0){let best=-1,bc=.75;for(const [v] of G.adj[a]){if(G.rw[v])continue;const d=unit(G.x[v]-G.x[a],G.y[v]-G.y[a]);if(!d)continue;const c=d[0]*dir[0]+d[1]*dir[1];if(c>bc){bc=c;best=v}}
   if(best<0){pos=null;break}const L=Math.hypot(G.x[best]-G.x[a],G.y[best]-G.y[a]);if(L>=left){pos=[G.x[a]+(G.x[best]-G.x[a])*left/L,G.y[a]+(G.y[best]-G.y[a])*left/L];left=0}else{left-=L;dir=unit(G.x[best]-G.x[a],G.y[best]-G.y[a]);a=best;pos=[G.x[a],G.y[a]]}}
  if(pos&&offPave(pos[0],pos[1],G.x[N],G.y[N])<.05&&offPave(S[0],S[1],pos[0],pos[1])<.1)P=pos}
 const n=10;for(let i=0;i<n;i++){const t=i/n,a=(1-t)*(1-t),b=2*(1-t)*t,c=t*t;out.push(PT(a*S[0]+b*G.x[N]+c*P[0],a*S[1]+b*G.y[N]+c*P[1],0,3,'taxi',1))}
 const e=PT(P[0],P[1],0,4,'taxi');e.w=12;out.push(e);if(Math.hypot(P[0]-G.x[N],P[1]-G.y[N])>1)out.push(PT(G.x[N],G.y[N],0,10,'taxi'));return out}
// pushback from a stand with a lead-in line: tail first back along the line and on round one of the curves that join the taxilane
// (the one that leaves the shorter way to the runway), so the nose ends up pointing the way out
function pushRem(p,g,en,end){const N=g.node,L0=g.lead,a=g.hdg*Math.PI/180,hx=Math.sin(a),hy=Math.cos(a),back=[];
 for(let i=L0.length-1;i>=1;i--){const q=L0[i];if((p.x-q[0])*hx+(p.y-q[1])*hy>3)back.push(q)}back.push(L0[0]);
 const din=unit(G.x[N]-L0[1][0],G.y[N]-L0[1][1]);let best=null;
 for(const [v0] of G.adj[N]){const d0=unit(G.x[v0]-G.x[N],G.y[v0]-G.y[N]);if(!d0||G.rw[v0]||d0[0]*din[0]+d0[1]*din[1]<.2)continue;
  const br=[];let u=N,v=v0,len=0,ok=true;for(let n=0;n<80;n++){br.push([G.x[v],G.y[v]]);len+=Math.hypot(G.x[v]-G.x[u],G.y[v]-G.y[u]);if(len>150)break;
   let w=-1;if(G.adj[v].length===2)w=G.adj[v].find(([q])=>q!==u)[0];else if(len<45){const d=unit(G.x[v]-G.x[u],G.y[v]-G.y[u]);let bc=.8;for(const [q] of G.adj[v]){if(q===u||G.rw[q])continue;const o=unit(G.x[q]-G.x[v],G.y[q]-G.y[v]);if(o&&o[0]*d[0]+o[1]*d[1]>bc){bc=o[0]*d[0]+o[1]*d[1];w=q}}}
   if(w<0)break;u=v;v=w}
  if(len<30)continue;const rt=route(v,en,unit(G.x[u]-G.x[v],G.y[u]-G.y[v]),end);if(!rt)continue;let c=len;for(let i=1;i<rt.length;i++)c+=Math.hypot(G.x[rt[i]]-G.x[rt[i-1]],G.y[rt[i]]-G.y[rt[i-1]]);if(!best||c<best.c)best={c,br,rt}}
 if(!best)return null;const pts=[PT(p.x,p.y,0,3,'taxi',1)];for(const q of[...back,...best.br])pts.push(PT(q[0],q[1],0,3,'taxi',1));const e=pts[pts.length-1];e.rev=0;e.spd=4;e.w=12;return{pts,rt:best.rt}}
// after take-off: on along the runway heading, then a 25° bank turn onto the course to the far point
function climbOut(x,y,h,x1,y1){return along(turnTo(x,y,h,x1,y1,turnR(230)),4200,215,17000,300,'dep')}
function departure(prog){const pkd=gates.filter(x=>x.occ&&x.node>=0&&x.rem!=='m'&&planes.get(x.occ)&&planes.get(x.occ).ph==='park'),old=pkd.filter(x=>!(Date.now()-(planes.get(x.occ).inT||0)<25*60e3)),g=pick(old);if(!g)return;const p=planes.get(g.occ);
 const r=rwyUse(byRef(rnd()<.5?'15R/33L':'16L/34R')),ux=r.end[0]-r.thr[0],uy=r.end[1]-r.thr[1],L=Math.hypot(ux,uy),dx=ux/L,dy=uy/L;
 let en=r.ids[0];for(const id of r.ids){const d=(G.x[id]-r.thr[0])*dx+(G.y[id]-r.thr[1])*dy;if(d<350&&G.adj[id].some(([v])=>!G.rw[v])){en=id;break}}
 let rt,pts;if(g.rem){const r=pushRem(p,g,en,[dx,dy]);if(!r)return;rt=r.rt;pts=r.pts}else{rt=route(g.node,en,null,[dx,dy]);if(!rt)return;pts=pushPts(p,g,rt)}g.occ=null;
 for(const n of rt.slice(1))pts.push(PT(G.x[n],G.y[n],0,20,'taxi'));
 p.org='ICN';p.dst=dstOf(p.al);const b=brg('ICN',p.dst)+(rnd()-.5)*.2,e0x=G.x[en],e0y=G.y[en];pts[pts.length-1].spd=6;pts[pts.length-1].ph='dep';
 pts.push(PT(e0x+dx*2300,e0y+dy*2300,0,160,'dep'),...climbOut(r.end[0]+dx*7000,r.end[1]+dy*7000,r.brg,Math.sin(b)*75000,Math.cos(b)*75000));
 Object.assign(p,{gate:null,path:mkPath(pts),trail:[]});set(p);if(prog)adv(p,prog)}
function cruiser(prog){const f=mkFlight(),pr=pick(OVER),rv=rnd()<.5;f.org=pr[rv?1:0];f.dst=pr[rv?0:1];const a=Math.PI/2-brg(f.org,f.dst),o=(rnd()-.5)*50000,c=[Math.cos(a),Math.sin(a)],n=[-c[1],c[0]],alt=31000+Math.floor(rnd()*8)*1000;
 const pts=[PT(-c[0]*70000+n[0]*o,-c[1]*70000+n[1]*o,alt,460,'cru'),PT(c[0]*70000+n[0]*o,c[1]*70000+n[1]*o,alt,460,'cru')];
 const p={id:'s'+f.cs,...f,path:{pts,i:0,d:0},trail:[]};if(!isWide(p.t))p.t='B77W';set(p);planes.set(p.id,p);if(prog)adv(p,prog)}
function set(p,dt){const q=p.path,a=q.pts[q.i],b=q.pts[q.i+1]||a,L=Math.hypot(b.x-a.x,b.y-a.y)||1,f=Math.min(q.d/L,1);
 p.x=a.x+(b.x-a.x)*f;p.y=a.y+(b.y-a.y)*f;p.alt=Math.round(a.alt+(b.alt-a.alt)*f);p.gs=Math.round(a.spd+(b.spd-a.spd)*f);
 // heading follows the (rounded) path; it turns at most 5°/s in the air and 45°/s on the ground, so it never snaps round
 if(L>.5){const want=(Math.atan2(b.x-a.x,b.y-a.y)*180/Math.PI+(a.rev?180:0)+360)%360;if(p.trk==null||dt==null)p.trk=want;else{const df=((want-p.trk+540)%360)-180,lim=(p.alt>0?5:45)*dt;p.trk=(p.trk+Math.max(-lim,Math.min(lim,df))+360)%360}}
 p.ph=a.ph;p.vr=b.alt>a.alt?1800:b.alt<a.alt?-900:0}
// moves an aircraft m metres along its path; a point with w makes it wait there w seconds (tug disconnect after a pushback)
function adv(p,m,dt){const q=p.path;if(p.wt>0){p.wt-=dt!=null?dt:m/(Math.max(p.gs,3)*KT);if(p.wt>0)return;m=0}
 while(m>0&&q.i<q.pts.length-1){const a=q.pts[q.i],b=q.pts[q.i+1],L=Math.hypot(b.x-a.x,b.y-a.y),r=L-q.d;if(m<r){q.d+=m;m=0}else{m-=r;q.i++;q.d=0;const c=q.pts[q.i];if(c.w&&!c.wd&&q.i<q.pts.length-1){c.wd=1;p.wt=c.w;m=0}}}
 if(q.i>=q.pts.length-1){if(p.catch){p.path=null;p.catch=0;if(p.gh)catchUp(p,{x:p.x,y:p.y,trk:p.trk,alt:0});return}if(p.dest){park(p,p.dest);p.dest=null;p.inT=Date.now()}else if(p.hold)Object.assign(p,{alt:0,gs:0,ph:'park',gate:null,path:null,vr:0,hold:0,roll:0,landed:0,pk:Date.now()});else planes.delete(p.id);return}set(p,dt)}
function simStep(dt){for(const p of[...planes.values()]){if(!p.path)continue;adv(p,Math.max(p.gs,3)*KT*dt,dt)}
 simNext.arr-=dt;simNext.dep-=dt;if(simNext.arr<=0){arrival(0);simNext.arr=45+rnd()*35}if(simNext.dep<=0){departure(0);simNext.dep=50+rnd()*35}
 if([...planes.values()].filter(p=>p.ph==='cru').length<6)cruiser(0)}
// ---- live motion between reports ----
// Height above the field: geometric (GNSS) height minus the geoid (~26 m here) and the field elevation (23 ft), else
// barometric height corrected with the sea-level pressure (standard 1013.25 hPa reads low on a high-pressure day).
const ELEV=23,GEOID=85;
function aglOf(a){if(a.alt_baro==='ground')return 0;const g=a.ag??a.alt_geom;if(g!=null&&isFinite(+g))return Math.max(0,+g-GEOID-ELEV);
 const b=+a.alt_baro;if(!isFinite(b))return 0;const q=typeof wx!=='undefined'&&wx.ok&&wx.qnh>900?wx.qnh:1013.25;return Math.max(0,b+(q-1013.25)*27.3-ELEV)}
// the runway an aircraft is lined up with (within a corridor that narrows towards the runway), in its direction of travel
const TD=350,GS3=.0524*3.281;
function rwyOf(p){if(p.alt>2500)return null;const tr=(p.trk||0)*Math.PI/180,sx=Math.sin(tr),sy=Math.cos(tr);let best=null;
 for(const rw of RW)for(const [a,b] of[[rw.a,rw.b],[rw.b,rw.a]]){const ux=b[0]-a[0],uy=b[1]-a[1],L=Math.hypot(ux,uy),dx=ux/L,dy=uy/L;if(sx*dx+sy*dy<.9)continue;
  const s=(p.x-a[0])*dx+(p.y-a[1])*dy,o=(p.x-a[0])*dy-(p.y-a[1])*dx;if(s<-16000||s>L+6000)continue;const lim=p.alt>0?Math.max(90,Math.min(450,-s*.04)):40;
  if(Math.abs(o)>lim)continue;if(!best||Math.abs(o)<Math.abs(best.o))best={a,b,rw,dx,dy,L,s,o,brg:(Math.atan2(dx,dy)*180/Math.PI+360)%360}}return best}
// one step of motion: lined-up arrivals follow the centre line down a 3° path, touch down 350 m in and roll out;
// a take-off roll speeds up along the centre line and lifts off; anything else keeps its track and vertical rate
function drStep(p,dt){const c=rwyOf(p),v=(p.gs||0)*KT*dt;
 const put=(s,o)=>{p.x=c.a[0]+c.dx*s+c.dy*o;p.y=c.a[1]+c.dy*s-c.dx*o;p.trk=c.brg};
 if(c&&p.alt>0&&p.ph!=='dep'&&(p.vr<-150||p.ph==='arr'||c.s<0&&p.vr<150)){const s=c.s+v,o=c.o*Math.max(0,1-dt/6);put(s,o);
  if(s>=TD){p.alt=0;p.ph='taxi';p.roll=1;p.landed=1;p.vr=0}else{const gl=(TD-s)*GS3,tg=Math.abs(p.alt-gl)<700?gl:Math.min(p.alt,gl);p.alt=Math.max(1,p.alt+(tg-p.alt)*Math.min(1,dt/3));p.ph='arr'}return}
 if(c&&!p.alt&&p.roll){const s=c.s+v;put(s,c.o*Math.max(0,1-dt/2));p.gs=Math.max(26,p.gs-2.6*dt);if(p.gs<=30||s>c.L-250){p.roll=0;p.gs=24;p.t0=0}return}
 if(c&&!p.alt&&p.gs>40){const s=c.s+v;put(s,c.o*Math.max(0,1-dt/2));p.gs=Math.min(165,p.gs+3*dt);p.ph='dep';if(p.gs>=150){p.alt=1;p.vr=Math.max(p.vr||0,1800)}return}
 if(!p.alt)return;// on the ground an aircraft moves only along taxi routes (cont), never straight across grass
 if(p.tr){p.trk=(p.trk+p.tr*dt+360)%360;p.tr*=Math.exp(-dt/14)}// a turn seen between reports carries on, easing off
 const r=(p.trk||0)*Math.PI/180;p.x+=Math.sin(r)*v;p.y+=Math.cos(r)*v;
 if(p.alt>0&&p.vr){const na=p.alt+p.vr*dt/60;p.alt=Math.max(p.vr<0?Math.min(p.alt,500):1,na)}}
// ---- live aircraft between reports ----
// The ghost carries the last report on: in the air by dead reckoning (with the turn seen between reports) and runway capture,
// on the ground along the taxi line it is on, taking the straightest way at junctions and stopping where that is unclear.
// The aircraft on screen chases the ghost: it steers towards a point ahead of it with a limited turn rate and changes speed
// to close the gap, but never moves backwards; it waits instead when it is ahead.
function ghostOf(p){const Q={x:p.x,y:p.y,alt:p.alt,trk:p.trk,gs:p.alt>0?Math.max(p.gs||0,120):p.gs,vr:p.vr,ph:p.ph,roll:p.roll,landed:p.landed,tr:p.tr||0,t0:p.t0,mv:0,e:null,left:0};if(!Q.alt&&!Q.roll&&Q.gs>=3&&Q.gs<=40)gMatch(Q);return Q}
function gMatch(Q){const E=gEdges(),h=hv(Q.trk),i0=Math.floor(Q.x/40),j0=Math.floor(Q.y/40);let best=null,bd=48;
 for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++)for(const k of E.grid.get(i+','+j)||[]){const a=E.fr[k],b=E.to[k],c=E.dx[k]*h[0]+E.dy[k]*h[1];if(Math.abs(c)<.7)continue;
  const L=Math.hypot(G.x[b]-G.x[a],G.y[b]-G.y[a]),t=Math.max(0,Math.min(L,(Q.x-G.x[a])*E.dx[k]+(Q.y-G.y[a])*E.dy[k])),px=G.x[a]+E.dx[k]*t,py=G.y[a]+E.dy[k]*t,d=Math.hypot(Q.x-px,Q.y-py)+(1-Math.abs(c))*20;
  if(d<bd){bd=d;best=c>0?[a,b,px,py]:[b,a,px,py]}}
 if(best){Q.e=[best[0],best[1]];Q.x=best[2];Q.y=best[3]}}
function gWalk(Q,d){let n=0;while(d>1e-3&&Q.e&&n++<50){const [u,v]=Q.e,rx=G.x[v]-Q.x,ry=G.y[v]-Q.y,r=Math.hypot(rx,ry);
  if(d<r){Q.x+=rx/r*d;Q.y+=ry/r*d;Q.trk=(Math.atan2(rx,ry)*180/Math.PI+360)%360;return}
  Q.x=G.x[v];Q.y=G.y[v];d-=r;const din=unit(G.x[v]-G.x[u],G.y[v]-G.y[u]);let w=-1,bc=.15; // straightest way on; only a near-reversal stops it
  if(din)for(const [q] of G.adj[v]){if(q===u)continue;const o=unit(G.x[q]-G.x[v],G.y[q]-G.y[v]);if(!o)continue;const c=o[0]*din[0]+o[1]*din[1];if(c>bc){bc=c;w=q}}
  Q.e=w>=0?[v,w]:null}}
function ghostStep(p,Q,dt){const x=Q.x,y=Q.y;if(Q.alt>0||Q.roll||Q.gs>40)drStep(Q,dt);
 Q.mv=Math.hypot(Q.x-x,Q.y-y)/Math.max(dt,1e-3);if(Q.t0===0)p.t0=0}
// a taxiing aircraft shown well behind its new report catches up along the taxi lines (a little faster), instead of jumping there
function catchUp(p,o){const Q=p.gh;if(o.alt>0||p.alt>0||p.roll||p.ph!=='taxi')return false;const dx=Q.x-o.x,dy=Q.y-o.y,D=Math.hypot(dx,dy),h=hv(o.trk);if(D<8||dx*h[0]+dy*h[1]<0)return false;
 const len=a=>{let L=0;for(let i=1;i<a.length;i++)L+=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);return L};let line=null;
 // along the taxi lines when that is not a detour; else on a smooth curve across the apron if it stays on pavement; else a jump
 const sn=startNode(o.x,o.y,o.trk),tgt=Q.e?Q.e[0]:nearNode(Q.x,Q.y,hv(Q.trk));if(sn.n>=0&&tgt>=0){const rt=route(sn.n,tgt,sn.h0,Q.e?unit(G.x[Q.e[1]]-G.x[Q.e[0]],G.y[Q.e[1]]-G.y[Q.e[0]]):hv(Q.trk));if(rt){const a=[[o.x,o.y]];if(sn.at&&Math.hypot(sn.at[0]-o.x,sn.at[1]-o.y)>2)a.push(sn.at);for(const n of rt)a.push([G.x[n],G.y[n]]);a.push([Q.x,Q.y]);if(len(a)<=1.6*D+100)line=a}}
 if(!line){const a=dubins(o.x,o.y,o.trk,Q.x,Q.y,Q.trk,30);let off=0;for(let i=1;i<a.length;i++)off=Math.max(off,offPave(a[i-1][0],a[i-1][1],a[i][0],a[i][1]));if(off<.05&&len(a)<=1.6*D+100)line=a}
 if(!line)return false;
 // speed so that it arrives about when the next report is due (the time between this aircraft's reports)
 const v=Math.max(2,Math.min(20,len(line)/Math.max(8,Math.min(40,p.rI||25))))/KT;p.path=mkPath(line.map(q=>PT(q[0],q[1],0,v,'taxi')));p.catch=1;return true}
function chase(p,Q,dt){const air=Q.alt>0||p.alt>0,ex=Q.x-p.x,ey=Q.y-p.y,e=Math.hypot(ex,ey);
 Object.assign(p,{gs:Q.gs,vr:Q.vr,ph:Q.ph,roll:Q.roll,landed:Q.landed});
 const rc=(Q.ph==='arr'&&Q.alt>0&&Q.alt<1500)||(!Q.alt&&(Q.roll||Q.gs>40))?rwyOf(Q):null;
 if(rc&&e<3000){// on short final, landing roll and take-off roll the shown aircraft keeps to the runway centre line
  const s0=(p.x-rc.a[0])*rc.dx+(p.y-rc.a[1])*rc.dy,o=(p.x-rc.a[0])*rc.dy-(p.y-rc.a[1])*rc.dx,vg=Q.mv,v=Math.max(vg*.5,Math.min(vg*1.6+10,vg+(rc.s-s0)*.3)),s1=s0+v*dt,o1=o*Math.max(0,1-dt/(Q.alt>0?4:1));
  p.x=rc.a[0]+rc.dx*s1+rc.dy*o1;p.y=rc.a[1]+rc.dy*s1-rc.dx*o1;const df=((rc.brg-p.trk+540)%360)-180,om=(Q.alt>0?5:10)*dt;p.trk=(p.trk+Math.max(-om,Math.min(om,df))+360)%360;p.vd=v;
  p.alt=Q.alt>0?Math.max(1,p.alt+(Q.alt-p.alt)*Math.min(1,dt/2)):p.alt>15?p.alt*(1-Math.min(1,dt/1.2)):0;return}
 if(!air&&e>250&&!Q.roll&&Q.gs<=40&&!(p.cuT>Date.now())&&(p.cuT=Date.now()+3000,catchUp(p,{x:p.x,y:p.y,trk:p.trk,alt:0})))return;
 if(e>(air?16000:Q.roll||Q.gs>40?2500:420)||p.trk==null){p.x=Q.x;p.y=Q.y;p.trk=Q.trk;p.alt=Q.alt;return}
 const vg=Q.mv,gh=hv(Q.trk),la=air?Math.max(700,vg*8):Math.max(12,vg*2.5),tx=Q.x+gh[0]*la,ty=Q.y+gh[1]*la;
 if(air||p.vd>.2||vg>.2){const want=Math.atan2(tx-p.x,ty-p.y)*180/Math.PI,df=((want-p.trk+540)%360)-180,om=air?(e>1500?6:4):Math.min(45,(p.vd||0)/12*57.3);p.trk=(p.trk+Math.max(-om*dt,Math.min(om*dt,df))+360)%360}
 const h=hv(p.trk),al=ex*h[0]+ey*h[1];let v;
 if(!air&&al<-3&&e<120&&Q.gs<6&&Math.abs(ex*h[1]-ey*h[0])<15&&gates.some(g=>Math.abs(g.x-p.x)<110&&Math.abs(g.y-p.y)<110)){const b=Math.min(1.5,-al*.4);p.x-=h[0]*b*dt;p.y-=h[1]*b*dt;p.vd=0;return}// pushback
 if(air)v=Math.max(vg*.65,Math.min(vg*1.5+20,vg+al*.12));else v=Math.max(0,Math.min(Math.max(vg*1.8,14),al>=0?vg+al*.5:vg*Math.max(0,1+al/25)));
 p.vd=v;p.x+=h[0]*v*dt;p.y+=h[1]*v*dt;
 if(!air&&!onPave(p.x,p.y)){const q=paveNear(p.x,p.y,16);if(q){p.x=q[0];p.y=q[1]}}
 p.alt=Q.alt>0?Math.max(1,p.alt+(Q.alt-p.alt)*Math.min(1,dt/2.5)):p.alt>15?p.alt+(0-p.alt)*Math.min(1,dt/1.5):0}
// ---- live → simulation: when live data stops, every aircraft carries on from its last report ----
// airborne arrivals fly an approach to the nearest runway, land and taxi to their stand (from the flight list when known);
// departures and overflights keep their track and climb out; taxiing aircraft go on to a runway or a stand.
// is a point (north-positive) on the movement area? onPave(x,y); nearest paved point within r metres: paveNear(x,y,r)
let PAVE=null;const onPave=(x,y)=>{if(!PAVE)return true;const {m,W,H,ox,oy,C}=PAVE,i=Math.floor((x-ox)/C),j=Math.floor((-y-oy)/C);return i>=0&&j>=0&&i<W&&j<H&&m[j*W+i]===1};
function paveNear(x,y,r){if(onPave(x,y))return[x,y];const C=PAVE.C;for(let d=C;d<=r;d+=C)for(let k=0;k<Math.max(8,Math.round(d*.8));k++){const a=k/Math.max(8,Math.round(d*.8))*Math.PI*2,X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d;if(onPave(X,Y))return[X,Y]}return null}
// share of a straight segment that runs off the movement area
function offPave(ax,ay,bx,by){const L=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.ceil(L/4));let o=0;for(let i=0;i<=n;i++)if(!onPave(ax+(bx-ax)*i/n,ay+(by-ay)*i/n))o++;return o/(n+1)}
// the taxi node to join from a free point: the nearest one that can be reached in a straight line over pavement
function nearNode(x,y,h){const c=[];for(let i=0;i<G.x.length;i++){if(G.rw[i]||!G.main[i]||!G.adj[i].length)continue;const d=(G.x[i]-x)**2+(G.y[i]-y)**2;if(h&&d>9&&(G.x[i]-x)*h[0]+(G.y[i]-y)*h[1]<0)continue;if(c.length<24||d<c[c.length-1][0]){c.push([d,i]);c.sort((a,b)=>a[0]-b[0]);if(c.length>24)c.pop()}}
 for(const [,i] of c)if(offPave(x,y,G.x[i],G.y[i])<.04)return i;for(const [,i] of c)if(offPave(x,y,G.x[i],G.y[i])<.12)return i;return c.length?c[0][1]:-1}
// the taxi node to start a route from: the forward end of the taxi line the aircraft is on (facing its heading), else the nearest node ahead
function startNode(x,y,trk){const Q={x,y,trk};gMatch(Q);if(Q.e)return{n:Q.e[1],h0:unit(G.x[Q.e[1]]-G.x[Q.e[0]],G.y[Q.e[1]]-G.y[Q.e[0]]),at:[Q.x,Q.y]};const n=nearNode(x,y,hv(trk));return{n,h0:hv(trk),at:null}}
function gby(id){if(!GBY.size)for(const g of gates)GBY.set(g.id,g);return GBY.get(id)}
const TMA={P01:'제1여객터미널',P02:'탑승동',P03:'제2여객터미널'};
// the stand for an arrival: the one in the flight list; if it is taken, the nearest free one in the same terminal; else any free one
function standFor(p){const ok=g=>g.node>=0&&gFree(g),w=isWide(p.t),e=p.fd&&p.fd.io==='A'?p.fd:null,g0=e&&gby(e.st);if(g0&&ok(g0))return g0;
 const cg=isCgo(p),fit=g=>cg?g.rem==='c':!g.rem;let f=gates.filter(g=>ok(g)&&fit(g)&&(!w||!g.nar));if(!f.length)f=gates.filter(g=>ok(g)&&fit(g));if(!f.length)f=gates.filter(g=>ok(g)&&g.rem==='r');if(!f.length)f=gates.filter(g=>ok(g)&&g.rem!=='m');if(!f.length)return null;
 const ar=g0?g0.area:e&&TMA[e.tm],fa=ar?f.filter(g=>g.area===ar):[];if(fa.length)f=fa;
 if(g0){let b=f[0],bd=1e18;for(const g of f){const d=Math.hypot(g.x-g0.x,g.y-g0.y);if(d<bd){bd=d;b=g}}return b}return pick(f)}
// where a landing aircraft leaves the runway: one of the first two exits it can still make (not before 1,300 m), else the last way off
function exitOf(ids,thr,dx,dy,s){const c=[];let last=null;for(const id of ids){const d=(G.x[id]-thr[0])*dx+(G.y[id]-thr[1])*dy;
  for(const [v] of G.adj[id]){if(G.rw[v]||!G.main[v])continue;const ex=G.x[v]-G.x[id],ey=G.y[v]-G.y[id],el=Math.hypot(ex,ey)||1;
   if(d>s+60&&(!last||d>last[2]))last=[id,v,d];if((ex*dx+ey*dy)/el>.1&&d>Math.max(s+250,1300))c.push([id,v,d])}}
 c.sort((a,b)=>a[2]-b[2]);return c.length?pick(c.slice(0,2)):last}
// taxi from a graph node (or from where the aircraft is) to stand g and into it. With no free stand it holds on the taxilane in front of one;
// with no taxi route a tug tows it straight there.
function taxiIn(p,pts,from,g){let hold=false;if(!g){const f=gates.filter(x=>x.node>=0);if(!f.length)return false;g=pick(f);hold=true}
 const z=pts[pts.length-1],sn=from>=0?{n:from,h0:unit(G.x[from]-z.x,G.y[from]-z.y)||hv(p.trk),at:null}:startNode(z.x,z.y,p.trk),n0=sn.n,so=standOf(g,p),rt=n0>=0?route(n0,g.node,sn.h0,inDir(g,so)):null;
 if(rt&&sn.at&&Math.hypot(sn.at[0]-z.x,sn.at[1]-z.y)>2)pts.push(PT(sn.at[0],sn.at[1],0,z.spd,'taxi'));
 if(rt)for(const n of rt)pts.push(PT(G.x[n],G.y[n],0,20,'taxi'));else{z.tow=1;z.spd=Math.min(z.spd,8);const q=PT(G.x[g.node],G.y[g.node],0,8,'taxi');q.tow=hold?0:1;pts.push(q)}
 if(hold){p.hold=1;p.dest=null}else{intoStand(pts,g,so);g.res=1;p.dest=g;p.hold=0}return true}
function landPts(p,r,g,s0=-1e9){const ux=r.end[0]-r.thr[0],uy=r.end[1]-r.thr[1],L=Math.hypot(ux,uy),dx=ux/L,dy=uy/L,td=Math.max(400,s0+350),pts=[],ex=exitOf(r.ids,r.thr,dx,dy,td);
 if(s0<-60)pts.push(PT(r.thr[0],r.thr[1],Math.min(50,p.alt||50),140,'arr'));pts.push(PT(r.thr[0]+dx*td,r.thr[1]+dy*td,0,132,'taxi'));
 if(ex){pts.push(PT(G.x[ex[0]],G.y[ex[0]],0,34,'taxi'));taxiIn(p,pts,ex[1],g)}else{const x=r.thr[0]+dx*2200,y=r.thr[1]+dy*2200;let id=r.ids[0],bd=1e18;for(const q of r.ids){const e=(G.x[q]-x)**2+(G.y[q]-y)**2;if(e<bd){bd=e;id=q}}pts.push(PT(G.x[id],G.y[id],0,30,'taxi'));taxiIn(p,pts,id,g)}return pts}
function cont(p){if(p.ph==='park'||p.path){p.cont=1;return true}const d=Math.hypot(p.x,p.y),here=PT(p.x,p.y,p.alt||0,Math.max(p.gs||0,p.alt>0?140:8),p.ph);
 const arr=p.ph==='arr'||(p.alt>0&&p.ph!=='dep'&&p.ph!=='cru'&&p.fd&&p.fd.io==='A');let pts;
 const c0=p.alt>0&&arr?rwyOf(p):null;
 if(c0&&c0.s<c0.L*.5)pts=[here,...landPts(p,{thr:c0.a,end:c0.b,ids:c0.rw.ids},standFor(p),c0.s)];// already lined up: straight in
 else if(p.alt>0&&arr&&d<120000){// the runway whose final approach is the shortest way in
  let best=null,bc=1e18;const tr=(p.trk||0)*Math.PI/180;for(const rw of RW)for(const r of[{thr:rw.a,end:rw.b,ids:rw.ids,brg:rw.brg},{thr:rw.b,end:rw.a,ids:[...rw.ids].reverse(),brg:(rw.brg+180)%360}]){const ux=r.end[0]-r.thr[0],uy=r.end[1]-r.thr[1],L=Math.hypot(ux,uy),dx=ux/L,dy=uy/L,s0=-((p.x-r.thr[0])*dx+(p.y-r.thr[1])*dy),o0=Math.abs((p.x-r.thr[0])*dy-(p.y-r.thr[1])*dx),al=Math.sin(tr)*dx+Math.cos(tr)*dy;
   const c=s0>1200&&o0<Math.max(1200,s0*.3)&&al>.6?s0:Math.hypot(r.thr[0]-dx*14000-p.x,r.thr[1]-dy*14000-p.y)+14000+(1-al)*15000;if(c<bc){bc=c;best=[r,dx,dy]}}
  const [r,dx,dy]=best,s=-((p.x-r.thr[0])*dx+(p.y-r.thr[1])*dy),off=Math.abs((p.x-r.thr[0])*dy-(p.y-r.thr[1])*dx);
  pts=[here];{const near=s>1200&&off<Math.max(1200,s*.3),D=near?Math.max(1200,Math.min(s*.55,9000)):Math.min(14000,Math.max(9000,s*.6)),fa=Math.min(p.alt,Math.round(D*.0524*3.28/100)*100),fx=r.thr[0]-dx*D,fy=r.thr[1]-dy*D;
   let line=dubins(p.x,p.y,p.trk||0,fx,fy,r.brg,turnR(Math.max(150,Math.min(p.gs||180,250)))),len=0;for(let i=1;i<line.length;i++)len+=Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);
   if(near&&len>1.5*Math.hypot(fx-p.x,fy-p.y))line=[[p.x,p.y],[fx,fy]];// close in and nearly lined up: no loop, the corner at the fix is rounded
   pts=along(line,p.alt,Math.max(p.gs||0,140),fa,170,'arr')}
  pts.push(...landPts(p,r,standFor(p)))}
 else if(p.alt>0){const a=(p.trk||0)*Math.PI/180,climb=p.ph==='dep'||p.vr>300;pts=[here,PT(p.x+Math.sin(a)*90000,p.y+Math.cos(a)*90000,climb?Math.max(p.alt,17000):p.alt,climb?Math.max(p.gs,300):p.gs,p.ph==='arr'?'cru':p.ph)]}
 else{if(d>9000)return false;const c=rwyOf(p),dep=!p.roll&&!p.landed&&(p.ph==='dep'||(p.fd?p.fd.io==='D':!!p.wasPk||p.gs>40&&!!c));
  const out=(dx,dy,ex,ey,x,y)=>{if(!p.dst||p.dst==='ICN'){p.org='ICN';p.dst=dstOf(p.al)}const b=(AP[p.dst]?brg('ICN',p.dst):Math.atan2(dx,dy))+(rnd()-.5)*.2;pts.push(PT(x,y,0,160,'dep'),PT(ex+dx*7000,ey+dy*7000,4200,215,'dep'),PT(Math.sin(b)*75000,Math.cos(b)*75000,17000,300,'dep'))};
  if(dep&&c&&p.gs>40){// already rolling for take-off: on along the runway and away
   pts=[here];pts[0].ph='dep';const run=Math.max(300,(160-p.gs)*22);out(c.dx,c.dy,c.b[0],c.b[1],p.x+c.dx*run,p.y+c.dy*run)}
  else if(dep){const sn=startNode(p.x,p.y,p.trk),n0=sn.n;const r=rwyUse(byRef(rnd()<.5?'15R/33L':'16L/34R')),ux=r.end[0]-r.thr[0],uy=r.end[1]-r.thr[1],L=Math.hypot(ux,uy),dx=ux/L,dy=uy/L;let en=r.ids[0];
   for(const id of r.ids){const q=(G.x[id]-r.thr[0])*dx+(G.y[id]-r.thr[1])*dy;if(q<350&&G.adj[id].some(([v])=>!G.rw[v])){en=id;break}}const rt=n0>=0?route(n0,en,sn.h0,[dx,dy]):null;
   if(!rt){pts=[here];pts[0].ph='taxi';if(!taxiIn(p,pts,-1,standFor(p)))return false;p.path=mkPath(pts);p.cont=1;set(p,0);return true} // no way to the runway: taxi to a stand instead of stopping
   pts=[here];if(sn.at&&Math.hypot(sn.at[0]-p.x,sn.at[1]-p.y)>2)pts.push(PT(sn.at[0],sn.at[1],0,here.spd,'taxi'));for(const n of rt)pts.push(PT(G.x[n],G.y[n],0,20,'taxi'));pts[pts.length-1].spd=6;pts[pts.length-1].ph='dep';out(dx,dy,r.end[0],r.end[1],G.x[en]+dx*2300,G.y[en]+dy*2300)}
  else{pts=[here];pts[0].ph='taxi';let from=-1;if(c){const ex=exitOf(c.rw.ids,c.a,c.dx,c.dy,c.s);if(ex){pts.push(PT(G.x[ex[0]],G.y[ex[0]],0,Math.min(34,Math.max(20,p.gs||0)),'taxi'));from=ex[1]}}
   if(!taxiIn(p,pts,from,standFor(p)))return false}}
 p.path=mkPath(pts);p.cont=1;set(p,0);return true}
// live motion for one frame: follow each ghost while reports are fresh; when they stop, hand the
// aircraft to cont() so it lands, taxis in or climbs away. If cont() cannot build a path yet, keep
// following the ghost and try again in a few seconds rather than freezing mid-sky or mid-runway.
function liveStep(dt){const now=Date.now();
 for(const p of[...planes.values()]){
  if(p.path){adv(p,Math.max(p.gs,3)*KT*dt,dt);if(p.catch&&p.gh)ghostStep(p,p.gh,dt);continue}
  const Q=p.gh;if(!Q){if(p.ph!=='park'&&!cont(p))p.contT=now+4000;continue}
  if(now-p.t0<(p.lim||20000)||now<(p.contT||0)){ghostStep(p,Q,dt);chase(p,Q,dt);continue}
  Object.assign(p,{gs:Q.gs,vr:Q.vr,ph:Q.ph,roll:Q.roll,landed:Q.landed});p.alt=Math.round(p.alt);
  if(!cont(p)){p.contT=now+4000;if(!p.alt&&Math.hypot(p.x,p.y)>9000)planes.delete(p.id)}}
 if(LAST.at&&now-LAST.at>(LAST.snap?240000:60000))liveToSim();
 if(now-lastFetch>8000){lastFetch=now;poll().then(ok=>{if(!ok)status(false,'실시간 데이터 갱신 실패 · 다시 시도 중')})}}
// the last live picture becomes the simulation's starting point; live data is tried again every 2 minutes
function liveToSim(){mode='sim';for(const p of planes.values()){p.t0=0;if(!p.org&&p.ph!=='cru')p.org=p.ph==='dep'?'ICN':p.org;cont(p)}
 simNext={arr:40,dep:45};status(false,'시뮬레이션 · 마지막 실시간 데이터에서 이어짐')}
function startSim(){mode='sim';planes.clear();seed=Date.now()%2147483646+1;for(const g of gates){g.occ=null;g.res=null}
 for(const g of gates)if(rnd()<(g.rem==='c'?.5:g.rem==='m'?.6:g.rem?.3:.62)&&gFree(g)){const f=mkFlight(g.nar,g.rem),p={id:'s'+f.cs+g.id,...f,trail:[]};p.dst=dstOf(p.al);p.org='ICN';planes.set(p.id,p);park(p,g)}
 for(let i=0;i<8;i++)arrival(rnd()*62000);for(let i=0;i<6;i++)departure(rnd()*5200);for(let i=0;i<6;i++)cruiser(rnd()*140000);
 simNext={arr:25,dep:30};status(false,'시뮬레이션 항공편')}
// ---- live ----
// live sources, tried in order (the last one that worked goes first). A proxy can be given as ?api=https://… or window.MINI_ICN_API:
// it must answer /v2/point/lat/lon/nm and /api/0/routeset like api.adsb.lol and add a CORS header (see proxy/worker.js)
const API=(()=>{const q=new URLSearchParams(location.search).get('api');let v=q||window.MINI_ICN_API||'';try{if(q)localStorage.setItem('miniicn.api',q);if(!v)v=localStorage.getItem('miniicn.api')||''}catch(e){}return v.replace(/\/+$/,'')})();
// snapshots a scheduled GitHub Actions job collects every 30 s (tools/live-collect.mjs) on the repo's `live` branch: raw file first, the contents API as a second route
const GHR=(()=>{const h=location.hostname,m=h.match(/^([\w-]+)\.github\.io$/);return m?[m[1],location.pathname.split('/')[1]||'mini-icn']:['SGPP-235','mini-icn']})();
const SRC=[...(API?[['adsb.lol',API+'/v2/point/37.46/126.44/40','https://adsb.lol/']]:[]),['adsb.fi','https://opendata.adsb.fi/api/v3/lat/37.46/lon/126.44/dist/40','https://adsb.fi/'],['airplanes.live','https://api.airplanes.live/v2/point/37.46/126.44/40','https://airplanes.live/'],['adsb.lol','https://api.adsb.lol/v2/point/37.46/126.44/40','https://adsb.lol/'],
 // OpenSky allows anonymous use with a daily budget per visitor, so it is polled every 15 s and its rows are turned into the readsb shape
 ['OpenSky','https://opensky-network.org/api/states/all?lamin=37.08&lomin=125.96&lamax=37.84&lomax=126.92','https://opensky-network.org/',15000],
 ['GitHub 수집','https://raw.githubusercontent.com/'+GHR[0]+'/'+GHR[1]+'/live/live.json','https://github.com/'+GHR[0]+'/'+GHR[1]+'/tree/live',25000],
 ['GitHub 수집 (API)','https://api.github.com/repos/'+GHR[0]+'/'+GHR[1]+'/contents/live.json?ref=live','https://github.com/'+GHR[0]+'/'+GHR[1]+'/tree/live',75000],
 // none of the public ADS-B APIs sends CORS headers, so a page on GitHub Pages reads them through free public relays (GET only) unless ?api= names a proxy
 ...(()=>{const LOL='https://api.adsb.lol/v2/point/37.46/126.44/40',FI='https://opendata.adsb.fi/api/v3/lat/37.46/lon/126.44/dist/40',OS='https://opensky-network.org/api/states/all?lamin=37.08&lomin=125.96&lamax=37.84&lomax=126.92',
  ao=u=>'https://api.allorigins.win/raw?url='+encodeURIComponent(u),ct=u=>'https://api.codetabs.com/v1/proxy/?quest='+u,cp=u=>'https://corsproxy.io/?url='+encodeURIComponent(u);
  const ag=u=>'https://api.allorigins.win/get?url='+encodeURIComponent(u),cl=u=>'https://api.cors.lol/?url='+encodeURIComponent(u),eo=u=>'https://everyorigin.jwvbremen.nl/api/get?url='+encodeURIComponent(u);
  return[['adsb.lol (중계)',ao(LOL),'https://adsb.lol/',10000],['adsb.lol (중계 2)',ct(LOL),'https://adsb.lol/',10000],['adsb.lol (중계 3)',ag(LOL),'https://adsb.lol/',10000],['adsb.lol (중계 4)',cl(LOL),'https://adsb.lol/',10000],['adsb.lol (중계 5)',eo(LOL),'https://adsb.lol/',10000],['adsb.lol (중계 6)',cp(LOL),'https://adsb.lol/',10000],
   ['adsb.fi (중계)',ao(FI),'https://adsb.fi/',10000],['adsb.fi (중계 2)',ct(FI),'https://adsb.fi/',10000],['adsb.fi (중계 3)',cl(FI),'https://adsb.fi/',10000],['OpenSky (중계)',ao(OS),'https://opensky-network.org/',20000]]})()];
const toAc=j=>Array.isArray(j.ac)?j.ac:Array.isArray(j.aircraft)?j.aircraft:Array.isArray(j.states)?j.states.map(a=>({hex:a[0],flight:a[1]||'',lon:a[5],lat:a[6],alt_baro:a[8]?"ground":a[7]!=null?Math.round(a[7]*3.28084/25)*25:a[13]!=null?Math.round(a[13]*3.28084/25)*25:null,gs:(a[9]||0)*1.94384,track:a[10],baro_rate:(a[11]||0)*196.85,squawk:a[14]||'',ag:a[13]!=null?a[13]*3.28084:undefined})):j.states===null?[]:null;
const SBAD=new Map(),SLAST=new Map(),SERR=new Map();
async function getJSON(u){const c=new AbortController(),t=setTimeout(()=>c.abort(),/allorigins|codetabs|corsproxy|cors\.lol|everyorigin/.test(u)?10000:7000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw new Error(r.status);return await r.json()}finally{clearTimeout(t)}}
const RT=new Map();let rtBusy=false;
async function routes(){if(rtBusy)return;const need=[...planes.values()].filter(p=>p.cs&&!RT.has(p.cs)&&/^[A-Z]{3}\d/.test(p.cs)).slice(0,60);if(!need.length)return;rtBusy=true;
 try{const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);const r=await fetch((API||'https://api.adsb.lol')+'/api/0/routeset',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({planes:need.map(p=>{const la=LAT0+p.y/KY,lo=LON0+p.x/KX;return{callsign:p.cs,lat:la,lng:lo}})}),signal:c.signal});clearTimeout(t);
  const j=await r.json();for(const it of Array.isArray(j)?j:[]){const cs=(it.callsign||'').trim(),code=it._airport_codes_iata||it.airport_codes||'';const a=String(code).split('-');RT.set(cs,a.length>=2&&a[0]!=='unknown'?[a[0],a[a.length-1]]:null)}for(const p of need)if(!RT.has(p.cs))RT.set(p.cs,null)}catch(e){for(const p of need)RT.set(p.cs,null)}rtBusy=false;for(const p of planes.values()){const v=RT.get(p.cs);if(v){p.org=v[0];p.dst=v[1]}}}
// relays that wrap the body in JSON ({contents} or {html}) are unwrapped
const unwrap=j=>{if(j&&j.encoding==='base64'&&typeof j.content==='string')j=JSON.parse(atob(j.content.replace(/\s/g,'')));else if(j&&typeof j.contents==='string')j=JSON.parse(j.contents);else if(j&&typeof j.html==='string')j=JSON.parse(j.html);if(j&&j.now&&Date.now()-j.now>12*60000)throw new Error('old snapshot');return j};
async function trySrc(i){const [n,u]=SRC[i];SLAST.set(u,Date.now());try{const j=unwrap(await getJSON(/raw\.githubusercontent/.test(u)?u+'?t='+Math.floor(Date.now()/15000):u)),ac=toAc(j);if(!ac)throw new Error('format');ac.age=j.now?Math.max(0,(Date.now()-j.now)/1000):0;ac.fids=j.fids;ac.fidsAt=j.fidsAt;ac.snap=j.now||0;SERR.delete(n);return[i,ac]}catch(e){SERR.set(n,String(e&&e.message||e).slice(0,60));SBAD.set(u,Date.now()+(/429/.test(String(e&&e.message))?600000:90000));throw e}}
const liveTag=(s,ac)=>status(true,(ac.age>45?'실시간('+Math.round(ac.age/60)+'분 전 수집) · ':'실시간 · ')+s[0],s[2]);
// the source that worked last is asked first; otherwise every source is tried at once and the fastest answer wins
async function poll(){const now=Date.now();
 if(mode==='live'){const [,u,,gap]=SRC[0];if(gap&&now-(SLAST.get(u)||0)<gap){lastFetch=now;return true}
  if((SBAD.get(u)||0)<=now)try{const [,ac]=await trySrc(0);if(ac.snap&&ac.snap===LAST.snap){lastFetch=Date.now();liveTag(SRC[0],ac);return true}ingest(ac);routes();lastFetch=Date.now();liveTag(SRC[0],ac);return true}catch(e){}}
 const idx=SRC.map((_,i)=>i).filter(i=>(SBAD.get(SRC[i][1])||0)<=now);
 if(idx.length)try{const [i,ac]=await Promise.any(idx.map(i=>trySrc(i).then(r=>{if(r[1].snap&&r[1].snap===LAST.snap&&mode!=='live')throw new Error('same');return r}))),s=SRC.splice(i,1)[0];SRC.unshift(s);ingest(ac);routes();lastFetch=Date.now();mode='live';liveTag(s,ac);return true}catch(e){}
 $('st').title='실시간 연결 실패: '+[...SERR].map(([k,v])=>k+' ('+v+')').join(', ');return false}
// ---- stands (주기장) from the airport's own flight list, collected together with the live snapshot ----
// IATA airline codes for matching ADS-B callsigns (ICAO) to flight numbers
const IA={KAL:'KE',AAR:MERGED?'KE':'OZ',JJA:'7C',JNA:'LJ',ASV:'RS',APZ:'YP',ABL:'BX',TWB:'TW',ESR:'ZE',EOK:'RF',AIH:'KJ',JAL:'JL',ANA:'NH',APJ:'MM',JJP:'GK',SJO:'IJ',TZP:'ZG',CES:'MU',CSN:'CZ',CCA:'CA',CHH:'HU',CXA:'MF',CSZ:'ZH',CQH:'9C',CDG:'SC',CSC:'3U',DKH:'HO',CPA:'CX',HKE:'UO',CRK:'HX',HYT:'YG',AMU:'NX',EVA:'BR',CAL:'CI',TTW:'IT',SJX:'JX',HVN:'VN',VJC:'VJ',PAL:'PR',CEB:'5J',TGW:'TR',SIA:'SQ',MAS:'MH',AXM:'AK',THA:'TG',AIQ:'FD',GIA:'GA',UAE:'EK',QTR:'QR',ETD:'EY',THY:'TK',DLH:'LH',AFR:'AF',KLM:'KL',BAW:'BA',FIN:'AY',UAL:'UA',DAL:'DL',AAL:'AA',ACA:'AC',QFA:'QF',ANZ:'NZ',ETH:'ET',UZB:'HY',MGL:'OM',KZR:'KC',LOT:'LO',AIC:'AI',ALK:'UL',RBA:'BI',FDX:'FX',UPS:'5X',PAC:'PO',GTI:'5Y',CKS:'K4',CLX:'CV',ABW:'RU',NCA:'KZ',HAL:'HA',SVA:'SV',ELY:'LY',VIR:'VS',SWR:'LX',AUA:'OS',ITY:'AZ',IBE:'IB',TAP:'TP'};
const AI=Object.fromEntries(Object.entries(IA).map(([k,v])=>[v,k]));
let FD=[];const GBY=new Map(),FBR=new Map(),FBF=new Map();
const fdNo=f=>{const m=/^([A-Z0-9]{2})0*(\d+)([A-Z]?)$/.exec(f||'');return m?m[1]+m[2]+m[3]:f||''};
const flNo=cs=>{const m=/^([A-Z]{3})0*(\d{1,4})([A-Z]?)$/.exec(cs||'');return m&&IA[m[1]]?IA[m[1]]+m[2]+m[3]:''};
const fdT=x=>{x=String(x||'');return x.length<12?NaN:Date.UTC(+x.slice(0,4),+x.slice(4,6)-1,+x.slice(6,8),+x.slice(8,10)-9,+x.slice(10,12))};
const kHM=t=>isFinite(t)?new Date(t+9*3600e3).toISOString().slice(11,16):'';
// the list is used while it is under 45 minutes old
function fdSet(ac){if(!Array.isArray(ac.fids))return;if(!GBY.size)for(const g of gates)GBY.set(g.id,g);
 FD=Date.now()-(ac.fidsAt||0)<45*60000?ac.fids.map(e=>({...e,fn:fdNo(e.f),ts:fdT(e.e)||fdT(e.s),sch:fdT(e.s)})).filter(e=>isFinite(e.ts)):[];
 FBR.clear();FBF.clear();for(const e of FD){if(e.r){if(!FBR.has(e.r))FBR.set(e.r,[]);FBR.get(e.r).push(e)}if(!FBF.has(e.fn))FBF.set(e.fn,[]);FBF.get(e.fn).push(e)}}
// the flight-list entry for a live aircraft: by registration, then by flight number; the phase picks arrival or departure
function fdFind(p){if(!FD.length)return null;const now=Date.now(),reg=(p.reg||'').replace(/[^A-Z0-9]/gi,'').toUpperCase();
 let c=(reg&&FBR.get(reg))||[];const fn=flNo(p.cs);if(!c.length&&fn)c=FBF.get(fn)||[];if(!c.length)return null;
 let want=p.ph==='arr'?'A':p.ph==='dep'?'D':null;if(want&&!c.some(e=>e.io===want))want=null;let b=null,bd=1e15;
 for(const e of c){if(want&&e.io!==want)continue;let d=Math.abs(e.ts-now);if(!want&&p.ph==='park'&&e.io==='D'&&e.ts>now-1800e3&&!/출발/.test(e.rm))d*=.5;if(d<bd){bd=d;b=e}}return bd<10*3600e3?b:null}
// which flight-list aircraft stands at each stand now: a departure not yet gone (from 40 min late to 2.5 h ahead), else an arrival that landed in the last 100 min
let FDX=[];
function fdNow(){const now=Date.now(),by=new Map();
 for(const e of FD){if(!e.st)continue;let k=-1;
  if(e.io==='D'&&!/출발|결항|회항/.test(e.rm)&&e.ts>now-40*60e3&&e.ts<now+150*60e3)k=(e.ts-now<90*60e3?0:2)*1e9+Math.abs(e.ts-now);
  else if(e.io==='A'&&/도착|착륙/.test(e.rm)&&e.ts<=now+5*60e3&&e.ts>now-100*60e3)k=1e9+(now-e.ts);
  if(k<0)continue;const o=by.get(e.st);if(!o||k<o[0])by.set(e.st,[k,e])}
 return by}
function fillStands(){FDX=[];if(!FD.length)return;const by=fdNow(),live=new Set();
 for(const p of planes.values()){if(p.fd&&p.fd.r)live.add(p.fd.r);if(p.reg)live.add(p.reg.replace(/[^A-Z0-9]/gi,'').toUpperCase())}
 for(const [st,[,e]] of by){if(e.r&&live.has(e.r))continue;const g=GBY.get(st);if(!g){FDX.push(e);continue}if(g.occ)continue;
  const k=AI[e.fn.slice(0,2)],id='fd'+st+e.fn,p={id,trail:[],liv:1,cs:k?k+e.fn.slice(2):e.fn,fl:e.fn,al:AL[k]?k:null,t:e.t||'',reg:e.r||'',sq:'',fd:e,fids:1,
   org:e.io==='A'?e.ap:'ICN',dst:e.io==='A'?'ICN':e.ap};planes.set(id,p);park(p,g)}}
// next flight due at a free stand (within 3 h)
const fdNext=st=>{if(!FD.length)return null;const now=Date.now();let b=null;for(const e of FD)if(e.st===st&&e.ts>now&&e.ts<now+3*3600e3&&!/출발|결항|도착/.test(e.rm)&&(!b||e.ts<b.ts))b=e;return b};
// one line for the card and the stand list: flight, time and state from the airport's list
const fdLine=e=>`${e.f} · ${e.io==='A'?'도착':'출발'} ${kHM(e.ts)}${e.sch&&Math.abs(e.sch-e.ts)>60e3?' (예정 '+kHM(e.sch)+')':''}${e.rm?' · '+e.rm:''}`;
let LAST={snap:-1,at:0};
function ingest(ac){const seen=new Set(),age=Math.min(ac.age||0,150);for(const g of gates){g.occ=null;g.res=null}fdSet(ac);if(mode!=='live')for(const id of[...planes.keys()])if(id[0]==='s')planes.delete(id);LAST={snap:ac.snap||0,at:ac.snap||Date.now()};
 for(const a of ac){if(a.lat==null||a.lon==null||/^(TWR|GND)$/.test(a.t||'')||/^(TWR|GND)\b/.test((a.flight||'').trim()))continue;const id=a.hex,[x,y]=ll2xy(a.lat,a.lon),gnd=a.alt_baro==='ground',cs=(a.flight||'').trim()||(a.r||a.hex).toUpperCase(),k=cs.slice(0,3);
  if(a.org&&a.dst&&cs)RT.set(cs,[a.org,a.dst]);let p=planes.get(id);if(!p){p={id,trail:[],liv:1}; planes.set(id,p)}seen.add(id);const ll=a.lat+','+a.lon;if(p.ll===ll&&p.x!=null&&p.ph!=='park'&&(p.gh||p.path)){if(p.dest)p.dest.res=1;continue}p.ll=ll;const prev=p.ph,old=p.x!=null?{x:p.x,y:p.y,trk:p.trk,alt:p.alt}:null,rk=p.rk,rt=p.rt;
  Object.assign(p,{x,y,cs,al:AL[k]?k:null,t:a.t||'',reg:a.r||'',alt:gnd?0:Math.round(aglOf(a)),gs:Math.round(a.gs||0),trk:a.track??a.true_heading??p.trk??0,vr:a.baro_rate??a.geom_rate??0,sq:a.squawk||'',gate:null,t0:Date.now()-age*1000,lim:gnd&&(a.gs||0)>=3&&(a.gs||0)<=40?90000:ac.age?200000:30000,path:null,dest:null,cont:0,car:0,hold:0,seenT:Date.now()});
  if(p.alt>0&&p.alt<3000&&p.vr<-150)p.lim=Math.min(p.lim,45000);
  const d=Math.hypot(x,y);p.ph=gnd?(p.gs<3?'park':'taxi'):(p.alt<12000&&d<45000)?(p.vr<-250?'arr':p.vr>250?'dep':(Math.cos((Math.atan2(-x,-y)*180/Math.PI-p.trk)*Math.PI/180)>0?'arr':'dep')):'cru';
  if(!gnd&&!p.alt)p.alt=1;p.roll=!p.alt&&p.gs>40&&(prev==='arr'||(prev==='taxi'&&p.roll)||(p.fd&&p.fd.io==='A'))?1:0;if(p.roll)p.ph='taxi';
  if(!gnd){p.landed=0;p.wasPk=0}else if(p.ph==='park'){p.landed=0;p.wasPk=1;if(!p.pk)p.pk=Date.now()}else{if(prev==='arr')p.landed=1;p.pk=0}
  if(gnd){const q=paveNear(p.x,p.y,90);if(q){p.x=q[0];p.y=q[1]}else{planes.delete(id);seen.delete(id);continue}}
  {const dts=(p.t0-(rt||0))/1000;p.rI=dts>2&&dts<120?dts:25;p.tr=p.alt>0&&rk!=null&&dts>2&&dts<120?Math.max(-3,Math.min(3,(((p.trk-rk+540)%360)-180)/dts)):0;p.rk=p.trk;p.rt=p.t0}
  for(let t=age;t>0;t-=1)drStep(p,Math.min(1,t));
  p.fd=fdFind(p);if(p.fd){const r=p.fd.io==='A'?[p.fd.ap,'ICN']:['ICN',p.fd.ap];if(p.fd.ap){RT.set(cs,r);p.org=r[0];p.dst=r[1]}}
  const sg=p.ph==='park'&&p.fd&&GBY.get(p.fd.st);if(sg&&!sg.occ&&Math.hypot(sg.x-x,sg.y-y)<160){sg.occ=id;p.gate=sg.id}else
  if(p.ph==='park'){let b=null,bd=70;for(const g of gates){const e=Math.hypot(g.x-x,g.y-y);if(e<bd&&!g.occ){bd=e;b=g}}if(b){b.occ=id;p.gate=b.id}}
  // the report goes to a ghost; the aircraft on screen keeps where it is and follows the ghost smoothly (a big gap is a jump)
  p.gh=ghostOf(p);p.catch=0;if(old){const e=Math.hypot(old.x-p.x,old.y-p.y);
   if(prev==='park'&&p.ph==='park'&&e<160){p.gh.x=old.x;p.gh.y=old.y} // parked: report jitter is not movement
   const lim=p.alt>0?16000:old.alt>0?2500:p.ph==='park'?160:catchUp(p,old)?1700:420;
   if(e<lim){p.x=old.x;p.y=old.y;p.trk=old.trk;p.alt=old.alt}else{p.path=null;p.catch=0}}}
 // an aircraft missing from this report is not dropped while it is landing, taking off, taxiing or parked: it carries on by itself
 // (to its stand, or up and away) until it shows up again
 const nowT=Date.now(),car=[];
 for(const [id,p] of[...planes]){if(seen.has(id))continue;const d=Math.hypot(p.x,p.y);let keep;
  if(p.fids)keep=false;
  else if(p.ph==='park'){const e=fdFind(p);keep=nowT-Math.max(p.pk||0,p.seenT||0)<3600e3&&!(e&&e.io==='D'&&/출발/.test(e.rm))}
  else if(!p.alt)keep=d<9000;
  else if(p.ph==='arr')keep=d<45000;
  else keep=!!(p.path&&p.cont)||(p.ph==='dep'&&d<20000);
  if(keep)car.push(p);else planes.delete(id)}
 for(const p of car)if(p.ph==='park'&&p.gate){const g=gby(p.gate);if(g&&!g.occ)g.occ=p.id;else{planes.delete(p.id);p.gone=1}}
 for(const p of car){if(p.gone||p.ph==='park')continue;p.car=1;if(p.dest){if(gFree(p.dest))p.dest.res=1;else{p.dest=null;p.path=null}}if(!p.path&&!cont(p))p.contT=Date.now()+4000}
 fillStands()}
// the simulation starts at once; live data takes over in the background as soon as any source answers
async function goLive(){SBAD.clear();if(mode!=='live'){startSim();status(false,'시뮬레이션 · 실시간 연결 중…')}poll().then(ok=>{if(ok){sel=null;panel()}else if(mode!=='live')status(false,'시뮬레이션 항공편')})}
setInterval(async()=>{if(mode!=='sim'||document.hidden||!navigator.onLine)return;SBAD.clear();if(await poll()){sel=null;panel()}},120000);
function status(live,t,href){$('st').classList.toggle('live',live);const e=$('stTxt');e.textContent='';if(href){const l=document.createElement('a');l.href=href;l.target='_blank';l.rel='noopener';l.textContent=t;l.title='항공기 위치 데이터 출처';e.appendChild(l)}else e.textContent=t;$('spd').hidden=live}
