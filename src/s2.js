// ---- season and palette ----
const MON=new Date(Date.now()+9*3600e3).getUTCMonth(),WINTER=MON===11||MON<=1,AUTUMN=MON===9||MON===10;
const K={sea:'#42646e',sea2:'#587a82',foam:'#9db5b2',shore:'#b3a77e',land:WINTER?'#737a45':'#687c3e',gr:WINTER?'#7c7c4c':'#6c8443',pa:WINTER?'#727a47':'#62843d',airgrass:WINTER?'#7e8448':'#728a45',
 fo:WINTER?'#4d4f35':'#3b5529',lf:WINTER?'#545537':'#465f31',sc:WINTER?'#6c6a45':'#5a6e37',fa:WINTER?'#8f8458':'#848b52',lcr:'#82825a',lb:'#8f876a',ls:'#6d7346',lu:'#8a877c',lw:'#5f7560',we:'#5f7560',
 re:'#8c8a7e',in:'#8f8c82',co:'#9c9173',go:'#6f8c4a',gg:'#86a85a',bu:'#d6c99a',pi:'#6f9a4c',pe:'#a8a497',sp:'#8f9c97',sa:'#cbbd8f',ro:'#8b887e',water:'#55767f',
 apron:'#a8a59b',apronE:'#8c8a82',shoulder:'#7f7e76',twy:'#5f6165',conc:'#b0aca0',rwyC:'#8b8980',rwy:'#3c3d41',rwyS:'#6b6b64',mark:'#efeadb',yel:'#e8bd3a',road:'#4e4e4c',roadE:'#8c897f',rail:'#4b4945',pk:'#7a7972',br:'#8f8d84',pr:'#9a968a',
 halo:'#0b0c09',text:'#f2ecd8',mute:'#c8c1aa',acc:'#d23a2c',cloud:'#e3e5df',cloudS:'#b8bdb6',cloudH:'#f7f8f4'};
const ASPH={B:1,C:1,N:1,P:1},NAMED=360;const WINC='rgba(38,54,70,.44)';const GLASS=['#86a7b6','#64808f','#4c6474'],GLASS1=['#8f9aa1','#6d7880','#545e66'],T1K={t1:1,t1v:1,cc:1,ccv:1};
// ---- textures ----
function tex(n,fn,w=n,h=n){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),n);return c}
let tsd=9;const tr=()=>(tsd=tsd*16807%2147483647)/2147483647;
const wrapDraw=(g,n,x,y,f)=>{for(const ox of[-n,0,n])for(const oy of[-n,0,n])f(x+ox,y+oy)};
const TX={
 grass:tex(128,(g,n)=>{for(let i=0;i<26;i++){const x=tr()*n,y=tr()*n,r=5+tr()*9,l=tr()<.5;g.fillStyle=l?'rgba(160,175,100,.06)':'rgba(30,45,15,.06)';wrapDraw(g,n,x,y,(a,b)=>{g.beginPath();g.ellipse(a,b,r,r*.7,tr()*3,0,7);g.fill()})}
  for(let i=0;i<2600;i++){const x=Math.floor(tr()*n),y=Math.floor(tr()*n),v=tr();g.fillStyle=v<.5?`rgba(35,50,18,${.12+v*.2})`:`rgba(185,195,120,${.05+(v-.5)*.25})`;g.fillRect(x,y,1,1)}
  for(let i=0;i<260;i++){const x=Math.floor(tr()*n),y=Math.floor(tr()*n);g.fillStyle=tr()<.6?'rgba(40,58,20,.3)':'rgba(200,205,140,.22)';g.fillRect(x,y,1,2)}}),
 mow:tex(32,(g,n)=>{g.fillStyle='rgba(255,255,225,.075)';g.fillRect(0,0,n,n/2);g.fillStyle='rgba(20,32,10,.06)';g.fillRect(0,n/2,n,n/2)}),
 patch:tex(256,(g,n)=>{for(let i=0;i<70;i++){const x=tr()*n,y=tr()*n,r=10+tr()*38,v=tr();g.fillStyle=v<.4?'rgba(40,60,20,.16)':v<.75?'rgba(205,200,130,.14)':'rgba(150,130,80,.13)';wrapDraw(g,n,x,y,(a,b)=>{g.beginPath();g.ellipse(a,b,r,r*(.4+tr()*.5),tr()*3,0,7);g.fill()})}}),
 canopy:tex(128,(g,n)=>{g.fillStyle='rgba(15,22,10,.35)';g.fillRect(0,0,n,n);const cols=WINTER?['#6f654c','#5e5844','#3f5a33','#4c6a3a']:AUTUMN?['#8a6a2e','#9c7b35','#4c6a33','#6f7a35']:['#4f6d32','#5b7b37','#445f2c','#6a8a3e'];
  for(let i=0;i<120;i++){const x=tr()*n,y=tr()*n,r=4+tr()*5,c=cols[Math.floor(tr()*cols.length)];wrapDraw(g,n,x,y,(a,b)=>{g.fillStyle='rgba(10,14,8,.45)';g.beginPath();g.arc(a+2,b+2,r,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(a,b,r,0,7);g.fill();g.fillStyle='rgba(255,255,220,.13)';g.beginPath();g.arc(a-r*.35,b-r*.35,r*.5,0,7);g.fill()})}}),
 slab:tex(64,(g,n)=>{g.strokeStyle='rgba(62,62,58,.42)';g.lineWidth=1;g.strokeRect(.5,.5,n,n);g.strokeStyle='rgba(255,255,248,.14)';g.strokeRect(1.5,1.5,n-2,n-2);for(let i=0;i<70;i++){g.fillStyle=tr()<.6?'rgba(0,0,0,.055)':'rgba(255,255,250,.05)';g.fillRect(tr()*n,tr()*n,2+tr()*7,1)}for(let i=0;i<14;i++){g.fillStyle='rgba(40,40,38,.07)';g.beginPath();g.ellipse(tr()*n,tr()*n,3+tr()*7,1+tr()*2,tr()*3,0,7);g.fill()}}),
 wave:tex(256,(g,n)=>{g.strokeStyle='rgba(175,205,205,.2)';g.lineWidth=1.3;for(let i=0;i<46;i++){const x=tr()*n,y=tr()*n,l=8+tr()*22;wrapDraw(g,n,x,y,(a,b)=>{g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+l/2,b-2.5,a+l,b);g.stroke()})}}),
 glass:tex(32,(g,n)=>{g.fillStyle='rgba(255,255,255,.08)';g.fillRect(0,0,n/2,n);g.strokeStyle='rgba(20,60,66,.45)';g.lineWidth=1;g.beginPath();g.moveTo(0,.5);g.lineTo(n,.5);g.moveTo(.5,0);g.lineTo(.5,n);g.stroke()}),
 rib:tex(16,(g,n)=>{g.fillStyle='rgba(0,0,0,.13)';g.fillRect(0,0,n,3);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(0,8,n,2)}),
 bays:tex(32,(g,n)=>{g.strokeStyle='rgba(235,235,225,.5)';g.lineWidth=1;g.beginPath();for(let x=.5;x<n;x+=8){g.moveTo(x,2);g.lineTo(x,13);g.moveTo(x,19);g.lineTo(x,30)}g.stroke()}),
 grain:tex(128,(g,n)=>{const d=g.createImageData(n,n);for(let i=0;i<d.data.length;i+=4){const v=tr(),w=v>.5?255:0;d.data[i]=d.data[i+1]=d.data[i+2]=w;d.data[i+3]=Math.abs(v-.5)*12}g.putImageData(d,0,0)})};
// tree sprites in the style of a survival-game map: dark outline, blobby crown, hard shadow
const TREE_N=8,TREES=[];
{const pal=WINTER?[['#6f6450','#8a7d62'],['#625a47','#7b7059'],['#36522d','#4f6d3c'],['#2f4a28','#466338'],['#73684f','#8f826a'],['#3b5730','#55733f'],['#675d48','#827660'],['#34502c','#4c6a3a']]:AUTUMN?[['#9a6f2c','#c0913f'],['#8a5a26','#b07a38'],['#3f5c2f','#58773f'],['#a08032','#c8a54a'],['#7d4f22','#a3703a'],['#3b5730','#55733f'],['#94792f','#b99c44'],['#34502c','#4c6a3a']]:[['#4c6a2f','#6a8a3e'],['#58782f','#78993f'],['#3f5c2b','#5a7a37'],['#4a6b34','#6b8f47'],['#5a7a34','#7c9c44'],['#36532a','#4f7136'],['#527230','#71923d'],['#34502c','#4c6a3a']];
 for(let v=0;v<TREE_N;v++){const conifer=v===2||v===3||v===5||v===7;TREES.push(tex(0,g=>{const [c0,c1]=pal[v];g.translate(24,40);
  g.fillStyle='rgba(10,14,8,.42)';g.beginPath();g.ellipse(9,2,15,6,0,0,7);g.fill();
  g.fillStyle='#3a2c1e';g.fillRect(-1.5,-9,3,9);
  if(conifer){for(const [y,w] of[[-10,13],[-17,10],[-24,7],[-30,4]]){g.fillStyle='#1c2614';g.beginPath();g.moveTo(-w-1,y+1);g.lineTo(0,y-12);g.lineTo(w+1,y+1);g.fill();g.fillStyle=c0;g.beginPath();g.moveTo(-w,y);g.lineTo(0,y-11);g.lineTo(w,y);g.fill();g.fillStyle=c1;g.beginPath();g.moveTo(-w*.6,y-2);g.lineTo(0,y-10);g.lineTo(-1,y-2);g.fill()}}
  else{const blobs=[[0,-20,12],[-8,-15,8],[8,-15,8],[-4,-26,8],[5,-25,7]];g.fillStyle='#1c2614';for(const [x,y,r] of blobs){g.beginPath();g.arc(x,y,r+1.3,0,7);g.fill()}g.fillStyle=c0;for(const [x,y,r] of blobs){g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.fillStyle=c1;for(const [x,y,r] of blobs){g.beginPath();g.arc(x-r*.3,y-r*.3,r*.55,0,7);g.fill()}
   if(WINTER){g.strokeStyle='rgba(40,30,20,.55)';g.lineWidth=1;g.beginPath();g.moveTo(0,-9);g.lineTo(-5,-22);g.moveTo(0,-9);g.lineTo(6,-21);g.moveTo(0,-12);g.lineTo(0,-28);g.stroke()}}},48,48))}}
const hill=new Image();hill.src='hill.png';hill.onload=()=>{dirty=true};const seaImg=new Image();seaImg.src='sea.png';seaImg.onload=()=>{dirty=true};
// cloud bank beyond 20 km
const RING=[];{let s=17;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<420;i++){const a=r()*Math.PI*2,q=r(),d=R0+200+q*1500,rad=(450+r()*1500)*(1.25-q*.5);RING.push([Math.cos(a)*d,Math.sin(a)*d,rad])}for(let i=0;i<260;i++){const a=r()*Math.PI*2,d=R0+900+r()*9000,rad=700+r()*1900;RING.push([Math.cos(a)*d,Math.sin(a)*d,rad])}RING.sort((a,b)=>depth(a[0],a[1])-depth(b[0],b[1]))}
// ---- projection ----
function mat(v,w,h){const s=v.s,vpx=v.x,vpy=-v.y,vx=vpx*CB+vpy*SB,vy=vpx*SB-vpy*CB;return[s*CB,-s*KC*SB,s*SB,s*KC*CB,w/2-s*vx,h/2+s*KC*vy]}
const pj=(m,px,py)=>[m[0]*px+m[2]*py+m[4],m[1]*px+m[3]*py+m[5]];
function unpj(m,X,Y){const det=m[0]*m[3]-m[1]*m[2],dx=X-m[4],dy=Y-m[5];return[(m[3]*dx-m[2]*dy)/det,(-m[1]*dx+m[0]*dy)/det]}
const setM=(g,m,k=DPR,lift=0)=>g.setTransform(k*m[0],k*m[1],k*m[2],k*m[3],k*m[4],k*(m[5]-lift));
// ---- canvases ----
// the base picture (bc), its night lights (lc) and its floodlight map (mc) exist twice: the front set is shown every frame while
// the back set (…2) is drawn a little each frame by renderBaseG, and the two are swapped when a new base is complete
const cv=$('cv'),fig=$('fig'),cx=cv.getContext('2d'),mkc=()=>{const c=document.createElement('canvas');return[c,c.getContext('2d')]},tmc=document.createElement('canvas'),tmx=tmc.getContext('2d'),kc=document.createElement('canvas'),kx=kc.getContext('2d'),[fc,fx]=mkc(),LMQ=4;
let [bc,bx]=mkc(),[lc,lx]=mkc(),[mc,mx]=mkc(),[bc2,bx2]=mkc(),[lc2,lx2]=mkc(),[mc2,mx2]=mkc(),BG=null;
let lastMove=0;let W=0,H=0,DPR=1,dirty=true,bv=null,lastBase=0,parts=[];let MARGIN=1.5;let BPAT=null,BPV=null;const BGMS=6;
function resize(){const dp=devicePixelRatio||1;DPR=Math.min(Q.dpr,dp>=2?dp/2:Math.min(dp,1.5));MARGIN=Q.mg;cv.style.imageRendering=dp>=2?'pixelated':'auto';W=fig.clientWidth;H=fig.clientHeight;cv.width=W*DPR;cv.height=H*DPR;bc.width=lc.width=bc2.width=lc2.width=Math.round(W*MARGIN*DPR);bc.height=lc.height=bc2.height=lc2.height=Math.round(H*MARGIN*DPR);mc.width=mc2.width=Math.ceil(W*MARGIN/LMQ);mc.height=mc2.height=Math.ceil(H*MARGIN/LMQ);kc.width=mc.width;kc.height=mc.height;parts=[];dirty=true;BG=null;bv=null}
const smin=()=>Math.min(W,H/KC)/(2*(R0+1500));
function txt(g,t,x,y,col,align='left',font='12px Galmuri11,sans-serif'){g.font=font;g.textAlign=align;x=Math.round(x);y=Math.round(y);g.fillStyle=K.halo;for(const [a,b] of[[-1,0],[1,0],[0,-1],[0,1],[1,1]])g.fillText(t,x+a,y+b);g.fillStyle=col;g.fillText(t,x,y)}
// ---- buildings ----
// parallel lines across a roof: direction (dx,dy), one every `step` metres
// Transport Centre skin on one shell layer: the glazed delta and the wing glass strips as they lie at this layer's height
// Terminal 2 Transport Centre shell (v65): a diamond lattice over every level band, laid out from one point so that the bands read as one skin;
// the white rim with its green line where a band reaches the roof edge; the skylight with its white rim and cap and its glass (own lattice)
// Terminal 2 Transport Centre shell (v65): one curved surface (see s1.js), lit from the sun's side, with the diamond lattice bent over it, the
// drop-shaped skylight (white rim and cap, teal glass) on the crown, the white rim with its green line round the edge and the fascia under it
function drawT2S(g,b,s,lw){const f=M.t2f;if(!f)return;const w=Math.max(lw*.4,.32),gr=g.createLinearGradient(f.lit[0],f.lit[1],f.lit[2],f.lit[3]);
 gr.addColorStop(0,'rgba(22,30,40,.22)');gr.addColorStop(.5,'rgba(120,130,140,0)');gr.addColorStop(1,'rgba(255,255,255,.2)');
 g.fillStyle=b.col;g.fill(f.E);g.fillStyle=gr;g.fill(f.E);g.lineJoin='round';
 if(s>.3){g.save();g.clip(f.E);g.strokeStyle='rgba(232,239,243,.34)';g.lineWidth=w;g.stroke(f.lat);g.restore()}
 g.fillStyle='#eef1f0';g.fill(f.K);g.fillStyle='#3fa79b';g.fill(f.G);
 if(s>.3){g.save();g.clip(f.G);g.fillStyle=gr;g.fill(f.G);g.strokeStyle='rgba(214,246,240,.5)';g.lineWidth=w;g.stroke(f.lat);g.restore();g.strokeStyle='rgba(120,134,140,.55)';g.lineWidth=Math.max(lw*.5,.4);g.stroke(f.K)}
 g.fillStyle='#f2f5f4';g.fill(f.rim,'evenodd');g.strokeStyle='#4f9c7a';g.lineWidth=.8;g.stroke(f.grn);
 const FC=['#f6f8f7','#dfe5e4','#bfc8c9'];for(let i=0;i<3;i++){g.fillStyle=FC[i];g.fill(f.fas[i])}}
function tcSkin(g,b,R,lw){const f=M.tcf,w=b.h<=10.5&&b.h>=9.2;if(b.h<10.4&&!w)return;g.save();g.clip(R,'evenodd');g.translate(UP[0]*b.h,UP[1]*b.h);
 if(b.h>=10.4){g.fillStyle=b.gc;g.fill(f.G);g.save();g.clip(f.G);g.strokeStyle='rgba(214,232,244,.36)';g.lineWidth=Math.max(lw*.5,.5);g.stroke(f.Gr);g.restore()}
 if(w){g.fillStyle=b.wg;g.fill(f.W);g.save();g.clip(f.W);g.strokeStyle='rgba(226,238,246,.5)';g.lineWidth=Math.max(lw*.4,.4);g.stroke(f.Wr);g.restore()}g.restore()}
// one eye-shaped window band of the head: pointed at both ends, along the face and as tall as the band
function tcEye(w){if(w.e)return w.e;const [x,y,zm,hz,wd,dx,dy]=w,p=new Path2D(),m=new DOMMatrix([dx*wd,dy*wd,UP[0]*hz,UP[1]*hz,x+UP[0]*zm,y+UP[1]*zm]),q=new Path2D();
 q.moveTo(-1,0);q.quadraticCurveTo(0,2,1,0);q.quadraticCurveTo(0,-2,-1,0);q.closePath();p.addPath(q,m);return w.e=p}
// the eye-shaped window bands of the head, on the shell layers they cross (walls and the thin ledges between them; the layers above cover the rest)
function tcWin(g,b,col,edge,lw){const f=M.tcf;if(!f||!b.walls)return;let on=0;
 for(let i=0;i<f.win.length;i++){const [,,zm,hz]=f.win[i];if(zm+hz<=b.z0||zm-hz>=b.h)continue;
  if(!on){if(!b.wa){b.wa=new Path2D();for(const p of b.walls)b.wa.addPath(p);b.wa.addPath(b.roof)}g.save();g.clip(b.wa);on=1}
  const e=tcEye(f.win[i]);g.fillStyle=col;g.fill(e);g.strokeStyle=edge;g.lineWidth=Math.max(lw*.5,.5);g.stroke(e)}
 if(on)g.restore()}
function hatch(g,b,R,dx,dy,step,col,lw,o){const cx=(o?o[0]:b.cx)+UP[0]*b.h,cy=(o?o[1]:b.cy)+UP[1]*b.h,L=(o?Math.hypot(b.cx-o[0],b.cy-o[1]):0)+b.sz*.75+12,nx=-dy,ny=dx;g.save();g.clip(R,'evenodd');g.strokeStyle=col;g.lineWidth=lw;g.beginPath();for(let d=-L;d<=L;d+=step){const x=cx+nx*d,y=cy+ny*d;g.moveTo(x-dx*L,y-dy*L);g.lineTo(x+dx*L,y+dy*L)}g.stroke();g.restore()}
function ribs(g,b,c,step,col,lw,r0,r1){const ox=c[0]+UP[0]*b.h,oy=c[1]+UP[1]*b.h;g.save();g.clip(b.roof,'evenodd');g.strokeStyle=col;g.lineWidth=lw;g.beginPath();for(let a=0;a<Math.PI*2;a+=step){g.moveTo(ox+Math.cos(a)*r0,oy+Math.sin(a)*r0);g.lineTo(ox+Math.cos(a)*r1,oy+Math.sin(a)*r1)}g.stroke();g.restore()}
function patFill(g,path,img,sc,alpha,rot=0){const p=g.createPattern(img,'repeat');p.setTransform(new DOMMatrix().rotate(rot).scale(sc));g.fillStyle=p;g.globalAlpha=alpha;g.fill(path,'evenodd');g.globalAlpha=1}
function drawTower(g,b,s,snow){const px=b.px,py=b.py,W0=snow?'#f4f6f6':'#eceeea',GL='#2c4f5b';
 const P=(a,r,z)=>[px+Math.cos(a)*r+UP[0]*z,py+Math.sin(a)*r+UP[1]*z];
 // one ring of n faces from z0 (radius r0) to z1 (radius r1), lit by face; top cap optional
 const ring=(n,r0,r1,z0,z1,col,cap,a0=Math.PI/n,deco)=>{for(let i=0;i<n;i++){const a=a0+i*2*Math.PI/n,b2=a+2*Math.PI/n,am=(a+b2)/2,nx=Math.cos(am),ny=Math.sin(am);if(nx*CAM[0]+ny*CAM[1]<=0)continue;const l=nx*LIT[0]+ny*LIT[1];
   g.fillStyle=shade(col,l>.35?1:l>-.35?.86:.7);g.beginPath();g.moveTo(...P(a,r0,z0));g.lineTo(...P(b2,r0,z0));g.lineTo(...P(b2,r1,z1));g.lineTo(...P(a,r1,z1));g.closePath();g.fill();if(deco)deco(a,b2,l)}
  if(cap){g.fillStyle=cap;g.beginPath();for(let i=0;i<n;i++){const q=P(a0+i*2*Math.PI/n,r1,z1);i?g.lineTo(...q):g.moveTo(...q)}g.closePath();g.fill()}};
 const ln=(a,r0,z0,r1,z1,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(...P(a,r0,z0));g.lineTo(...P(a,r1,z1));g.stroke()};
 // shadow of the shaft and head
 g.fillStyle='rgba(18,22,16,.3)';g.beginPath();g.moveTo(px-7,py);g.lineTo(px+7,py);g.lineTo(px+SHD[0]*96+12,py+SHD[1]*96);g.lineTo(px+SHD[0]*96-12,py+SHD[1]*96);g.fill();
 // base building: low glass podium with a white roof
 ring(8,24,24,0,11,'#7f8f97','#d9dcd8');ring(8,24,25,11,12.2,W0,shade(W0,.93));
 // shaft: a slim white octagon with a dark slot of windows on the side facing the airfield
 ring(8,8,6.2,12,74,W0,null,Math.PI/8,(a,b2,l)=>{if(l>-.35&&l<.6){const m=(a+b2)/2;g.strokeStyle='rgba(40,62,70,.85)';g.lineWidth=1.4;g.beginPath();g.moveTo(...P(m,7.6,16));g.lineTo(...P(m,6.3,71));g.stroke()}});
 for(const z of[30,48,66])ring(8,7.4+(74-z)*.0,7.4-(z-12)*.029,z,z+.8,shade(W0,.9),null);
 // flared neck up to the equipment floors
 ring(16,6.2,11.5,74,81,W0,null);
 ring(16,11.5,11.5,81,87,W0,shade(W0,.95),Math.PI/16,(a,b2,l)=>{g.strokeStyle='rgba(44,70,80,.75)';g.lineWidth=.9;g.beginPath();g.moveTo(...P(a,11.6,84.2));g.lineTo(...P(b2,11.6,84.2));g.stroke()});
 // catwalk, then the outward-leaning glass cab with mullions
 ring(16,13.2,13.2,87,87.8,'#9aa3a4','#b9c0c0');
 ring(16,11.2,13,87.8,95.5,GL,null,Math.PI/16,(a,b2,l)=>{ln(a,11.2,87.8,13,95.5,'rgba(220,232,232,.85)',.45);g.strokeStyle='rgba(170,220,230,.35)';g.lineWidth=.6;g.beginPath();g.moveTo(...P(a,11.6,90));g.lineTo(...P(b2,11.6,90));g.stroke()});
 // roof cap, radar dome and mast
 ring(16,13.8,13.8,95.5,97,W0,shade(W0,1.02));ring(16,9,6.5,97,99.2,shade(W0,.95),shade(W0,1.04));
 {const c=P(0,0,101.5);g.fillStyle=W0;g.beginPath();g.arc(c[0],c[1],3.2,0,7);g.fill();g.strokeStyle='#8c9696';g.lineWidth=.35;g.stroke()}
 g.strokeStyle='#c9cfcf';g.lineWidth=.8;g.beginPath();g.moveTo(...P(0,0,99));g.lineTo(...P(0,0,112));g.stroke();
 g.fillStyle='#d23a2c';const tip=P(0,0,112);g.fillRect(tip[0]-.7,tip[1]-.7,1.4,1.4)}
const TERM={t1:1,t1v:1,t2:1,t2v:1,cc:1,ccv:1,tc:1,tcp:1,tcx:1,tcd:1,tcg:1,tck:1,tcc:1,t2c:1,t2g:1,t2s:1,t2w:1};
// a trim or skylight line drawn on a roof at height h
function onRoof(g,list,h,col,w,dash){if(!list)return;g.save();g.translate(UP[0]*h,UP[1]*h);g.strokeStyle=col;g.lineWidth=w;g.lineJoin='round';if(dash)g.setLineDash(dash);for(const f of list)g.stroke(f.p);g.restore()}
// Terminal 1 main hall: a row of silver vaults fanning around the transport centre, split by narrow teal skylights
// Terminal 1 hall roof: silver bays between the two end walls, fanning out from the centre of the hall's arcs, a glazed strip in each joint,
// panel seams and the ridge. Each roof layer draws the part that lies on it.
function t1Vault(g,b,R,lw){const G=M.t1g;if(!G)return;const ox=G.o[0]+UP[0]*b.h,oy=G.o[1]+UP[1]*b.h,r0=G.r1-8,r1=G.rv+8,rm=(r0+r1)/2,aE=G.a0+G.st*G.n;g.save();g.clip(R,'evenodd');
 for(let i=0;i<G.n;i++){const a=G.a0+i*G.st,a1=a+G.st,gr=g.createLinearGradient(ox+Math.cos(a)*rm,oy+Math.sin(a)*rm,ox+Math.cos(a1)*rm,oy+Math.sin(a1)*rm);
  gr.addColorStop(0,'#a2a8ab');gr.addColorStop(.22,'#cdd2d4');gr.addColorStop(.5,'#eef0f0');gr.addColorStop(.78,'#cdd2d4');gr.addColorStop(1,'#a2a8ab');g.fillStyle=gr;
  const p=i?0:.05,q=i<G.n-1?0:.05;g.beginPath();g.arc(ox,oy,r1,a-p,a1+q);g.arc(ox,oy,r0,a1+q,a-p,true);g.closePath();g.fill()}
 const rg=g.createRadialGradient(ox,oy,G.r1,ox,oy,G.rv);rg.addColorStop(0,'rgba(40,60,62,.3)');rg.addColorStop(.22,'rgba(40,60,62,0)');rg.addColorStop(.6,'rgba(255,255,255,.14)');rg.addColorStop(1,'rgba(60,84,84,.24)');g.fillStyle=rg;g.fillRect(ox-r1,oy-r1,r1*2,r1*2);
 g.strokeStyle='rgba(120,135,138,.35)';g.lineWidth=Math.max(lw*.5,.8);g.beginPath();for(let r=G.r1+9;r<G.rv;r+=11){g.moveTo(ox+Math.cos(G.a0)*r,oy+Math.sin(G.a0)*r);g.arc(ox,oy,r,G.a0,aE)}g.stroke();
 g.strokeStyle='rgba(246,249,249,.6)';g.lineWidth=Math.max(lw*.6,1);g.beginPath();g.arc(ox,oy,(G.r1+G.rv)/2,G.a0,aE);g.stroke();
 const ray=(c,w,ra,rb,cap)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=cap;g.beginPath();for(let i=1;i<G.n;i++){const a=G.a0+i*G.st;g.moveTo(ox+Math.cos(a)*ra,oy+Math.sin(a)*ra);g.lineTo(ox+Math.cos(a)*rb,oy+Math.sin(a)*rb)}g.stroke()};
 ray('rgba(96,112,116,.5)',Math.max(lw*.5,.7),r0,r1,'butt');ray('#5d9686',Math.max(lw*1.2,5),G.r1+17,G.rv-13,'round');ray('rgba(176,220,208,.9)',Math.max(lw*.5,2),G.r1+18,G.rv-14,'round');g.lineCap='butt';
 g.restore();if(!b.layer){g.strokeStyle='#7fa79a';g.lineWidth=Math.max(lw*1.4,4);g.stroke(R)}}
// Concourse centre block: a low vault along the building with three glazed strips across it
function ccVault(g,b,R,lw){const G=M.ccg;if(!G)return;const cx=G.c[0]+UP[0]*b.h,cy=G.c[1]+UP[1]*b.h,[ux,uy]=G.u,nx=-uy,ny=ux,w=G.W/2,l=G.L/2;g.save();g.clip(R,'evenodd');
 const gr=g.createLinearGradient(cx-nx*w,cy-ny*w,cx+nx*w,cy+ny*w);gr.addColorStop(0,'#98a4a3');gr.addColorStop(.25,'#c9d2d0');gr.addColorStop(.5,'#ecf0ee');gr.addColorStop(.75,'#c9d2d0');gr.addColorStop(1,'#98a4a3');g.fillStyle=gr;g.fillRect(cx-l-w,cy-l-w,(l+w)*2,(l+w)*2);
 g.strokeStyle='rgba(120,135,138,.32)';g.lineWidth=Math.max(lw*.5,.8);g.beginPath();for(let d=-w+8;d<w;d+=8){g.moveTo(cx+nx*d-ux*l,cy+ny*d-uy*l);g.lineTo(cx+nx*d+ux*l,cy+ny*d+uy*l)}g.stroke();
 const bar=(c,wd,e)=>{g.strokeStyle=c;g.lineWidth=wd;g.lineCap='round';g.beginPath();for(const d of[-31,0,31]){g.moveTo(cx+ux*d-nx*e,cy+uy*d-ny*e);g.lineTo(cx+ux*d+nx*e,cy+uy*d+ny*e)}g.stroke()};
 bar('#5d9686',Math.max(lw*1.2,7),24);bar('rgba(176,220,208,.9)',Math.max(lw*.6,3.6),23);g.lineCap='butt';g.restore();if(!b.layer){g.strokeStyle='#7fa79a';g.lineWidth=Math.max(lw*1.2,3);g.stroke(R)}}
// skylight strips along the centre line of a teal roof (46 m of glass, 16 m of roof), and the masts with their stays
function skyl(g,k,h,lw,s){const L=M.trim[k];if(!L)return;g.save();g.translate(UP[0]*h,UP[1]*h);g.lineCap='butt';g.lineJoin='round';
 const st=(c,w,d,o)=>{g.strokeStyle=c;g.lineWidth=w;g.setLineDash(d);g.lineDashOffset=o;for(const f of L)g.stroke(f.p)};
 st('#4e8577',Math.max(lw*1.1,8.5),[46,16],0);st('#8cc3ba',Math.max(lw*.7,5.5),[43,19],-1.5);st('rgba(238,250,246,.6)',Math.max(lw*.3,.7),[1.2,3.4],0);g.setLineDash([]);g.lineDashOffset=0;g.restore();
 const m=M.mast[k];if(m&&s>.4){g.strokeStyle='rgba(232,240,238,.55)';g.lineWidth=Math.max(lw*.3,.45);g.stroke(m.c);g.strokeStyle='#f3f5f4';g.lineWidth=Math.max(lw*.7,1.3);g.lineCap='round';g.stroke(m.p);g.lineCap='butt'}}
// ---- building detail, built on first use when the view is close: window bands on the walls the camera sees,
// a light parapet rim and plant rooms on flat roofs, a ridge with a lit and a shaded slope on houses ----
const RD={b:1,a:1,o:1,k:1,r:1},inPoly=(d,x,y)=>{let c=false;for(let i=0,j=d.length-2;i<d.length;j=i,i+=2)if((d[i+1]>y)!==(d[j+1]>y)&&x<(d[j]-d[i])*(y-d[i+1])/(d[j+1]-d[i+1])+d[i])c=!c;return c};
function bldGeo(b){if(b.geo)return b.geo;const d=b.pts[0];let ar=0,bl=0,ax=[1,0];for(let i=0;i<d.length-2;i+=2){ar+=d[i]*d[i+3]-d[i+2]*d[i+1];const el=Math.hypot(d[i+2]-d[i],d[i+3]-d[i+1]);if(el>bl){bl=el;ax=[(d[i+2]-d[i])/el,(d[i+3]-d[i+1])/el]}}
 const ext=()=>{let a0=1e9,a1=-1e9,n0=1e9,n1=-1e9;for(let i=0;i<d.length;i+=2){const a=d[i]*ax[0]+d[i+1]*ax[1],n=-d[i]*ax[1]+d[i+1]*ax[0];a0=Math.min(a0,a);a1=Math.max(a1,a);n0=Math.min(n0,n);n1=Math.max(n1,n)}return[a0,a1,n0,n1]};
 let e=ext();if(e[3]-e[2]>e[1]-e[0]){ax=[-ax[1],ax[0]];e=ext()}return b.geo={ar:Math.abs(ar)/2,ax,a0:e[0],a1:e[1],n0:e[2],n1:e[3]}}
function winOf(b){if(b.win!==undefined)return b.win;const z0=b.z0||0,H=b.h-z0;if(!b.pts||!b.walls||H<3.2||NOFL[b.kind]||TERM[b.kind])return b.win=null;
 const P=new Path2D(),N=new Path2D(),nf=Math.max(1,Math.round((H-.8)/3.3)),fh=(H-.8)/nf,lit=.22+b.hash*.3;let any=0,sd=Math.floor(b.hash*2147483646)+1;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
 for(const d of b.pts){let ar=0;for(let i=0;i<d.length-2;i+=2)ar+=d[i]*d[i+3]-d[i+2]*d[i+1];const sg=ar>0?1:-1;
  for(let i=0;i<d.length-2;i+=2){const ax=d[i],ay=d[i+1],ex=d[i+2]-ax,ey=d[i+3]-ay,el=Math.hypot(ex,ey);if(el<4.5||sg*(ey*CAM[0]-ex*CAM[1])/el<=.02)continue;
   const mg=Math.min(1.8,el*.14),ux=ex/el,uy=ey/el,nw=Math.floor((el-mg*2+1.2)/2.9);for(let f=0;f<nf;f++){const z=z0+.8+(f+.52)*fh;P.moveTo(ax+ux*mg+UP[0]*z,ay+uy*mg+UP[1]*z);P.lineTo(ax+ex-ux*mg+UP[0]*z,ay+ey-uy*mg+UP[1]*z);any=1;
    for(let k=0;k<nw;k++){if(rn()>lit)continue;const t=mg+k*2.9;N.moveTo(ax+ux*t+UP[0]*z,ay+uy*t+UP[1]*z);N.lineTo(ax+ux*(t+1.7)+UP[0]*z,ay+uy*(t+1.7)+UP[1]*z)}}}}
 b.winN=N;return b.win=any?P:null}
// rooftop plant: stair and lift cores, a water tank beside some apartment cores, condenser banks with fans, a cooling tower on big roofs
function roofUnits(b,G){if(b.ru)return b.ru;const out=[],{ax,a0,a1,n0,n1}=G,nx=-ax[1],ny=ax[0],La=a1-a0,Ln=n1-n0,d=b.pts[0],apt=b.kind==='a'&&b.h>=20;let sd=Math.floor(b.hash*2147483646)+7;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
 const fits=(x,y,L,W)=>{for(const [p,q] of[[0,0],[1,1],[1,-1],[-1,1],[-1,-1]])if(!inPoly(d,x+ax[0]*L*.6*p+nx*W*.6*q,y+ax[1]*L*.6*p+ny*W*.6*q))return false;return true};
 const add=(fa,fn,L,W,hh,t)=>{const a=a0+La*fa,n=n0+Ln*fn,x=ax[0]*a+nx*n,y=ax[1]*a+ny*n;for(const o of out)if(Math.hypot(o[0]-x,o[1]-y)<(Math.max(o[2],o[3])+Math.max(L,W))*.55)return;if(fits(x,y,L,W))out.push([x,y,L,W,hh,t])};
 if(apt){const n=Math.max(1,Math.round(La/26));for(let i=0;i<n;i++){const f=(i+.5)/n;add(f,.5,5.6,4.4,3,'core');if(rn()<.5)add(f+4.6/La,.5+3.2/Ln,2,2,1.7,'tank')}}
 else{const mid=G.ar>900,big=G.ar>2600,q=Math.sqrt(G.ar);
  add(.16+rn()*.14,.3+rn()*.4,Math.min(7,3.6+q*.05),Math.min(5,3+q*.03),2.6,'core');
  if(mid){const L=Math.min(14,4+q*.12);add(.55+rn()*.15,.25+rn()*.5,L,Math.min(4,2.2+L*.1),1.3,'ac')}else add(.6,.5,2.6,1.8,1.1,'ac');
  if(big){add(.84,.3+rn()*.4,6,6,2.4,'ct');if(G.ar>6000)add(.38,.78,Math.min(18,La*.25),2.4,1.1,'ac')}}
 return b.ru=out}
// a house roof cut along its ridge into the slope toward the light and the slope away from it (cached, drawn without clipping)
function gableOf(b,G){if(b.gb)return b.gb;const {ax,a0,a1,n0,n1}=G,nx=-ax[1],ny=ax[0],nm=(n0+n1)/2,ox=UP[0]*b.h,oy=UP[1]*b.h,d=b.pts[0],N=d.length/2-(d[0]===d[d.length-2]&&d[1]===d[d.length-1]?1:0),lit=nx*LIT[0]+ny*LIT[1],hv=[];
 for(const sg of[1,-1]){const P=new Path2D();let k=0;for(let i=0;i<N;i++){const q=(i+1)%N,px=d[i*2],py=d[i*2+1],qx=d[q*2],qy=d[q*2+1],da=sg*(px*nx+py*ny-nm),db=sg*(qx*nx+qy*ny-nm);if(da<=0){k++?P.lineTo(px+ox,py+oy):P.moveTo(px+ox,py+oy)}if((da<0)!==(db<0)&&da!==db){const t=da/(da-db),x=px+(qx-px)*t+ox,y=py+(qy-py)*t+oy;k++?P.lineTo(x,y):P.moveTo(x,y)}}P.closePath();hv.push(P)}
 const rd=new Path2D();rd.moveTo(ax[0]*(a0+.8)+nx*nm+ox,ax[1]*(a0+.8)+ny*nm+oy);rd.lineTo(ax[0]*(a1-.8)+nx*nm+ox,ax[1]*(a1-.8)+ny*nm+oy);return b.gb={lo:hv[0],hi:hv[1],rd,lit}}
function roofDetail(g,b,R,lw,s){const G=bldGeo(b),{ax}=G,ox=UP[0]*b.h,oy=UP[1]*b.h;
 if(G.ar<340&&b.h-(b.z0||0)<=10.5&&b.kind==='b'){const gb=gableOf(b,G);g.fillStyle=gb.lit<0?'rgba(255,255,255,.17)':'rgba(12,18,24,.18)';g.fill(gb.lo);g.fillStyle=gb.lit>0?'rgba(255,255,255,.17)':'rgba(12,18,24,.18)';g.fill(gb.hi);
  g.strokeStyle='rgba(255,255,255,.42)';g.lineWidth=Math.max(lw*.6,.35);g.stroke(gb.rd);return}
 if(s<=.7)return;g.save();g.clip(R,'evenodd');g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=Math.min(2.6,Math.max(1.3,Math.sqrt(G.ar)*.05))*2;g.stroke(R);g.restore();
 if(G.ar>300){const dark=parseInt(b.col.slice(1,3),16)<110,fan=s>1;for(const [x,y,L,W,hh,t] of roofUnits(b,G)){g.fillStyle='rgba(16,20,14,.26)';boxShadow(g,x+ox,y+oy,ax[0],ax[1],L,W,hh*1.6);
  const core=t==='core';box3(g,x,y,ax[0],ax[1],L,W,b.h,hh,core?(dark?'#8e9498':shade(b.col,.97)):t==='tank'?'#b7c4cb':t==='ct'?'#d0d5d6':'#c9cecf',core?(dark?'#7b8185':shade(b.col,.86)):t==='tank'?'#d6e0e4':t==='ct'?'#e1e5e5':'#e2e5e6');
  if(fan&&(t==='ac'||t==='ct')){const z=b.h+hh,n=t==='ct'?1:Math.max(1,Math.floor(L/2.6)),rr=t==='ct'?W*.36:Math.min(W*.34,1.05);for(let i=0;i<n;i++){const f=(i+.5)/n-.5,px=x+ax[0]*L*f+UP[0]*z,py=y+ax[1]*L*f+UP[1]*z;g.fillStyle='#4a5256';g.beginPath();g.arc(px,py,rr,0,7);g.fill();g.fillStyle='#9aa2a6';g.beginPath();g.arc(px,py,rr*.3,0,7);g.fill()}}}}}
// ---- hotel facades, rooftop gardens and the Inspire glass dome (v59) ----
// FAC per kind: [vertical spacing m (0 none), colour, width m, horizontal band spacing m (0 none), crown/cornice colour]
const FAC={hyw:[3,'rgba(226,240,250,.4)',.18,0,'rgba(236,244,250,.7)'],hye:[3,'rgba(226,240,250,.34)',.18,0,'rgba(236,244,250,.7)'],nst:[2.2,'rgba(34,36,38,.55)',.35,0,'rgba(206,208,204,.85)'],
 par:[3.6,'rgba(255,252,242,.62)',.6,0,'rgba(255,250,238,.92)'],pal:[4.4,'rgba(255,252,242,.5)',.55,0,'rgba(255,250,238,.85)'],pcv:[6,'rgba(255,252,242,.42)',.5,0,'rgba(250,246,236,.8)'],
 ins:[0,'rgba(250,247,240,.9)',1.05,6.6,'rgba(226,229,231,.95)']};
function facOf(b){if(b.fac!==undefined)return b.fac;const F=FAC[b.kind];if(!F||!b.pts||!b.walls)return b.fac=null;const sp=F[0],hs=F[3],z0=b.z0||0,h=b.h,V=new Path2D(),C=new Path2D();
 for(const d of b.pts){let ar=0;for(let i=0;i<d.length-2;i+=2)ar+=d[i]*d[i+3]-d[i+2]*d[i+1];const sg=ar>0?1:-1;
  for(let i=0;i<d.length-2;i+=2){const ax=d[i],ay=d[i+1],ex=d[i+2]-ax,ey=d[i+3]-ay,el=Math.hypot(ex,ey);if(el<3||sg*(ey*CAM[0]-ex*CAM[1])/el<=.02)continue;const ux=ex/el,uy=ey/el;
   if(sp)for(let t=(el%sp)/2+sp/2;t<el-.3;t+=sp){const x=ax+ux*t,y=ay+uy*t;V.moveTo(x+UP[0]*(z0+.6),y+UP[1]*(z0+.6));V.lineTo(x+UP[0]*(h-1.6),y+UP[1]*(h-1.6))}
   if(hs)for(let z=z0+5;z<h-4;z+=hs){V.moveTo(ax+UP[0]*z,ay+UP[1]*z);V.lineTo(ax+ex+UP[0]*z,ay+ey+UP[1]*z)}
   const zc=h-(hs?2:.9);C.moveTo(ax+UP[0]*zc,ay+UP[1]*zc);C.lineTo(ax+ex+UP[0]*zc,ay+ey+UP[1]*zc)}}
 return b.fac={V,C}}
function facDraw(g,b,lw){const f=facOf(b);if(!f)return;const F=FAC[b.kind];g.lineCap='butt';g.strokeStyle=F[1];g.lineWidth=Math.max(F[2],lw*.45);g.stroke(f.V);g.strokeStyle=F[4];g.lineWidth=Math.max(F[3]?3:1.1,lw*.8);g.stroke(f.C)}
// the dome: a stack of thin rings (a smooth silhouette in this view), a highlight toward the light and the glass grid
function domeOf(b){if(b.dmP)return b.dmP;const cx=b.cx,cy=b.cy,r=(b.x1-b.x0)/2,z0=b.z0||0,H=b.h-z0,N=16,S=new Path2D(),G=new Path2D(),cp=[];
 for(let i=0;i<=N;i++){const u=i/N,rr=r*Math.sqrt(Math.max(0,1-u*u)),z=z0+H*u;cp.push([rr,z]);if(rr>.3){S.moveTo(cx+rr+UP[0]*z,cy+UP[1]*z);S.arc(cx+UP[0]*z,cy+UP[1]*z,rr,0,Math.PI*2)}}
 for(let k=0;k<16;k++){const a=k*Math.PI/8,ca=Math.cos(a),sa=Math.sin(a);for(let i=0;i<N;i++){const [rr,z]=cp[i],x=cx+ca*rr+UP[0]*z,y=cy+sa*rr+UP[1]*z;i?G.lineTo(x,y):G.moveTo(x,y)}}
 for(const u of[.22,.45,.66,.84]){const rr=r*Math.sqrt(1-u*u),z=z0+H*u;G.moveTo(cx+rr+UP[0]*z,cy+UP[1]*z);G.arc(cx+UP[0]*z,cy+UP[1]*z,rr,0,Math.PI*2)}
 const zt=z0+H*.55;return b.dmP={S,G,hx:cx+LIT[0]*r*.45+UP[0]*zt,hy:cy+LIT[1]*r*.45+UP[1]*zt,r}}
function drawDome(g,b,s,lw){const d=domeOf(b);g.fillStyle='#2d5a96';g.fill(d.S);g.save();g.clip(d.S);const gr=g.createRadialGradient(d.hx,d.hy,0,d.hx,d.hy,d.r*1.5);gr.addColorStop(0,'rgba(232,244,255,.85)');gr.addColorStop(.3,'rgba(150,192,238,.4)');gr.addColorStop(.75,'rgba(30,60,110,.1)');gr.addColorStop(1,'rgba(8,24,60,.4)');g.fillStyle=gr;g.fill(d.S);
 if(s>.2){g.strokeStyle='rgba(206,228,255,.5)';g.lineWidth=Math.max(lw*.5,.22);g.stroke(d.G)}g.restore()}
// a garden deck: planting texture, a pool on the larger decks, round shrubs with a lit side
function gardenOf(b,wp=true){if(b.gd)return b.gd;const G=bldGeo(b),d=b.pts[0],sh=[];let sd=Math.floor(b.hash*2147483646)+1;const rn=()=>(sd=sd*16807%2147483647)/2147483647,n=Math.min(90,Math.round(G.ar/150));
 let pool=null;if(wp&&G.ar>9000){const ca=(G.a0+G.a1)/2,cn=(G.n0+G.n1)/2,ax=G.ax,nx=-ax[1],ny=ax[0],x=ax[0]*ca+nx*cn,y=ax[1]*ca+ny*cn;if(inPoly(d,x,y))pool=[x,y,Math.min(34,(G.a1-G.a0)*.3),Math.min(13,(G.n1-G.n0)*.2)]}
 for(let i=0,t=0;i<n&&t<n*6;t++){const x=b.x0+rn()*(b.x1-b.x0),y=b.y0+rn()*(b.y1-b.y0),r=1.6+rn()*2.2;if(!inPoly(d,x,y)||(pool&&Math.hypot(x-pool[0],y-pool[1])<pool[2]*.62+r))continue;sh.push([x,y,r]);i++}
 return b.gd={sh:sh.sort((p,q)=>depth(p[0],p[1])-depth(q[0],q[1])),pool}}
function drawGarden(g,b,R,lw,s){const gd=gardenOf(b,b.kind==='pgd'),G=bldGeo(b),ox=UP[0]*b.h,oy=UP[1]*b.h;patFill(g,R,TX.patch,.5,.55);
 if(gd.pool){const [x,y,L,W]=gd.pool,ax=G.ax,nx=-ax[1],ny=ax[0];g.beginPath();for(const [a,c] of[[1,1],[1,-1],[-1,-1],[-1,1]])g.lineTo(x+ax[0]*L/2*a+nx*W/2*c+ox,y+ax[1]*L/2*a+ny*W/2*c+oy);g.closePath();g.strokeStyle='#eceee8';g.lineWidth=2.6;g.lineJoin='round';g.stroke();g.fillStyle='#4cb0c6';g.fill();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=Math.max(lw*.5,.3);g.stroke()}
 if(s>.45)for(const [x,y,r] of gd.sh){const X=x+ox+UP[0]*1.6,Y=y+oy+UP[1]*1.6;g.fillStyle='rgba(16,26,10,.32)';g.beginPath();g.arc(x+ox+SHD[0]*2,y+oy+SHD[1]*2,r,0,7);g.fill();g.fillStyle='#4b6d35';g.beginPath();g.arc(X,Y,r,0,7);g.fill();g.fillStyle='rgba(176,204,116,.5)';g.beginPath();g.arc(X+LIT[0]*r*.35,Y+LIT[1]*r*.35,r*.5,0,7);g.fill()}}
// second pass of a wrapping building (see the draw order in s1.js): it is drawn whole, with whatever stands on it, into a scratch canvas, so its
// see-through roof patterns are already laid over its own paint, and that picture is put down inside the clip band; pixels that get it twice look the same
let CLIPC=null;  // shared scratch for big bands; a band's picture is kept on its entry while the view stands still (frames redraw it near traffic)
// Far buildings that stand only a pixel or two high on screen are not drawn one by one but 2 km square by 2 km square:
// the walls of all of them in three fills (one per shade, in the commonest wall colours), then the roofs, one path per
// roof colour. FARLOW says which buildings that covers at a given scale; the taller ones are drawn singly on top.
let FARC=null,FARW=null;const FARLOW=(b,s)=>b.far&&!b.z0&&s<.5&&b.h*HB*s<2.5;
function farChunks(){if(FARC)return FARC;const C=new Map(),n=new Map();for(const b of M.bld){if(!b.far||b.z0)continue;const k=Math.floor(b.cx/2000)+','+Math.floor(b.cy/2000);let c=C.get(k);if(!c)C.set(k,c={x0:1e9,y0:1e9,x1:-1e9,y1:-1e9,cols:new Map(),W:[new Path2D(),new Path2D(),new Path2D()],all:new Path2D()});
  c.x0=Math.min(c.x0,b.bx0-b.h);c.x1=Math.max(c.x1,b.bx1+b.h);c.y0=Math.min(c.y0,b.by0-b.h);c.y1=Math.max(c.y1,b.by1+b.h);let p=c.cols.get(b.col);if(!p)c.cols.set(b.col,p=new Path2D());p.addPath(b.roof);c.all.addPath(b.roof);for(let i=0;i<3;i++)c.W[i].addPath(b.walls[i]);
  if(b.wc){const j=b.wc.join();n.set(j,(n.get(j)||0)+1)}}
 FARW=([...n].sort((p,q)=>q[1]-p[1])[0]||['#b9b3a4,#a39d8f,#8c877a'])[0].split(',');return FARC=[...C.values()]}
// what a building covers on screen, as one path in map coordinates: its outline swept from its base to its roof along the
// screen's up direction. Every piece is wound the same way so that a nonzero fill gives their union.
function silOf(b){if(b.sil!==undefined)return b.sil;if(b.kind==='dmt')return b.sil=domeOf(b).S;if(b.kind==='t2s'&&M.t2f)return b.sil=M.t2f.sil;if(!b.pts||!b.walls)return b.sil=null;
 const p=new Path2D(),z0=b.z0||0,ax=UP[0]*z0,ay=UP[1]*z0,tx=UP[0]*b.h,ty=UP[1]*b.h,qs=(tx-ax),qt=(ty-ay);
 for(const d of b.pts){const n=d.length;if(n<6)continue;let ar=0;for(let i=0;i<n-2;i+=2)ar+=d[i]*d[i+3]-d[i+2]*d[i+1];ar+=d[n-2]*d[1]-d[0]*d[n-1];
  for(const [ox,oy] of[[ax,ay],[tx,ty]]){if(ar>0)for(let i=0;i<n;i+=2)i?p.lineTo(d[i]+ox,d[i+1]+oy):p.moveTo(d[i]+ox,d[i+1]+oy);else for(let i=n-2;i>=0;i-=2)i<n-2?p.lineTo(d[i]+ox,d[i+1]+oy):p.moveTo(d[i]+ox,d[i+1]+oy);p.closePath()}
  for(let i=0;i<n;i+=2){const j=(i+2)%n,x0=d[i],y0=d[i+1],x1=d[j],y1=d[j+1];if((x1-x0)*qt-(y1-y0)*qs>0){p.moveTo(x0+ax,y0+ay);p.lineTo(x1+ax,y1+ay);p.lineTo(x1+tx,y1+ty);p.lineTo(x0+tx,y0+ty)}else{p.moveTo(x0+ax,y0+ay);p.lineTo(x0+tx,y0+ty);p.lineTo(x1+tx,y1+ty);p.lineTo(x1+ax,y1+ay)}p.closePath()}}
 return b.sil=p}
// a building in front of an aircraft or vehicle is put back from the base picture (which already holds it and whatever
// stands in front of it) instead of being drawn again: the fill style is the base canvas as a pattern, set up by render()
function restoreB(g,m,b,E,S,lw){setM(g,m);if(b.kind==='clip'){g.save();g.clip(clipPath(b,S));for(const x of b.stk){const q=silOf(x);if(q)g.fill(q)}g.restore();return}
 const q=silOf(b);if(q)g.fill(q);else{g.lineJoin='round';drawB(g,b,E,S,lw);g.fillStyle=BPAT}}
function drawClip(g,b,E,s,lw){const T=g.getTransform(),cp=clipPath(b,s),P=[[b.bx0,b.by0],[b.bx1,b.by0],[b.bx0,b.by1],[b.bx1,b.by1]].map(([x,y])=>[T.a*x+T.c*y+T.e,T.b*x+T.d*y+T.f]),
  X0=Math.max(0,Math.floor(Math.min(...P.map(p=>p[0])))),X1=Math.min(g.canvas.width,Math.ceil(Math.max(...P.map(p=>p[0])))),Y0=Math.max(0,Math.floor(Math.min(...P.map(p=>p[1])))),Y1=Math.min(g.canvas.height,Math.ceil(Math.max(...P.map(p=>p[1])))),w=X1-X0,h=Y1-Y0;
 if(w<=0||h<=0)return;if(w*h>8e6){g.save();g.clip(cp);drawB(g,b.of,E,s,lw);g.restore();return}
 // a canvas sized to the band (rounded to 64 px): drawing from a canvas copies all of it, so a big leftover one would be slow
 const key=[T.a,T.b,T.c,T.d,T.e-X0,T.f-Y0,w,h,s,!!E.snow].join(),own=w*h<=2e6,cw=Math.ceil(w/64)*64,ch=Math.ceil(h/64)*64;let O=own?b.cv:CLIPC;
 if(!O){O=document.createElement('canvas');if(own)b.cv=O;else CLIPC=O}
 if(!own||b.ck!==key){if(O.width!==cw||O.height!==ch){O.width=cw;O.height=ch}const o=O.getContext('2d');o.setTransform(1,0,0,1,0,0);o.globalAlpha=1;o.globalCompositeOperation='source-over';o.clearRect(0,0,w,h);
  o.setTransform(T.a,T.b,T.c,T.d,T.e-X0,T.f-Y0);o.lineJoin='round';for(const x of b.stk)drawB(o,x,E,s,lw);b.ck=own?key:null}
 g.save();g.clip(cp);g.setTransform(1,0,0,1,0,0);g.drawImage(O,0,0,w,h,X0,Y0,w,h);g.restore()}
function drawB(g,b,E,s,lw){if(b.kind==='clip')return drawClip(g,b,E,s,lw);if(b.kind==='tower')return drawTower(g,b,s,E.snow);if(b.kind==='ship')return drawShip(g,b,s,lw);if(b.kind==='deck')return drawRoadDeck(g,b,s,lw);if(b.kind==='bt')return drawBT(g,b,s,lw);if(b.kind==='dmt')return drawDome(g,b,s,lw);if(b.kind==='t2s')return drawT2S(g,b,s,lw);if(b.kind==='tcx'){g.save();g.translate(SHD[0]*5,SHD[1]*5);g.fillStyle='rgba(14,26,40,.3)';g.fill(b.roof);g.restore();return}
 const k=b.kind,term=TERM[k],up=(b.h-(b.z0||0))*HB*s>.9,snow=E.snow&&!term;
 if(up){const wc=b.layer||b.mul?b.wc:term?(T1K[k]?GLASS1:GLASS):b.wc;for(let i=0;i<3;i++){g.fillStyle=wc[i];g.fill(b.walls[i])}if(b.mul&&s>.55){g.strokeStyle='rgba(232,248,246,.42)';g.lineWidth=Math.max(lw*.35,.22);g.stroke(b.mul)}if(FAC[k]&&s>.2){const w=s>.62?winOf(b):null;if(w){g.strokeStyle=WINC;g.lineWidth=1.5;g.lineCap='butt';g.stroke(w)}facDraw(g,b,lw)}else if(s>.3&&!b.layer&&!(b.far&&s<.62)){const w=!term&&s>.62?winOf(b):null;if(w){g.strokeStyle=WINC;g.lineWidth=1.5;g.lineCap='butt';if(s>1.05)g.setLineDash([1.7,1.2]);g.stroke(w);g.setLineDash([])}else if(b.h>=14){g.strokeStyle=term?'rgba(235,250,250,.35)':'rgba(25,25,22,.3)';g.lineWidth=lw*.7;g.stroke(b.fl)}}
  if(b.dk&&s>.2){g.fillStyle=k==='h'?'#e6ebee':'rgba(50,56,60,.85)';g.fill(b.dk);if(k==='h'){g.fillStyle=b.dkc;g.fill(b.dks);if(s>.35){g.strokeStyle='rgba(60,80,100,.55)';g.lineWidth=Math.max(lw*.5,.4);g.stroke(b.dkl)}}}}
 const R=up||b.z0?b.roof:b.p;g.fillStyle=snow?'#e9ecec':b.col;g.fill(R,'evenodd');
 if(b.sz*s>10&&(!b.far||s>.62)){
  if(k==='t1v')t1Vault(g,b,R,lw);
  else if(k==='ccv')ccVault(g,b,R,lw);
  else if(k==='t1'||k==='cc'){if(!b.layer){g.fillStyle='#74a896';g.fill(R,'evenodd')}else{patFill(g,R,TX.rib,.16,.38,(B0*180/Math.PI)+90);if(b.top)skyl(g,k,b.h,lw,s)}g.strokeStyle=b.layer?'rgba(232,248,240,.32)':'#cfe8dd';g.lineWidth=b.layer?Math.max(lw*.6,.8):Math.max(lw*1.2,3);g.stroke(R)}
  else if(k==='t2v'){const a=M.t2ax||0;if(b.layer){g.fillStyle=shade('#eaeef0',.8+Math.min(.22,(b.h-34)/8*.22));g.fill(R,'evenodd')}
   patFill(g,R,TX.rib,.3,.6,a*180/Math.PI+90);
   // transverse roof ribs every 18 m, like the wave-shaped steel frame of the real hall
   {const ca=Math.cos(a),sa=Math.sin(a),cx=b.cx+UP[0]*b.h,cy=b.cy+UP[1]*b.h;g.save();g.clip(R,'evenodd');g.strokeStyle='rgba(112,124,122,.55)';g.lineWidth=Math.max(lw*.8,1);g.beginPath();for(let d=-420;d<=420;d+=18){const x=cx+ca*d,y=cy+sa*d;g.moveTo(x+sa*300,y-ca*300);g.lineTo(x-sa*300,y+ca*300)}g.stroke();g.restore()}
   {const ca=Math.cos(a),sa=Math.sin(a),cx=b.cx+UP[0]*b.h,cy=b.cy+UP[1]*b.h,gr=g.createLinearGradient(cx+sa*140,cy-ca*140,cx-sa*140,cy+ca*140);gr.addColorStop(0,'rgba(90,100,104,.28)');gr.addColorStop(.3,'rgba(255,255,255,0)');gr.addColorStop(.55,'rgba(255,255,255,.18)');gr.addColorStop(1,'rgba(70,80,86,.34)');g.fillStyle=gr;g.fill(R,'evenodd');
    if(b.top){g.save();g.clip(R,'evenodd');const ln=(w,c,d)=>{g.strokeStyle=c;g.lineWidth=w;if(d)g.setLineDash(d);g.beginPath();g.moveTo(cx-ca*520,cy-sa*520);g.lineTo(cx+ca*520,cy+sa*520);g.stroke();g.setLineDash([])};ln(Math.max(lw*1.6,11),'#4f6b7c');ln(Math.max(lw*.9,6),'rgba(138,178,200,.95)');ln(Math.max(lw*.4,.8),'rgba(255,255,255,.7)',[3,4]);
     g.strokeStyle='rgba(84,112,130,.7)';g.lineWidth=Math.max(lw*.8,3);g.beginPath();for(let d=-400;d<=400;d+=54){const x=cx+ca*d,y=cy+sa*d;g.moveTo(x+sa*120,y-ca*120);g.lineTo(x-sa*120,y+ca*120)}g.stroke();g.restore()}}g.strokeStyle=b.layer?'rgba(200,206,208,.5)':'#9aa6ab';g.lineWidth=b.layer?Math.max(lw*.6,.8):Math.max(lw*1.6,6);g.stroke(R)}
  else if(k==='t2'){patFill(g,R,TX.glass,.3,.3,(M.t2ax||0)*180/Math.PI);if(b.top){onRoof(g,M.trim.t2,b.h,'#557284',Math.max(lw*1.4,5));onRoof(g,M.trim.t2,b.h,'rgba(146,184,204,.95)',Math.max(lw*.75,2.4))}g.strokeStyle=b.layer?'rgba(190,198,202,.5)':'#cfd5d7';g.lineWidth=b.layer?Math.max(lw*.7,.9):Math.max(lw*.9,2);g.stroke(R)}
  // Transport Centre: a steel shell in thin level steps (plain, so the stack reads as one skin) with the glazed delta and the wing
  // glass strips painted on, the ribbed pod, the diamond-lattice glass vaults with their steel domes, and the link halls with their frames
  else if(k==='tc'){if(b.tcp&&M.tcf){tcSkin(g,b,R,lw);tcWin(g,b,'#2f4a60','rgba(214,230,242,.5)',lw)}}
  else if(k==='tcp'){const P=M.tcf?M.tcf.pod:[0,0,.39,.92];hatch(g,b,R,P[2],P[3],2.4,'rgba(84,100,112,.36)',Math.max(lw*.4,.4),P)} // ribs along the pod, laid out from its centre line
  else if(k==='tcd'){const G=bldGeo(b),a=G.ax,c=.643,n=.766,w=Math.max(lw*.45,.45);hatch(g,b,R,a[0]*c-a[1]*n,a[1]*c+a[0]*n,4.6,'rgba(236,245,250,.42)',w,M.tc);hatch(g,b,R,a[0]*c+a[1]*n,a[1]*c-a[0]*n,4.6,'rgba(236,245,250,.42)',w,M.tc);
   if(M.tcf){g.save();g.clip(R,'evenodd');g.translate(UP[0]*b.h,UP[1]*b.h);g.fillStyle=shade('#c4cdd3',b.sf);g.beginPath();for(const [x,y,r] of M.tcf.cap)if(Math.abs(x-b.cx)<70&&Math.abs(y-b.cy)<70){g.moveTo(x+r,y);g.arc(x,y,r,0,7)}g.fill();g.restore()}}
  else if(k==='tcg'){const G=bldGeo(b);hatch(g,b,R,-G.ax[1],G.ax[0],5,'rgba(222,236,244,.45)',Math.max(lw*.45,.45));if(b.top){g.strokeStyle='rgba(230,240,246,.7)';g.lineWidth=Math.max(lw*.5,.6);g.stroke(R)}}
  else if(k==='tck'){const G=bldGeo(b);hatch(g,b,R,-G.ax[1],G.ax[0],2.6,'rgba(226,240,248,.5)',Math.max(lw*.4,.4));g.strokeStyle='rgba(236,244,248,.8)';g.lineWidth=Math.max(lw*.5,.6);g.stroke(R)} // skybridge: glass roof on steel ribs
  else if(k==='tcc'){if(b.h>12){g.strokeStyle='rgba(236,244,248,.75)';g.lineWidth=Math.max(lw*.5,.6);g.stroke(R)}}
  else if(k==='t2w'){const a=M.t2f?M.t2f.a:[1,0];hatch(g,b,R,-a[1],a[0],3,'rgba(150,162,168,.5)',Math.max(lw*.4,.3));g.save();g.clip(R);g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2.4;g.beginPath();g.moveTo(b.cx+UP[0]*b.h-a[0]*40,b.cy+UP[1]*b.h-a[1]*40);g.lineTo(b.cx+UP[0]*b.h+a[0]*40,b.cy+UP[1]*b.h+a[1]*40);g.stroke();g.restore()} // footbridge: a ribbed white tube, brightest along its crown
  else if(b.ext)shedRoof(g,b,R,lw,s);
  else if(k==='h'||k==='c'||k==='i')patFill(g,R,TX.rib,.25,.8,-35);
  else if(k==='par'||k==='pal'||k==='pcv'){patFill(g,R,TX.glass,.22,.35,-35);g.strokeStyle='rgba(232,214,180,.8)';g.lineWidth=Math.max(lw,1.4);g.stroke(R);if(k!=='pcv'&&b.sz*s>13&&!snow)roofDetail(g,b,R,lw,s)}
  else if(k==='pgd'||k==='hpg')drawGarden(g,b,R,lw,s);
  else if(k==='hp'){if(b.sz*s>13&&!snow)roofDetail(g,b,R,lw,s)}
  else if(k==='pgl'){patFill(g,R,TX.glass,.3,.5,-35);g.strokeStyle='rgba(244,250,252,.75)';g.lineWidth=Math.max(lw,1.2);g.beginPath();g.arc(b.cx+UP[0]*b.h,b.cy+UP[1]*b.h,Math.min(b.x1-b.x0,b.y1-b.y0)*.17,0,7);g.stroke()}
  else if(k==='hyw'||k==='hye'||k==='hyp'||k==='nst'){if(k==='hyp')patFill(g,R,TX.patch,.5,.4);if(b.sz*s>13&&!snow)roofDetail(g,b,R,lw,s)}
  else if(k==='ins'){patFill(g,R,TX.rib,.16,.5,-35);g.strokeStyle='rgba(250,236,222,.85)';g.lineWidth=Math.max(lw,1.4);g.stroke(R)}
  else if(/호텔|하얏트/.test(b.name||'')){patFill(g,R,TX.glass,.2,.3,-35);g.strokeStyle='rgba(240,226,200,.75)';g.lineWidth=Math.max(lw,1.2);g.stroke(R)}
  else if(k==='dom'){g.save();g.clip(R,'evenodd');const c=[b.cx+UP[0]*b.h,b.cy+UP[1]*b.h],r=(b.x1-b.x0)/2,gr=g.createRadialGradient(c[0]-r*.35,c[1]-r*.35,0,c[0],c[1],r*1.1);gr.addColorStop(0,'rgba(235,245,255,.75)');gr.addColorStop(.5,'rgba(160,200,240,.2)');gr.addColorStop(1,'rgba(30,60,120,.15)');g.fillStyle=gr;g.fill(R,'evenodd');g.restore()}
  else if(k==='arc'){patFill(g,R,TX.rib,.18,.6,-35);const c=[b.cx+UP[0]*b.h,b.cy+UP[1]*b.h],fs=Math.max(6,(b.x1-b.x0)*.13);g.save();g.translate(c[0],c[1]);g.rotate(-.26);g.font=`bold ${fs}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(38,50,80,.8)';g.fillText('INSPIRE',0,0);g.restore()}
  else if(k==='p'){if(s>.3){const C=carsIn(b,1);if(s>.7)drawStalls(g,b,b.h,s);drawCars(g,C,b.h,s)}else patFill(g,R,TX.bays,.18,.9,-35)}
  else if(RD[k]&&b.sz*s>13&&!snow)roofDetail(g,b,R,lw,s)}
 if(b.sz*s>(b.far?16:6)&&!term){g.strokeStyle='rgba(28,30,26,.6)';g.lineWidth=lw;g.stroke(R)}}
// roof of a shed or hangar: bays along the long axis, each a low gable with one slope in the light and one in shade,
// standing-seam ribs down the slopes, light ridges, dark valleys and a row of skylights
function shedRoof(g,b,R,lw,s){const {ax,a0,a1,n0,n1}=b.ext,nx=-ax[1],ny=ax[0],ox=UP[0]*b.h,oy=UP[1]*b.h,wd=n1-n0,nb=b.kind==='h'?1:Math.max(1,Math.round(wd/34)),bw=wd/nb,lit=nx*LIT[0]+ny*LIT[1];
 const P=(a,n)=>[ax[0]*a+nx*n+ox,ax[1]*a+ny*n+oy],quad=(aa,ab,na,nb_)=>{g.beginPath();g.moveTo(...P(aa,na));g.lineTo(...P(ab,na));g.lineTo(...P(ab,nb_));g.lineTo(...P(aa,nb_));g.closePath();g.fill()};
 g.save();g.clip(R,'evenodd');patFill(g,R,TX.rib,.2,.5,Math.atan2(ny,nx)*180/Math.PI);
 for(let i=0;i<nb;i++)for(let hf=0;hf<2;hf++){const l=(hf?1:-1)*lit;g.fillStyle=l>0?`rgba(255,255,255,${(.04+.12*Math.min(1,l)).toFixed(3)})`:`rgba(20,28,36,${(.05+.13*Math.min(1,-l)).toFixed(3)})`;quad(a0-2,a1+2,n0+i*bw+hf*bw/2,n0+i*bw+(hf+1)*bw/2)}
 if(b.sz*s>26){g.lineWidth=Math.max(lw*.5,.5);g.strokeStyle='rgba(255,255,255,.55)';g.beginPath();for(let i=0;i<nb;i++){const m=n0+(i+.5)*bw;g.moveTo(...P(a0,m));g.lineTo(...P(a1,m))}g.stroke();
  g.strokeStyle='rgba(40,48,54,.5)';g.beginPath();for(let i=1;i<nb;i++){const m=n0+i*bw;g.moveTo(...P(a0,m));g.lineTo(...P(a1,m))}g.stroke()}
 if(s>.45){g.fillStyle='rgba(126,158,180,.6)';for(let i=0;i<nb;i++){const m=n0+(i+.5)*bw+bw*.12;for(let a=a0+14;a<a1-14;a+=26)quad(a,a+10,m,m+Math.min(5,bw*.14))}}
 g.restore()}
// ---- small 3D boxes (vehicles, jet bridges) in path coordinates ----
const SHC=new Map();const shades=c=>{let v=SHC.get(c);if(!v){v=[shade(c,1),shade(c,.9),shade(c,.74),shade(c,.6)];SHC.set(c,v)}return v};
// box centred at (cx,cy), heading (hx,hy), from height z0 up by H
function box3(g,cx,cy,hx,hy,L,Wd,z0,H,col,topCol){const nx=-hy,ny=hx,a=L/2,b=Wd/2,C=[[cx+hx*a+nx*b,cy+hy*a+ny*b],[cx+hx*a-nx*b,cy+hy*a-ny*b],[cx-hx*a-nx*b,cy-hy*a-ny*b],[cx-hx*a+nx*b,cy-hy*a+ny*b]],sc=shades(col),u0=[UP[0]*z0,UP[1]*z0],u1=[UP[0]*(z0+H),UP[1]*(z0+H)];
 for(let i=0;i<4;i++){const p=C[i],q=C[(i+1)%4],ex=q[0]-p[0],ey=q[1]-p[1],mx=(p[0]+q[0])/2-cx,my=(p[1]+q[1])/2-cy;let fx=ey,fy=-ex;if(fx*mx+fy*my<0){fx=-fx;fy=-fy}const fl=Math.hypot(fx,fy)||1;if((fx*CAM[0]+fy*CAM[1])/fl<=0)continue;const l=(fx*LIT[0]+fy*LIT[1])/fl;
  g.fillStyle=sc[l>.3?1:l>-.3?2:3];g.beginPath();g.moveTo(p[0]+u0[0],p[1]+u0[1]);g.lineTo(q[0]+u0[0],q[1]+u0[1]);g.lineTo(q[0]+u1[0],q[1]+u1[1]);g.lineTo(p[0]+u1[0],p[1]+u1[1]);g.fill()}
 g.fillStyle=topCol||sc[0];g.beginPath();for(let i=0;i<4;i++){const p=C[i];i?g.lineTo(p[0]+u1[0],p[1]+u1[1]):g.moveTo(p[0]+u1[0],p[1]+u1[1])}g.fill()}
function boxShadow(g,cx,cy,hx,hy,L,Wd,H){const nx=-hy,ny=hx,a=L/2,b=Wd/2,ox=SHD[0]*H,oy=SHD[1]*H;g.beginPath();for(const [s1,s2] of[[1,1],[1,-1],[-1,-1],[-1,1]])g.lineTo(cx+hx*a*s1+nx*b*s2+ox*.5,cy+hy*a*s1+ny*b*s2+oy*.5);g.fill()}
// ---- curbside roads: departures one level up, arrivals on the ground ----
function deckPath(b,dz,off=0,zf=1){const P=b.P,Z=b.Z,p=new Path2D();for(let i=0;i<Z.length;i++){const z=Z[i]*zf+dz;let nx=0,ny=0;if(off){const j=Math.min(i+1,Z.length-1),k=Math.max(i-1,0),ex=P[j*2]-P[k*2],ey=P[j*2+1]-P[k*2+1],el=Math.hypot(ex,ey)||1;nx=-ey/el*off;ny=ex/el*off}const x=P[i*2]+nx+UP[0]*z,y=P[i*2+1]+ny+UP[1]*z;i?p.lineTo(x,y):p.moveTo(x,y)}return p}
// road widths shared by ground roads, ramps and bridges: [casing, fill, min casing px, min fill px, show above scale]
const RWD={m:[24,20,3.6,2.5,0],l:[11.5,8.5,2,1.3,.012],p:[15,12,2.6,1.7,0],t:[10,7.5,1.7,1,.025],s:[7,5,1.3,.75,.08]};
// a raised stretch of road. Approach ramps (b.r) sit on an embankment; bridges stand on piers with a parapet.
function drawRoadDeck(g,b,s,lw,pass=0){const rw=RWD[b.cls]||RWD.p;if(s<=rw[4])return;const wE=Math.max(rw[0],rw[2]/s),wF=Math.max(rw[1],rw[3]/s),far=s<.1;g.lineJoin='round';g.lineCap='butt';
 if(!b.tp){b.tp=deckPath(b,0);b.mid=deckPath(b,0,0,.5);b.gnd=deckPath(b,0,0,0);b.gd=deckPath(b,-1.4);
  // shadow only under the stretch that is really off the ground
  b.shp=new Path2D();let on=false;for(let i=0;i<b.Z.length;i++){if(b.Z[i]<2.5){on=false;continue}const x=b.P[i*2]+SHD[0]*b.Z[i],y=b.P[i*2+1]+SHD[1]*b.Z[i];on?b.shp.lineTo(x,y):b.shp.moveTo(x,y);on=true}}
 if(pass!==2){if(b.r){if(!far&&b.zm>1){g.strokeStyle='#67654f';g.lineWidth=wE;g.stroke(b.gnd);g.strokeStyle='#7b7862';g.stroke(b.mid)}
   g.strokeStyle=K.roadE;g.lineWidth=wE;g.stroke(b.tp)}
  else{if(!far){g.strokeStyle='rgba(18,22,16,.2)';g.lineWidth=wF;g.stroke(b.shp);
    if(s>.18){g.strokeStyle='#8f8c82';g.lineWidth=2.2;g.beginPath();for(let i=1;i<b.Z.length-1;i+=3){if(b.Z[i]<3)continue;const ex=b.P[i*2+2]-b.P[i*2-2],ey=b.P[i*2+3]-b.P[i*2-1],el=Math.hypot(ex,ey)||1,nx=-ey/el,ny=ex/el;for(const sg of[-.3,.3]){const x=b.P[i*2]+nx*wF*sg,y=b.P[i*2+1]+ny*wF*sg;g.moveTo(x,y);g.lineTo(x+UP[0]*(b.Z[i]-1.2),y+UP[1]*(b.Z[i]-1.2))}}g.stroke()}
    g.strokeStyle='#7f7c70';g.lineWidth=wE;g.stroke(b.gd)}
   g.strokeStyle='#a09d91';g.lineWidth=wE;g.stroke(b.tp)}}
 if(pass!==1){g.lineCap='round';g.strokeStyle=K.road;g.lineWidth=wF;g.stroke(b.tp);g.lineCap='butt';
  if(s>.35){if(b.cls==='m'){g.strokeStyle=K.yel;g.lineWidth=.5;g.stroke(b.tp)}else if(b.cls==='p'){g.strokeStyle=K.mark;g.lineWidth=.35;g.setLineDash([3,6]);g.stroke(b.tp);g.setLineDash([])}}}}
// street lights: one row on the right-hand kerb of every motorway, link, main and local road, at a fixed spacing that runs on across joins
let LPOOLC=null,LPOOLW=null;const mkPool=c=>tex(32,(g,n)=>{const gr=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);gr.addColorStop(0,`rgba(${c},.42)`);gr.addColorStop(.55,`rgba(${c},.16)`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(0,0,n,n)}),LPOOL=()=>LPOOLC||(LPOOLC=mkPool('255,205,130')),LPOOL2=()=>LPOOLW||(LPOOLW=mkPool('205,228,255'));
let LAMPS=null;function lamps(){if(LAMPS)return LAMPS;const SP={m:42,l:36,p:36,t:32},OF={m:8.8,l:5.6,p:7.6,t:4.8},out=[],ends=new Map(),grid=new Map(),key=(x,y)=>Math.round(x/2)+','+Math.round(y/2);
 const near=(x,y,R)=>{const cx=Math.floor(x/20),cy=Math.floor(y/20);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const c=grid.get((cx+i)+','+(cy+j));if(c)for(const q of c)if(Math.hypot(q[0]-x,q[1]-y)<R)return true}return false};
 for(const c of['m','l','p','t'])for(const f of M.rd[c]||[]){const d=f.pts[0],st=SP[c],of=OF[c];if(d.length<4)continue;let nx=ends.get(key(d[0],d[1]));if(nx===undefined)nx=st/2;
  for(let i=2;i<d.length;i+=2){const ax=d[i-2],ay=d[i-1],ex=d[i]-ax,ey=d[i+1]-ay,L=Math.hypot(ex,ey);if(!L)continue;const ux=ex/L,uy=ey/L;
   while(nx<=L){const x=ax+ux*nx-uy*of,y=ay+uy*nx+ux*of;if(!near(x,y,st*.45)){const q=[x,y,-uy,ux];out.push(q);const gk=Math.floor(x/20)+','+Math.floor(y/20);(grid.get(gk)||grid.set(gk,[]).get(gk)).push(q)}nx+=st}nx-=L}
  ends.set(key(d[d.length-2],d[d.length-1]),nx)}
 out.forEach((q,i)=>q.push(i));return LAMPS=out}
// moored cargo ships at Incheon Port: hull, deck, cargo (container bays, hatch covers, car deck) and an accommodation block, all as lit boxes
const HULLC=['#20283a','#2a2c30','#6e2a24','#24443a','#2d4a78','#3a3d42'],BOXC=['#b8473a','#2f6aa6','#3f8a5a','#d08a2e','#9aa1a6','#e4e4de','#2f8f94','#7a4a8a','#c9b24a','#a03030'];
function shipBox(g,P,z0,z1,top,ws){// P: four ground corners (draw frame); walls facing the camera, then the top
 const up=(p,z)=>[p[0]+UP[0]*z,p[1]+UP[1]*z];let ar=0;for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length];ar+=a[0]*c[1]-c[0]*a[1]}const sg=ar>0?1:-1;
 for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],ex=c[0]-a[0],ey=c[1]-a[1],el=Math.hypot(ex,ey)||1,nx=sg*ey/el,ny=-sg*ex/el;if(nx*CAM[0]+ny*CAM[1]<=0)continue;
  const l=nx*LIT[0]+ny*LIT[1];g.fillStyle=ws[l>.35?1:l>-.35?2:3];const A=up(a,z0),C=up(c,z0),D=up(c,z1),E2=up(a,z1);g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(C[0],C[1]);g.lineTo(D[0],D[1]);g.lineTo(E2[0],E2[1]);g.fill()}
 g.fillStyle=top;g.beginPath();P.forEach((p,i)=>{const q=up(p,z1);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.fill()}
function drawShip(g,b,s,lw){const {x,y,u,n,L,B,t,F}=b,rnd=k=>{const v=Math.sin(b.seed*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)};
 const P=(a,c)=>[x+u[0]*a+n[0]*c,y+u[1]*a+n[1]*c],h=L/2,w=B/2,hc=HULLC[Math.floor(rnd(1)*HULLC.length)],deck=t==='cc'?'#d8dcdc':rnd(2)<.5?'#7a5a48':'#6d7a6e';
 // hull: square stern, parallel body, fine bow
 const bow=[[h*.42,w],[h*.72,w*.86],[h*.9,w*.55],[h,0],[h*.9,-w*.55],[h*.72,-w*.86],[h*.42,-w]],H=[[-h,-w*.92],[-h,w*.92],[-h*.96,w],...bow,[-h*.96,-w]].map(q=>P(q[0],q[1]));
 if(L*s<10){g.fillStyle=hc;g.beginPath();H.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill();return}
 const sh=[];for(const p of H)sh.push([p[0]+SHD[0]*F*.6,p[1]+SHD[1]*F*.6]);g.fillStyle='rgba(10,30,40,.22)';g.beginPath();sh.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill();
 g.strokeStyle='rgba(235,245,245,.55)';g.lineWidth=Math.max(1/s,1.2);g.beginPath();H.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.stroke();
 const items=[],bx=(a0,a1,c0,c1,z0,z1,col)=>items.push([P(a0,c0),P(a1,c0),P(a1,c1),P(a0,c1),z0,z1,col]);
 // accommodation block and funnel near the stern (car carriers carry it forward on top of the car deck)
 const acc=c=>{const a0=t==='cc'?h*.62:-h+L*.035,a1=a0+L*(t==='cc'?.08:.085),zt=c+Math.min(26,8+L*.08);bx(a0,a1,-w*.82,w*.82,c,zt,'#eef0ee');bx(a0+L*.01,a1-L*.01,-w*.95,w*.95,zt-3.4,zt-2.6,'#eef0ee');
  if(t!=='cc'){const fa=a0-L*.004;bx(fa-L*.035,fa,-w*.18,w*.18,c,zt+5,rnd(9)<.5?'#c23b2e':'#2d3e56')}};
 if(t==='cs'){acc(F);for(let a=-h+L*.14;a<h*.74;a+=13.6){const m=a<-h*.6||a>h*.55?.8:1,tiers=2+Math.floor(rnd(a)*5),cols=1+Math.floor(rnd(a+.5)*3);
   for(let k=0;k<cols;k++){const c0=-w*.9*m+k*(1.8*w*.9*m/cols),c1=c0+1.8*w*.9*m/cols-.4;bx(a,a+12.4,c0,c1,F,F+tiers*2.6,BOXC[Math.floor(rnd(a*3+k)*BOXC.length)])}}}
 else if(t==='bc'||t==='gc'){acc(F);const nh=t==='bc'?Math.max(5,Math.round(L/28)):Math.max(3,Math.round(L/32)),a0=-h+L*.16,a1=h*.72,st=(a1-a0)/nh,hcol=rnd(5)<.5?'#8a3b2e':'#56646a';
  for(let i=0;i<nh;i++){const a=a0+i*st;bx(a+st*.12,a+st*.88,-w*.62,w*.62,F,F+1.8,hcol);if(i<nh-1&&(t==='gc'||rnd(i+20)<.7))bx(a+st*.93,a+st*1.07,-w*.08,w*.08,F,F+14,'#d6c24a')}}
 else{bx(-h*.97,h*.8,-w*.98,w*.98,F,F+Math.min(24,L*.12),rnd(7)<.5?'#e8eaea':'#c8ccd0');acc(F+Math.min(24,L*.12))}
 // hull sides and deck, then cargo from back to front
 // ship-to-shore gantry cranes on the quay beside container ships: four legs, a portal beam and a boom reaching over the ship
 const cranes=()=>{if(t!=='cs'||!b.q||L*s<40)return;const q=b.q,nc=Math.max(2,Math.round(L/75)),cc=['#c8412f','#e2e2dc','#2f6aa8'][Math.floor(rnd(30)*3)],c0=q*(w+7),c1=q*(w+33),zl=38,zb=44;
  g.strokeStyle=cc;g.lineCap='butt';g.lineWidth=Math.max(1.6,1/s);g.beginPath();
  for(let i=0;i<nc;i++){const a=-h*.55+(i+.5)*(L*.8/nc)+(rnd(40+i)-.5)*12,Z=(a2,c,z)=>{const p=P(a2,c);return[p[0]+UP[0]*z,p[1]+UP[1]*z]},ln=(A,C)=>{g.moveTo(A[0],A[1]);g.lineTo(C[0],C[1])};
   for(const da of[-8,8])for(const c of[c0,c1])ln(Z(a+da,c,0),Z(a+da,c,zl));for(const da of[-8,8])ln(Z(a+da,c0,zl),Z(a+da,c1,zl));ln(Z(a-8,c0,zl),Z(a+8,c0,zl));ln(Z(a-8,c1,zl),Z(a+8,c1,zl));
   ln(Z(a,c1+q*16,zb),Z(a,-q*(w+12),zb));ln(Z(a,c0,zb+14),Z(a,c1+q*16,zb));ln(Z(a,c0,zb+14),Z(a,-q*(w*.4),zb))}g.stroke()};
 const craneNear=b.q&&(n[0]*b.q*CAM[0]+n[1]*b.q*CAM[1])>0;if(!craneNear)cranes();
 const ws=shades(hc);shipBox(g,H,0,F,deck,ws);
 items.sort((p,q)=>depth((p[0][0]+p[2][0])/2,(p[0][1]+p[2][1])/2)-depth((q[0][0]+q[2][0])/2,(q[0][1]+q[2][1])/2));
 for(const it of items)shipBox(g,it.slice(0,4),it[4],it[5],it[6],shades(it[6]));if(craneNear)cranes()}
// ---- the two sea bridges (v63) ----
// A bridge is a centre line b.P with deck heights b.Z and half carriageway spacings b.H (tools/v63-bridges.py). d is
// metres along it from the middle of the main span (negative on the airport side), t metres to the right of that
// direction, z metres above the water. The deck edge lies BRH metres beyond the middle of each carriageway.
// The deck, girders, piers and shadows go into the base picture after the other raised roads (drawBrDeck); pylons, towers
// and cables are entries of kind 'bt' among the buildings (drawBT), so each sorts by its own depth.
// The roadways themselves are deck chunks marked br: they are not drawn, they carry the vehicles at the deck height.
const BRH=10.1;
function brAt(b,d){const s=Math.max(0,Math.min(b.S[b.n-1],d+b.s0));let lo=0,hi=b.n-1;while(hi-lo>1){const m=(lo+hi)>>1;if(b.S[m]<=s)lo=m;else hi=m}
 const L=b.S[hi]-b.S[lo]||1,f=(s-b.S[lo])/L,ex=(b.P[hi*2]-b.P[lo*2])/L,ey=(b.P[hi*2+1]-b.P[lo*2+1])/L;return[b.P[lo*2]+ex*L*f,b.P[lo*2+1]+ey*L*f,ex,ey,b.Z[lo]+(b.Z[hi]-b.Z[lo])*f,b.H[lo]+(b.H[hi]-b.H[lo])*f]}
// BRE: one metre to the right on screen, in map units; BRLIT: the side of an upright column that catches the light
const brPt=(q,t,z)=>[q[0]-q[3]*t+UP[0]*z,q[1]+q[2]*t+UP[1]*z],BRE=[-UP[1],UP[0]],BRLIT=BRE[0]*LIT[0]+BRE[1]*LIT[1]>0?1:-1;
const BRC={ib:{lit:'#d6d3c7',sh:'#a6a397',kerb:'#cfcdc3',par:'#e6e4da',tl:'#eceee9',ts:'#b7bab4'},yj:{lit:'#cfd8dd',sh:'#98a6af',kerb:'#dde3e6',par:'#f0f3f4',tl:'#e6edf1',ts:'#a7b5bf'}};
// girder depth under the deck: the Incheon Bridge approach spans (145 m) are haunched boxes, the Yeongjong Bridge is a
// 12 m double-deck truss that thins out on the ramps; below 6 m the road sits on an embankment
function brDep(b,d,z){if(z<6)return z;if(b.kind==='ib'){const a=Math.abs(d);if(a>740&&a<1629){const x=(a-740)/148.17%1;return 3.4+4.4*(2*x-1)**2}return 3.2}return z>35.5?12:Math.min(12,3+(z-6)*.45)}
function brInit(b){const P=[],lo=b.lo+25,hi=b.hi-25,zAt=d=>brAt(b,d)[4],add=(d,ty)=>{if(d>lo&&d<hi&&zAt(d)>7)P.push([d,ty])};b.dol=[];
 if(b.kind==='ib'){for(const sg of[-1,1]){add(sg*660,1);add(sg*740,1);for(let i=1;i<=6;i++)add(sg*(740+i*148.17),2);for(let d=1679;d<9000;d+=50)add(sg*d,0);
   // ship collision protection: 28 m caissons round each pylon and along the side piers, placed after the satellite picture
   for(const [a,t] of[[50,36],[44,68],[18,83],[-7,66],[-17,36],[47,-41],[20,-60],[-9,-39]])b.dol.push([sg*(400-a),t]);
   for(const [a,t] of[[205,38],[238,52],[272,57],[306,57],[340,54],[372,44],[215,-37],[262,-48],[318,-46],[365,-40]])b.dol.push([sg*(400+a),t])}}
 else for(const sg of[-1,1]){add(sg*275,1);for(let d=400;d<3000;d+=125){const tr=zAt(sg*d)>35.5;add(sg*d,tr?1:3);if(!tr||zAt(sg*(d+62.5))<35.5)add(sg*(d+62.5),3)}}
 b.piers=P.sort((a,c)=>a[0]-c[0])}
function brCyl(g,x,y,r,H,top,side){g.fillStyle='rgba(14,22,26,.22)';g.beginPath();g.ellipse(x+SHD[0]*H,y+SHD[1]*H,r,r,0,0,7);g.fill();
 g.fillStyle=side;g.beginPath();g.ellipse(x,y,r,r,0,0,7);g.fill();g.beginPath();g.moveTo(x-BRE[0]*r,y-BRE[1]*r);g.lineTo(x+BRE[0]*r,y+BRE[1]*r);g.lineTo(x+BRE[0]*r+UP[0]*H,y+BRE[1]*r+UP[1]*H);g.lineTo(x-BRE[0]*r+UP[0]*H,y-BRE[1]*r+UP[1]*H);g.fill();
 g.fillStyle=top;g.beginPath();g.ellipse(x+UP[0]*H,y+UP[1]*H,r,r,0,0,7);g.fill()}
// a pile cap or caisson: an outline [along,across] at the foot of a pylon or tower, H metres high
function brCap(g,q,pts,H){const f=z=>{g.beginPath();pts.forEach(([a,t],i)=>{const x=q[0]+q[2]*a-q[3]*t+UP[0]*z,y=q[1]+q[3]*a+q[2]*t+UP[1]*z;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fill()};
 g.fillStyle='rgba(14,22,26,.22)';g.save();g.translate(SHD[0]*H,SHD[1]*H);f(0);g.restore();g.fillStyle='#989484';for(let z=0;z<H;z+=1.2)f(z);g.fillStyle='#dcd8c8';f(H)}
// the stretch of a bridge inside the view: stations [x,y,ex,ey,z,c,d]
function brSpan(b,X0,X1,Y0,Y1,fine){let i0=-1,i1=-1;for(let i=0;i<b.n;i++){const x=b.P[i*2],y=b.P[i*2+1];if(x>X0-260&&x<X1+260&&y>Y0-260&&y<Y1+260){if(i0<0)i0=i;i1=i}}if(i0<0)return null;i0=Math.max(0,i0-1);i1=Math.min(b.n-1,i1+1);
 const Q=[];for(let i=i0;i<=i1;i++){const d=b.S[i]-b.s0;Q.push(brAt(b,d).concat(d));if(i<i1&&fine){const e=b.S[i+1]-b.s0,a=Math.min(Math.abs(d),Math.abs(e));if(a>700&&a<1640)for(let x=d+10;x<e-2;x+=10)Q.push(brAt(b,x).concat(x))}}return Q}
function drawBrDeck(g,b,s,X0,X1,Y0,Y1){const ib=b.kind==='ib',px=n=>n/s,C=BRC[b.kind];if(!b.piers)brInit(b);
 const Q=brSpan(b,X0,X1,Y0,Y1,ib&&s>.25);if(!Q)return;const n=Q.length,dA=Q[0][6],dB=Q[n-1][6];
 // a line f metres from the middle of each carriageway (or t metres from the centre line), on both sides or one
 const line=(f,dz,sg,abs)=>{const p=new Path2D();Q.forEach((q,i)=>{const c=brPt(q,abs?f:sg*(q[5]+f),q[4]+dz);i?p.lineTo(c[0],c[1]):p.moveTo(c[0],c[1])});return p},both=(f,dz)=>{const p=line(f,dz,1);p.addPath(line(f,dz,-1));return p};
 // a band across the deck between -f and +f of the carriageway middles, lifted or thrown as a shadow
 const band=(f,sh)=>{const p=new Path2D(),pt=(q,sg)=>{const t=sg*(q[5]+f);return sh?[q[0]-q[3]*t+SHD[0]*q[4],q[1]+q[2]*t+SHD[1]*q[4]]:brPt(q,t,q[4])};for(let i=0;i<n;i++){const c=pt(Q[i],1);i?p.lineTo(c[0],c[1]):p.moveTo(c[0],c[1])}for(let i=n-1;i>=0;i--){const c=pt(Q[i],-1);p.lineTo(c[0],c[1])}p.closePath();return p};
 g.lineCap='butt';g.lineJoin='round';
 // shadows on the water: the deck, then the pylons or towers
 g.fillStyle='rgba(14,22,26,.24)';g.fill(band(BRH,1));
 for(const D of ib?[-400,400]:[-150,150]){if(D<dA-300||D>dB+300)continue;const q=brAt(b,D),sp=(t,z)=>[q[0]-q[3]*t+SHD[0]*z,q[1]+q[2]*t+SHD[1]*z];g.strokeStyle='rgba(14,22,26,.2)';g.beginPath();
  if(ib){g.lineWidth=7;const J=sp(0,162);g.moveTo(...sp(-34,0));g.lineTo(...J);g.lineTo(...sp(34,0));g.moveTo(...J);g.lineTo(...sp(0,238))}
  else{g.lineWidth=4.5;for(const sg of[-1,1]){g.moveTo(...sp(sg*21,0));g.lineTo(...sp(sg*12,107))}g.moveTo(...sp(-12,103));g.lineTo(...sp(12,103))}g.stroke()}
 // caissons, the pointed pile caps under the pylons, the tower caissons (47 x 18 m)
 if(ib&&s>.08){for(const [d,t] of b.dol){if(d<dA-40||d>dB+40)continue;const c=brPt(brAt(b,d),t,0);brCyl(g,c[0],c[1],13.5,4.5,'#d9d3be','#a39e8d')}
  for(const D of[-400,400])if(D>dA-80&&D<dB+80)brCap(g,brAt(b,D),[[15,-37],[0,-54],[-15,-37],[-15,37],[0,54],[15,37]],4.6)}
 if(!ib&&s>.08)for(const D of[-150,150])if(D>dA-80&&D<dB+80)brCap(g,brAt(b,D),[[9,-29],[-9,-29],[-9,29],[9,29]],4);
 // piers: columns with a lit side, footings at the water line, a cap under the girder
 if(s>.07){const bar=[new Path2D(),new Path2D()],lit=[new Path2D(),new Path2D()],cap=new Path2D(),foot=new Path2D(),wd=[3.2,5.4];
  for(const [d,ty] of b.piers){if(d<dA||d>dB)continue;const q=brAt(b,d),zt=q[4]-brDep(b,d,q[4])+.4,ct=q[5]+(ty===1?(ib?4.4:5.1):ib?1.7:3.6),k=ty===1||ty===2?1:0,cw=wd[k],o=cw*.25*BRLIT;
   for(const sg of[-1,1]){const a=brPt(q,sg*ct,0),c=brPt(q,sg*ct,zt);bar[k].moveTo(a[0],a[1]);bar[k].lineTo(c[0],c[1]);lit[k].moveTo(a[0]+BRE[0]*o,a[1]+BRE[1]*o);lit[k].lineTo(c[0]+BRE[0]*o,c[1]+BRE[1]*o);
    if(s>.25){foot.moveTo(a[0]+cw*1.5,a[1]);foot.ellipse(a[0],a[1],cw*1.5,cw*1.5,0,0,7)}}
   const a=brPt(q,-ct-2.2,zt),c=brPt(q,ct+2.2,zt);cap.moveTo(a[0],a[1]);cap.lineTo(c[0],c[1]);if(ty===1&&!ib){const a2=brPt(q,-ct,zt*.5),c2=brPt(q,ct,zt*.5);cap.moveTo(a2[0],a2[1]);cap.lineTo(c2[0],c2[1])}}
  g.fillStyle='#aaa696';g.fill(foot);for(const k of[0,1]){g.strokeStyle='#a09d91';g.lineWidth=Math.max(wd[k],px(1.2));g.stroke(bar[k]);g.strokeStyle='#d4d1c5';g.lineWidth=Math.max(wd[k]*.45,px(.6));g.stroke(lit[k])}
  g.strokeStyle='#bab7ab';g.lineWidth=Math.max(2.6,px(1));g.stroke(cap)}
 // girder side faces, light or shaded by the way they face; earth where the road comes down to the ground
 {const F=[new Path2D(),new Path2D(),new Path2D(),new Path2D()];
  for(let i=0;i+1<n;i++){const a=Q[i],c=Q[i+1],da=brDep(b,a[6],a[4]),dc=brDep(b,c[6],c[4]);if(a[4]<.3&&c[4]<.3)continue;
   for(const sg of[-1,1]){const k=a[4]<6&&c[4]<6?2:!ib&&a[4]>35.5&&c[4]>35.5&&s>.22?3:sg*(-a[3]*LIT[0]+a[2]*LIT[1])>0?0:1,p=F[k],ta=sg*(a[5]+BRH),tc=sg*(c[5]+BRH),A=brPt(a,ta,a[4]),B=brPt(c,tc,c[4]),D2=brPt(c,tc,c[4]-dc),E2=brPt(a,ta,a[4]-da);
    p.moveTo(A[0],A[1]);p.lineTo(B[0],B[1]);p.lineTo(D2[0],D2[1]);p.lineTo(E2[0],E2[1]);p.closePath()}}
  g.lineWidth=px(.7);[C.lit,C.sh,'#77745f','#3d464d'].forEach((col,k)=>{g.fillStyle=g.strokeStyle=col;g.fill(F[k]);g.stroke(F[k])})}
 // the Yeongjong Bridge truss: lower chord and the diagonals of both faces, 12.5 m panels
 if(!ib&&s>.22){const tr=new Path2D(),ch=new Path2D();for(const sg of[-1,1]){let on=0;for(let d=Math.ceil(dA/12.5)*12.5;d<dB;d+=12.5){const a=brAt(b,d),m=brAt(b,d+6.25),c=brAt(b,d+12.5);if(a[4]<35.5||c[4]<35.5){on=0;continue}
    const t=sg*(a[5]+BRH),A=brPt(a,t,a[4]-12),Mi=brPt(m,t,m[4]),B=brPt(c,t,c[4]-12);tr.moveTo(A[0],A[1]);tr.lineTo(Mi[0],Mi[1]);tr.lineTo(B[0],B[1]);if(!on)ch.moveTo(A[0],A[1]);ch.lineTo(B[0],B[1]);on=1}}
  g.strokeStyle='#c9d3d9';g.lineWidth=Math.max(.9,px(.75));g.stroke(tr);g.strokeStyle='#e4eaed';g.lineWidth=Math.max(1.5,px(1));g.stroke(ch)}
 // deck: kerbs, asphalt, median barriers, lanes, parapets
 g.fillStyle=C.kerb;g.fill(band(BRH+.4));g.fillStyle=K.road;g.fill(band(BRH-1.3));
 if(s>.2){g.strokeStyle='#b9b7ac';g.lineWidth=Math.max(.6,px(.4));g.stroke(both(-6.25,0))}
 if(s>.12){g.setLineDash([6,9]);g.strokeStyle='rgba(240,236,220,.6)';g.lineWidth=.35;g.stroke(both(-1.8,0));g.stroke(both(1.8,0));g.setLineDash([])}
 if(s>.3){g.strokeStyle='rgba(240,236,220,.55)';g.lineWidth=.3;g.stroke(both(5.4,0));g.strokeStyle='rgba(232,189,58,.75)';g.stroke(both(-5.4,0))}
 g.strokeStyle=C.par;g.lineWidth=Math.max(.9,px(.6));g.stroke(both(BRH,1.1));
 // lamp posts along both parapets
 if(s>.6){g.strokeStyle='rgba(70,74,78,.85)';g.lineWidth=px(1);g.beginPath();const L=[];for(let d=Math.ceil(dA/50)*50;d<=dB;d+=50){const q=brAt(b,d),h=q[5]+BRH;if(q[4]<3)continue;for(const sg of[-1,1]){const a=brPt(q,sg*h,q[4]+1),c=brPt(q,sg*h,q[4]+11),e=brPt(q,sg*(h-2.4),q[4]+11);g.moveTo(a[0],a[1]);g.lineTo(c[0],c[1]);g.lineTo(e[0],e[1]);L.push(e)}}g.stroke();g.fillStyle='#d8dcdc';for(const e of L)g.fillRect(e[0]-.6,e[1]-.4,1.2,.8)}}
// an upright member with a lit and a shaded half
function brBar(g,A,B,w,C,px){const W=Math.max(w,px(1.6)),o=W*.25*BRLIT;g.lineCap='butt';g.strokeStyle=C.ts;g.lineWidth=W;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke();
 g.strokeStyle=C.tl;g.lineWidth=W*.5;g.beginPath();g.moveTo(A[0]+BRE[0]*o,A[1]+BRE[1]*o);g.lineTo(B[0]+BRE[0]*o,B[1]+BRE[1]*o);g.stroke()}
// a pylon of the Incheon Bridge (inverted Y, 238.5 m, two fans of 26 stays on each side) or a tower of the Yeongjong
// Bridge (107 m portal whose main cables lean in to the tower tops and hang the deck by its edges)
function drawBT(g,o,s,lw){const b=o.br,ib=b.kind==='ib',q=brAt(b,o.d),zd=q[4],h=q[5]+BRH,px=n=>n/s,C=BRC[b.kind],near=(-q[3]*CAM[0]+q[2]*CAM[1])>0?1:-1,L=(t,z)=>brPt(q,t,z);
 // whatever stands beyond the deck is cut where the deck passes in front of it
 const behind=f=>{g.save();const p=new Path2D(),a=brAt(b,o.d-60),c=brAt(b,o.d+60);p.rect(-9e4,-9e4,18e4,18e4);[brPt(a,-h,a[4]),brPt(c,-h,c[4]),brPt(c,h,c[4]),brPt(a,h,a[4])].forEach((v,i)=>i?p.lineTo(v[0],v[1]):p.moveTo(v[0],v[1]));p.closePath();g.clip(p,'evenodd');f();g.restore()};
 g.lineJoin='round';
 if(ib){const J=L(0,162),T=L(0,238.5),tz=34*(1-zd/162),N=26,st=s>.6?1:s>.25?2:4;
  const fan=sg=>{g.strokeStyle='rgba(238,242,242,.88)';g.lineWidth=Math.max(.32,px(.5));g.beginPath();for(let j=0;j<N;j+=st){const a=L(0,167+j*2.6);for(const dir of[-1,1]){const e=brAt(b,o.d+dir*(dir*o.d<0?14+j*15:12+j*12.6)),c=brPt(e,sg*(h-1.3),e[4]+.9);g.moveTo(a[0],a[1]);g.lineTo(c[0],c[1])}}g.stroke()};
  // far leg: hidden by the deck below it, in front of it above; then the far fan, the near leg, the mast, the near fan
  behind(()=>brBar(g,L(-near*34,3),L(-near*tz,zd),7,C,px));brBar(g,L(-near*tz,zd),J,7,C,px);fan(-near);brBar(g,L(near*34,3),J,7,C,px);brBar(g,J,T,6.4,C,px);fan(near)}
 else{const sgn=o.d<0?-1:1,tz=21-9*zd/107;
  // main cable of one side: from the middle of the span over the tower top to the anchor in the deck, with its hangers
  const cab=sg=>{const P=[],H=new Path2D();for(let x=0;x<=150;x+=6.25){const f=1-x/150,e=brAt(b,o.d-sgn*x),p=brPt(e,sg*(18-6*f*f),zd+4+(107-zd-4)*f*f);P.push(p);if(x%12.5===0&&x>0){const d2=brPt(e,sg*(h-.2),e[4]+1);H.moveTo(p[0],p[1]);H.lineTo(d2[0],d2[1])}}
   P.reverse();for(let x=6.25;x<=125;x+=6.25){const u=x/125,e=brAt(b,o.d+sgn*x),p=brPt(e,sg*(12+6*u),107+(e[4]+1.5-107)*u-22*u*(1-u));P.push(p);if(x%12.5===0&&x<125){const d2=brPt(e,sg*(h-.2),e[4]+1);H.moveTo(p[0],p[1]);H.lineTo(d2[0],d2[1])}}
   g.strokeStyle='rgba(240,243,244,.85)';g.lineWidth=Math.max(.3,px(.45));if(s>.18)g.stroke(H);g.strokeStyle='#f3f6f7';g.lineWidth=Math.max(1.5,px(1.1));g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()};
  behind(()=>brBar(g,L(-near*21,3),L(-near*tz,zd),4.6,C,px));brBar(g,L(-near*tz,zd),L(-near*12,107),4.6,C,px);cab(-near);
  for(const [z,t] of[[103,12.3],[88,13.6]]){const a=L(-t,z),c=L(t,z);g.strokeStyle=C.ts;g.lineWidth=Math.max(3.4,px(1.3));g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(c[0],c[1]);g.stroke();g.strokeStyle=C.tl;g.lineWidth=Math.max(1.4,px(.6));g.beginPath();g.moveTo(a[0]+UP[0],a[1]+UP[1]);g.lineTo(c[0]+UP[0],c[1]+UP[1]);g.stroke()}
  brBar(g,L(near*21,3),L(near*12,107),4.6,C,px);cab(near)}}
// ---- jet bridges: rotunda, telescopic tunnel on a drive column, cab at the door ----
function drawStands(g,s,X0,X1,Y0,Y1){if(s<=.45)return;for(const q of gates){if(q.x<X0-80||q.x>X1+80||-q.y<Y0-80||-q.y>Y1+80)continue;const a=q.hdg*Math.PI/180,ux=Math.sin(a),uy=-Math.cos(a),lx=uy,ly=-ux,sx=q.x,sy=-q.y;
  // stand markings: red equipment restraint box and stop bars
  g.strokeStyle='rgba(200,52,40,.85)';g.lineWidth=.35;g.setLineDash([2,1.5]);g.beginPath();const c=(f,t)=>[sx+ux*f+lx*t,sy+uy*f+ly*t];g.moveTo(...c(4,-11));g.lineTo(...c(34,-11));g.lineTo(...c(34,11));g.lineTo(...c(4,11));g.closePath();g.stroke();g.setLineDash([]);
  g.strokeStyle='#f1ecdc';g.lineWidth=.5;g.beginPath();for(const f of[17,21,25,29]){g.moveTo(...c(f,-1.8));g.lineTo(...c(f,1.8))}g.stroke()}}
// one telescopic jet bridge (two for the largest aircraft): rotunda at the building, tunnel on a drive column, cab at the forward left door
// a jet bridge only changes when an aircraft docks or leaves: stamped from its own picture in between
function putJB(g,m,q,S){if(!q.jb)return;const p=q.occ&&planes.get(q.occ),dk=p&&p.ph==='park',R=dk?32+MODEL[typeKey(p.t||'')].L*.62:36,e=stampOf(q,'_st',dk?p.id+'|'+p.t+'|'+p.x+'|'+p.y:'',S,q.gx,-q.gy,[-R,-R,R,R],(sg,m2,s)=>{setM(sg,m2);drawJB(sg,s,q)});
 if(e)putStamp(g,m,e,q.gx,-q.gy,S);else{setM(g,m);g.lineJoin='round';drawJB(g,S,q)}}
function drawJB(g,s,q){if(!q.jb)return;const a=q.hdg*Math.PI/180,ux=Math.sin(a),uy=-Math.cos(a),lx=uy,ly=-ux,p=q.occ&&planes.get(q.occ),md=p&&p.ph==='park'?MODEL[typeKey(p.t||'')]:null,sx=md?p.x:q.x,sy=md?-p.y:-q.y,L=md?md.L:38,F=md?md.F:3.9,zc=md?Math.max(3.6,F*.85):3.8;
 const faces=[[q.gx,-q.gy,L/2-L*.1]];if(md&&L>60&&q.g2)faces.push([q.g2[0],-q.g2[1],L/2-L*.26]);
 for(const [ex,ey,fd] of faces){const R=[ex-ux*10,ey-uy*10],C=md?[sx+ux*fd+lx*(F/2+2.3),sy+uy*fd+ly*(F/2+2.3)]:[R[0]-ux*13+lx*4,R[1]-uy*13+ly*4],dx=C[0]-R[0],dy=C[1]-R[1],Ln=Math.hypot(dx,dy)||1,hx=dx/Ln,hy=dy/Ln,mx=(R[0]+C[0])/2,my=(R[1]+C[1])/2;
  g.fillStyle='rgba(18,22,16,.28)';boxShadow(g,mx,my,hx,hy,Ln,3.4,zc+3);boxShadow(g,ex-ux*5,ey-uy*5,ux,uy,10,3.4,zc+3);
  // fixed glass link from the building face to the rotunda
  {const t2=q.area==='제2여객터미널';box3(g,ex-ux*5,ey-uy*5,ux,uy,10.5,3.3,zc+.2,3.3,t2?'#7c93a2':'#7f8a90',t2?'#d9dee1':'#d4d8da')}
  for(const t of[-1.3,1.3]){const x=ex-ux*7-lx*t,y=ey-uy*7-ly*t;g.strokeStyle='#59625f';g.lineWidth=.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+UP[0]*zc,y+UP[1]*zc);g.stroke()}
  box3(g,R[0],R[1],ux,uy,5.4,5.4,0,zc+3.8,'#7d898d','#9aa6aa');
  const dcx=R[0]+hx*Ln*.7,dcy=R[1]+hy*Ln*.7;box3(g,dcx,dcy,hx,hy,2.2,4.4,0,.9,'#33373a');g.strokeStyle='#5b6468';g.lineWidth=.45;g.beginPath();for(const t of[-1.2,1.2]){const x=dcx-hy*t,y=dcy+hx*t;g.moveTo(x+UP[0]*.9,y+UP[1]*.9);g.lineTo(x+UP[0]*(zc+.2),y+UP[1]*(zc+.2))}g.stroke();
  const k1=.52;box3(g,R[0]+dx*k1/2,R[1]+dy*k1/2,hx,hy,Ln*k1,3.7,zc+.15,3.4,'#a3adb1','#d9dfe0');box3(g,R[0]+dx*(k1+1)/2,R[1]+dy*(k1+1)/2,hx,hy,Ln*(1-k1),3.4,zc,3.2,'#b2bcbf','#e6eaeb');
  if(s>.6){g.strokeStyle='rgba(80,92,96,.6)';g.lineWidth=.18;g.beginPath();for(const f of[.25,.5,.75]){const x=R[0]+dx*f+UP[0]*(zc+3.4),y=R[1]+dy*f+UP[1]*(zc+3.4);g.moveTo(x-hy*1.8,y+hx*1.8);g.lineTo(x+hy*1.8,y-hx*1.8)}g.stroke()}
  const cx2=md?lx:-hx,cy2=md?ly:-hy;box3(g,C[0],C[1],cx2,cy2,4,4.8,zc-.2,3.7,'#c6ced1','#eef2f2');
  if(s>.6&&md){const x=C[0]-lx*2.05,y=C[1]-ly*2.05;g.fillStyle='#22313a';g.beginPath();g.moveTo(x-ux*2+UP[0]*(zc+1.3),y-uy*2+UP[1]*(zc+1.3));g.lineTo(x+ux*2+UP[0]*(zc+1.3),y+uy*2+UP[1]*(zc+1.3));g.lineTo(x+ux*2+UP[0]*(zc+3),y+uy*2+UP[1]*(zc+3));g.lineTo(x-ux*2+UP[0]*(zc+3),y-uy*2+UP[1]*(zc+3));g.fill()}}}
// ---- stamps: small pictures drawn once and put down many times ----
// A jet bridge, the equipment round a parked aircraft or a vehicle takes dozens of small fills. Each is drawn once into a
// canvas of its own, at the scale of the moment and around an anchor point on the map, and stamped from that afterwards.
// box: what the drawing covers, in metres around the anchor. draw(g,m2,s) paints in map coordinates after setM(g,m2).
function mkStamp(s,ax,ay,box,draw,old){const L=[s*CB,-s*KC*SB,s*SB,s*KC*CB];let X0=1e9,Y0=1e9,X1=-1e9,Y1=-1e9;for(const [x,y] of[[box[0],box[1]],[box[2],box[1]],[box[0],box[3]],[box[2],box[3]]]){const X=L[0]*x+L[2]*y,Y=L[1]*x+L[3]*y;X0=Math.min(X0,X);X1=Math.max(X1,X);Y0=Math.min(Y0,Y);Y1=Math.max(Y1,Y)}
 X0=Math.floor(X0)-1;Y0=Math.floor(Y0)-1;const w=Math.ceil(X1-X0)+1,h=Math.ceil(Y1-Y0)+1;if(w*h*DPR*DPR>9e5)return null;
 const c=old?old.c:document.createElement('canvas');c.width=Math.ceil(w*DPR);c.height=Math.ceil(h*DPR);const g=c.getContext('2d');g.lineJoin='round';draw(g,[L[0],L[1],L[2],L[3],-X0-L[0]*ax-L[2]*ay,-Y0-L[1]*ax-L[3]*ay],s);return{c,s,dx:X0,dy:Y0,w:c.width/DPR,h:c.height/DPR,f:0}}
// the stamp kept on o[slot]: made again when what it shows changes (key), or when the scale has moved on: any change at
// rest (beyond 1.2%, as for the base picture), only a large one while the view is zooming (STLOOSE), when it is stretched instead.
// After a zoom at most STB stamps are made again per frame, so that the frame in which the view comes to rest stays short.
let STLOOSE=false,STF=0,STB=0;const STREG=new Set();
function stampOf(o,slot,key,S,ax,ay,box,draw){let e=o[slot];const r=e?S/e.s:0;if(!e||e.key!==key||r<.6||r>1.7||(!STLOOSE&&Math.abs(r-1)>.012&&STB-->0)){const n=mkStamp(S,ax,ay,box,draw,e);if(n){n.key=key;if(!e)STREG.add([o,slot])}o[slot]=e=n}if(e)e.f=STF;return e}
function putStamp(g,m,e,x,y,S){const P=pj(m,x,y),r=S/e.s;g.setTransform(DPR,0,0,DPR,0,0);g.drawImage(e.c,P[0]+e.dx*r,P[1]+e.dy*r,e.w*r,e.h*r)}
// stamps not used for ten seconds give their memory back
function stampSweep(){STB=6;if(++STF%300)return;for(const q of STREG){const e=q[0][q[1]];if(!e||STF-e.f>600){if(e){e.c.width=e.c.height=0;q[0][q[1]]=null}STREG.delete(q)}}}
// ---- parked cars in surface lots and on parking garage roofs ----
const CARC=['#ececea','#ececea','#e3e3df','#dcdcd6','#2b2d30','#3a3d40','#8c9298','#a7adb2','#c9c9c4','#d8d2c2','#7a2e26','#2f4f7a','#4d5a44','#5a6068'];
const hitc=document.createElement('canvas').getContext('2d');
// parked cars: in a lot with mapped aisles, one row of bays on each side of every aisle (nose to the aisle, never on it);
// otherwise (and on parking-garage roofs) double rows along the lot's long axis with a 6 m aisle between pairs
function carsIn(f,seedK){if(f.cars)return f.cars;const out=[],st=[];let sd=Math.floor(Math.abs(f.x0*3+f.y0*7+seedK))%2147483646+1;const r=()=>(sd=sd*16807%2147483647)/2147483647;
 const inP=(x,y)=>hitc.isPointInPath(f.p,x,y,'evenodd'),occ=seedK?.42:.56,H=new Set(),free=(x,y)=>{const k=Math.round(x/2.3)+','+Math.round(y/2.3);if(H.has(k))return false;H.add(k);return true};
 const near=[];if(!seedK)for(const c of['s','t','p'])for(const a of M.road[c]||[])if(a.x1>f.x0-8&&a.x0<f.x1+8&&a.y1>f.y0-8&&a.y0<f.y1+8)near.push([a,c]);
 const hw={s:2.7,t:4,p:6.2},SG=[],GB=new Map(),gk=(i,j)=>i*100003+j;
 for(const [a,c] of near){const P=a.pts[0],h=hw[c];for(let i=0;i+3<P.length;i+=2){const n=SG.length;SG.push([P[i],P[i+1],P[i+2],P[i+3],h]);
   const i0=Math.floor((Math.min(P[i],P[i+2])-h)/20),i1=Math.floor((Math.max(P[i],P[i+2])+h)/20),j0=Math.floor((Math.min(P[i+1],P[i+3])-h)/20),j1=Math.floor((Math.max(P[i+1],P[i+3])+h)/20);
   if((i1-i0+1)*(j1-j0+1)>400)continue;for(let ii=i0;ii<=i1;ii++)for(let jj=j0;jj<=j1;jj++){const k=gk(ii,jj);let l=GB.get(k);if(!l)GB.set(k,l=[]);l.push(n)}}}
 const onRoad=(x,y)=>{const l=GB.get(gk(Math.floor(x/20),Math.floor(y/20)));if(!l)return false;for(const n of l){const [x0,y0,x1,y1,h]=SG[n],vx=x1-x0,vy=y1-y0,L2=vx*vx+vy*vy||1,t=Math.max(0,Math.min(1,((x-x0)*vx+(y-y0)*vy)/L2)),dx=x-x0-vx*t,dy=y-y0-vy*t;if(dx*dx+dy*dy<h*h)return true}return false};
 const slot=(x,y,nx,ny)=>{const ex=-ny,ey=nx;for(const a of[-2.25,2.25])for(const b of[-.95,.95])if(!inP(x+nx*a+ex*b,y+ny*a+ey*b))return;if(onRoad(x,y)||onRoad(x-nx*2.2,y-ny*2.2)||!free(x,y))return;st.push(x,y,nx,ny);const cl=.5+.5*Math.sin(x*.008+y*.011+seedK*3.1)*Math.sin(x*.0031-y*.0062);if(r()<occ*(.4+cl*1.1))out.push([x,y,nx,ny,Math.floor(r()*CARC.length),depth(x,y)])};
 const d=f.pts[0];let A=0;for(let i=0;i<d.length;i+=2){const j=(i+2)%d.length;A+=d[i]*d[j+1]-d[j]*d[i+1]}A=Math.abs(A)/2;
 let used=0,c2=0,s2=0;for(const [a,c] of near){if(c!=='s')continue;const P=a.pts[0];for(let i=0;i+3<P.length;i+=2){const x0=P[i],y0=P[i+1],dx=P[i+2]-x0,dy=P[i+3]-y0,L=Math.hypot(dx,dy);if(L<3)continue;
   if(!inP(x0+dx/2,y0+dy/2))continue;const ux=dx/L,uy=dy/L,t2=2*Math.atan2(uy,ux);used+=L;c2+=L*Math.cos(t2);s2+=L*Math.sin(t2);for(let t=1.4;t<L-1;t+=2.75)for(const sg of[-1,1]){const nx=-uy*sg,ny=ux*sg,x=x0+ux*t+nx*5.1,y=y0+uy*t+ny*5.1;slot(x,y,-nx,-ny)}}}
 // aisles cover too little of the lot (only its edge roads are mapped): bay rows across the whole lot, along the aisles' main direction
 if(st.length/4*14<.4*A){st.length=0;out.length=0;H.clear();let cx=0,cy=0,n=0;for(let i=0;i<d.length;i+=2){cx+=d[i];cy+=d[i+1];n++}cx/=n;cy/=n;let sxx=0,sxy=0,syy=0;for(let i=0;i<d.length;i+=2){const x=d[i]-cx,y=d[i+1]-cy;sxx+=x*x;sxy+=x*y;syy+=y*y}
  const an=used>30?.5*Math.atan2(s2,c2):.5*Math.atan2(2*sxy,sxx-syy),ax=Math.cos(an),ay=Math.sin(an),bx=-ay,by=ax,R=Math.hypot(f.x1-f.x0,f.y1-f.y0)/2+5;
  f.ais=[];for(let v=-R+3;v<R;v+=16)f.ais.push(cx+bx*(v+10.5)-ax*R,cy+by*(v+10.5)-ay*R,cx+bx*(v+10.5)+ax*R,cy+by*(v+10.5)+ay*R);for(let v=-R+3;v<R;v+=16)for(const [off,sg] of[[0,-1],[5,1]])for(let u=-R;u<R;u+=2.75){const x=cx+ax*u+bx*(v+off),y=cy+ay*u+by*(v+off);slot(x,y,bx*sg,by*sg);if(out.length>2500)break}}
 out.sort((a,b)=>a[5]-b[5]);f.stalls=st;return f.cars=out}
// bay lines: a short white tick on both sides of every bay
function drawStalls(g,f,z,s){const S=f.stalls;if(!S||!S.length)return;const ox=UP[0]*z,oy=UP[1]*z;if(f.ais&&f.ais.length){g.save();g.translate(ox,oy);g.clip(f.p,'evenodd');g.beginPath();for(let i=0;i<f.ais.length;i+=4){g.moveTo(f.ais[i],f.ais[i+1]);g.lineTo(f.ais[i+2],f.ais[i+3])}g.strokeStyle='rgba(40,40,38,.28)';g.lineWidth=5.6;g.lineCap='butt';g.stroke();g.setLineDash([3,4]);g.strokeStyle='rgba(236,232,218,.4)';g.lineWidth=Math.max(.15,.6/s);g.stroke();g.setLineDash([]);g.restore()}g.beginPath();for(let i=0;i<S.length;i+=4){const x=S[i]+ox,y=S[i+1]+oy,nx=S[i+2],ny=S[i+3],ex=-ny*1.3,ey=nx*1.3;
  for(const k of[-1,1]){g.moveTo(x+ex*k-nx*2.5,y+ey*k-ny*2.5);g.lineTo(x+ex*k+nx*2.4,y+ey*k+ny*2.4)}}g.strokeStyle='rgba(236,232,218,.55)';g.lineWidth=Math.max(.16,.7/s);g.lineCap='butt';g.stroke()}
function drawCars(g,list,z,s){if(s<.45){for(const c of list){g.fillStyle=CARC[c[4]];const x=c[0]+UP[0]*(z+1.35),y=c[1]+UP[1]*(z+1.35);g.save();g.translate(x,y);g.transform(c[2],c[3],-c[3],c[2],0,0);g.fillRect(-2.15,-.85,4.3,1.7);g.fillStyle='rgba(32,44,54,.8)';g.fillRect(-1.15,-.72,1.9,1.44);g.restore()}}
 else for(const c of list){if(s>1.15&&vModel(g,c[0],c[1],c[2],c[3],'car',CARC[c[4]],z))continue;box3(g,c[0],c[1],c[2],c[3],4.4,1.8,z,.66,CARC[c[4]]);box3(g,c[0]-c[2]*.28,c[1]-c[3]*.28,c[2],c[3],2.25,1.58,z+.66,.52,'#28343c',shade(CARC[c[4]],1.1))}}
// ---- moving traffic: cars, buses and taxis on the roads, airport vehicles on the service roads ----
const VT={car:[4.5,1.8,1.45],taxi:[4.7,1.8,1.5],bus:[12,2.5,3.2],van:[5.2,2,2.1],tug:[6,2.7,1.6],fuel:[10,2.6,3],fol:[4.6,1.9,1.7],cat:[8,2.5,3.6],truck:[9,2.5,3],cart:[3,1.6,1.4],belt:[7.5,2,1.6],tbl:[8,3.4,1.6]};
const SVC=[['bus','#e7e5da'],['bus','#5a8fc8'],['van','#f2f2ee'],['tug','#e3b62c'],['fuel','#dcdcd2'],['fol','#f0c419'],['cat','#e8edef'],['truck','#d4d0c4'],['van','#e3b62c']];
let VEH=[],VL=[],VK=new Map(),PARK=[];
function vline(P,Z,cls){if(P.length<4)return;const cum=[0];for(let i=2;i<P.length;i+=2)cum.push(cum[cum.length-1]+Math.hypot(P[i]-P[i-2],P[i+1]-P[i-1]));const o={P,Z,cum,len:cum[cum.length-1],cls,id:VL.length,turn:new Float32Array(P.length/2)};if(o.len<4)return;for(let i=1;i<P.length/2-1;i++){const ax=P[i*2]-P[i*2-2],ay=P[i*2+1]-P[i*2-1],bx=P[i*2+2]-P[i*2],by=P[i*2+3]-P[i*2+1],la=Math.hypot(ax,ay)||1,lb=Math.hypot(bx,by)||1;o.turn[i]=Math.acos(Math.max(-1,Math.min(1,(ax*bx+ay*by)/(la*lb))))}VL.push(o);
 for(const [e,i] of[[0,0],[1,P.length-2]]){const k=Math.round(P[i]/4)+','+Math.round(P[i+1]/4);if(!VK.has(k))VK.set(k,[]);VK.get(k).push([o,e])}}
function mkVeh(l,s0,dir,r){let ty='car',col=CARC[Math.floor(r()*CARC.length)];const c=l.cls;
 if(c==='s'){const v=SVC[Math.floor(r()*SVC.length)];ty=v[0];col=v[1]}else if(c==='deck'||c==='curb'){const q=r();if(q<.28){ty='taxi';col='#e47f2a'}else if(q<.4){ty='bus';col=q<.34?'#2f6fb0':'#3a8b57'}}else{const q=r();if(q<.06){ty='bus';col='#2f6fb0'}else if(q<.14){ty='truck';col='#c9c5b8'}}
 if(c==='deck'||c==='curb')dir=1;const v0=({m:25,p:14,t:12,s:8,deck:7,curb:6}[c]||10)*(.82+r()*.36);return{l,s:s0,dir,v:v0,v0,ty,col,ln:Math.floor(r()*4),gap:999,leadV:0,hx:0,hy:0,loff:null,q:r(),i:0}}
function initVehicles(){VEH=[];VL=[];VK=new Map();let sd=11;const r=()=>(sd=sd*16807%2147483647)/2147483647,near=(f,R)=>Math.hypot((f.x0+f.x1)/2-400,(f.y0+f.y1)/2-560)<R;
 const cen=f=>[(f.x0+f.x1)/2,(f.y0+f.y1)/2],segD=(p,a,b)=>{const vx=b[0]-a[0],vy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*vx+(p[1]-a[1])*vy)/(vx*vx+vy*vy)));return Math.hypot(p[0]-a[0]-vx*t,p[1]-a[1]-vy*t)},AC=[400,-560],corr=f=>{const c=cen(f);if(Math.hypot(c[0]-AC[0],c[1]-AC[1])<6000)return true;for(const b of M.bridges){const e=[b.c[0]+(b.c[0]-AC[0])*.18,b.c[1]+(b.c[1]-AC[1])*.18];if(segD(c,AC,e)<1600)return true}return false},nearT=(f,R)=>{const c=cen(f);return Math.hypot(c[0]-M.tc[0],c[1]-M.tc[1])<R||Math.hypot(c[0]-M.t2c[0],c[1]-M.t2c[1])<R};
 for(const f of M.road.m||[])if(corr(f))vline(f.pts[0],null,'m');for(const f of M.road.l||[])if(corr(f))vline(f.pts[0],null,'p');for(const c of['p','t'])for(const f of M.road[c]||[])if(nearT(f,c==='p'?3500:2200))vline(f.pts[0],null,c);
 // airside service roads only: OSM 'service' roads also run round hotels, car parks and villages, and apron
 // vehicles (tugs, fuel, catering, follow-me, apron buses) must never be seen out there. A line counts as
 // airside when at least half its points fall inside the airfield area polygon.
 const airside=f=>{const P=f.pts[0];let n=0;for(let i=0;i<P.length;i+=2)if(M.area.some(a=>PIP.isPointInPath(a.p,P[i],P[i+1],'evenodd')))n++;return n*2>=P.length/2};
 for(const f of (M.road.s||[]).concat(M.road.sa||[]))if(near(f,6500)&&airside(f))vline(f.pts[0],null,'s');for(const c of['m','l','p','t','s'])for(const f of (M.road['u'+c]||[]).concat(M.road['o'+c]||[]))if((c==='m'||c==='l'?corr(f):nearT(f,3500))&&(c!=='s'||airside(f))){const n0=VL.length;vline(f.pts[0],null,c==='l'?'p':c);if(VL.length>n0)VL[VL.length-1].tun=1}for(const d of M.curb){const dep=d.lv>=2&&nearT(d,900);if(!(dep||(d.cls==='m'||d.cls==='l'?corr(d):nearT(d,3500))))continue;vline(d.P,d.Z,dep?'deck':d.cls==='l'?'p':d.cls);const o=VL[VL.length-1];if(o&&o.P===d.P&&!d.r)o.dk=d;if(o&&o.P===d.P&&d.low)o.tun=1} // the lower deck of Yeongjong Bridge is out of sight
 // traffic is densest round the terminals and thins out with distance: far roads only need a hint of movement
 for(const l of VL){const k=l.P.length>>2<<1,far=Math.min(Math.hypot(l.P[k]-M.tc[0],l.P[k+1]-M.tc[1]),Math.hypot(l.P[k]-M.t2c[0],l.P[k+1]-M.t2c[1])),thin=l.cls==='s'||l.cls==='deck'||l.cls==='curb'?1:far<3000?1:far<6000?1.8:3.2,per=({m:440,p:600,t:520,s:300,deck:60,curb:52}[l.cls]||600)*thin,n=Math.floor(l.len/per+r());for(let i=0;i<n;i++)VEH.push(mkVeh(l,(i+.15+r()*.7)/Math.max(1,n)*l.len,r()<.5?1:-1,r))}
 // lots near the terminals get cars driving in and out
 PARK=[];const lots=(M.infra.pk||[]).filter(f=>f.sz>60&&(Math.hypot((f.x0+f.x1)/2-M.tc[0],(f.y0+f.y1)/2-M.tc[1])<2500||Math.hypot((f.x0+f.x1)/2-M.t2c[0],(f.y0+f.y1)/2-M.t2c[1])<2500));
 const pub=VL.filter(l=>l.cls!=='deck');for(const f of lots){const cx=(f.x0+f.x1)/2,cy=(f.y0+f.y1)/2;let best=null,bd=1e9;for(const l of pub)for(let i=0;i<l.P.length;i+=2){const d=Math.hypot(l.P[i]-cx,l.P[i+1]-cy);if(d<bd){bd=d;best=[l.P[i],l.P[i+1]]}}if(best&&bd<700)PARK.push({f,e:best,t:r()*6})}
 VHG=vehHide()}
// ---- what hides a vehicle ----
// Each lane gets one flag per HS metres and per side of the road. Bits 1/2: the spot is out of sight there, under a building
// or behind one (inside the outline the building covers on screen), which is all that matters while vehicles are dots.
// Bits 4/8: nothing in the per-frame drawing would cover a vehicle there (a low building, or the inside of a tall one), so it
// is left out at every zoom; behind a tall building it is drawn and the building is put back over it.
// The pass takes a fifth of a second in all, so it runs a few milliseconds per frame after the map is up (VHG).
const HS=4;let VHG=null;
function* vehHide(){const G=96,cells=new Map(),SX=[],SY=[],SL=[],SK=[],SBT=[];
 for(const l of VL){if(l.tun)continue;const n=Math.ceil(l.len/HS)+1,cum=l.cum,P=l.P,cl=l.cls,lane=cl==='m'?2.6:cl==='deck'||cl==='curb'?1.7:cl==='s'?2.2:2.4;l.hid=new Uint8Array(n);let j=0;
  for(let k=0;k<n;k++){const s=Math.min(l.len,k*HS);while(j<cum.length-2&&cum[j+1]<s)j++;const f=(s-cum[j])/((cum[j+1]-cum[j])||1),ax=P[j*2],ay=P[j*2+1],bx=P[j*2+2],by=P[j*2+3],L=Math.hypot(bx-ax,by-ay)||1,dx=(bx-ax)/L,dy=(by-ay)/L,x=ax+(bx-ax)*f,y=ay+(by-ay)*f,z=l.Z?l.Z[j]+(l.Z[j+1]-l.Z[j])*f:0;if(z>2)continue;
   for(const [sg,bit] of[[1,1],[-1,2]]){const X=x-dy*lane*sg,Y=y+dx*lane*sg,key=Math.floor(X/G)+','+Math.floor(Y/G);let c=cells.get(key);if(!c)cells.set(key,c=[]);c.push(SX.length);SX.push(X);SY.push(Y);SL.push(l);SK.push(k);SBT.push(bit)}}}
 for(const b of M.bld){if(b.h<2.5||b.kind==='clip'||!b.pts||!b.walls)continue;const za=b.z0||0,x0=b.bx0,x1=b.bx1,y0=b.by0,y1=b.by1,tall=b.tall;let sil;
  for(let gx=Math.floor(x0/G);gx<=Math.floor(x1/G);gx++)for(let gy=Math.floor(y0/G);gy<=Math.floor(y1/G);gy++){const c=cells.get(gx+','+gy);if(!c)continue;yield;
   for(const i of c){const X=SX[i],Y=SY[i];if(X<x0||X>x1||Y<y0||Y>y1)continue;const hd=SL[i].hid,k=SK[i],bit=SBT[i];if((hd[k]&bit*5)===bit*5)continue;
    if(sil===undefined)sil=silOf(b);if(!sil)break;if(!hitc.isPointInPath(sil,X,Y))continue;
    hd[k]|=bit;if(!tall||(!za&&b.p&&hitc.isPointInPath(b.p,X,Y,'evenodd')))hd[k]|=bit*4}}}}
// ---- aircraft on the ground, as vehicles see them ----
// an aircraft's plan outline in its own frame (nose toward -y): fuselage, swept wing and tailplane, widened by mg
function acOf(p){const md=MODEL[typeKey(p.t||'')],h=(p.trk||0)*Math.PI/180;return{x:p.x,y:-p.y,ca:Math.cos(h),sa:Math.sin(h),md,R:Math.max(md.L,md.S)/2,k:1}}
function inAc(a,x,y,mg){const dx=x-a.x,dy=y-a.y,lx=Math.abs(dx*a.ca+dy*a.sa),ly=-dx*a.sa+dy*a.ca,md=a.md,hl=md.L/2;
 if(ly<-hl-mg||ly>hl+mg)return false;if(lx<md.F/2+mg)return true;const semi=md.S/2;
 if(lx<semi+mg){const f=Math.min(1,Math.max(0,(lx-md.F/2)/(semi-md.F/2))),tp=md.tips[0],le=md.y0+f*(tp[1]-md.y0),te=md.y0+md.rc+f*(tp[2]-md.y0-md.rc);if(ly>le-mg&&ly<te+mg)return true}
 return ly>hl*.62-mg&&lx<md.S*.19+mg}
// a spot on the ground that the aircraft's picture covers: under it, or just behind its body, wing or fin as the camera sees it
function underAc(a,x,y){const k=a.k,md=a.md,F=md.F;for(const z of[0,F*.5,F]){if(inAc(a,a.x+(x-UP[0]*z*k-a.x)/k,a.y+(y-UP[1]*z*k-a.y)/k,1.2))return true}
 for(const z of[F*1.6,F*2.3,F+md.fh*.9]){const dx=(x-UP[0]*z*k-a.x)/k,dy=(y-UP[1]*z*k-a.y)/k,lx=dx*a.ca+dy*a.sa,ly=-dx*a.sa+dy*a.ca;if(Math.abs(lx)<1.8&&ly>md.L*.24&&ly<md.L*.5+1)return true}return false}
// the strip a moving aircraft is about to pass over (it may be rolling forward or being pushed back)
function acPath(a,x,y){const dx=x-a.x,dy=y-a.y,t=dx*a.ux+dy*a.uy;return t>0&&t<a.R+a.ext&&Math.abs(dx*a.uy-dy*a.ux)<a.md.S/2+7}
let GAC=[],acEl=0;
function acScan(el){GAC=[];for(const p of planes.values()){if(p.alt>200||p.x*p.x+p.y*p.y>6e7)continue;const a=acOf(p),mx=p._ax==null?0:a.x-p._ax,my=p._ax==null?0:a.y-p._ay,d=Math.hypot(mx,my);a.v=el>0?d/el:0;p._ax=a.x;p._ay=a.y;
  a.mv=a.v>.7&&a.v<90;a.ux=a.mv?mx/d:0;a.uy=a.mv?my/d:0;a.ext=a.mv?Math.min(150,20+a.v*7):0;a.R2=(a.R+a.ext+36)**2;GAC.push(a)}}
function lanePt(l,s){s=Math.max(0,Math.min(l.len,s));const cum=l.cum,P=l.P;let lo=0,hi=cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=s)lo=m;else hi=m}const f=(s-cum[lo])/((cum[hi]-cum[lo])||1);return[P[lo*2]+(P[hi*2]-P[lo*2])*f,P[lo*2+1]+(P[hi*2+1]-P[lo*2+1])*f]}
// what an apron vehicle does about the aircraft near it: 0 carry on, 1 wait (an aircraft is moving across the way ahead),
// 2 turn back (a standing aircraft is in the way). A vehicle caught under an aircraft carries on and gets clear.
function acCheck(c){const l=c.l,[x,y]=lanePt(l,c.s);let r=0,p1=null,p2;
 for(const a of GAC){const d2=(x-a.x)*(x-a.x)+(y-a.y)*(y-a.y);if(d2>a.R2||inAc(a,x,y,1.5))continue;
  if(!p1){p1=lanePt(l,c.s+c.dir*10);p2=lanePt(l,c.s+c.dir*20)}
  if(inAc(a,p1[0],p1[1],4)||inAc(a,p2[0],p2[1],4))r=Math.max(r,a.mv?1:2);
  else if(a.mv&&!acPath(a,x,y)&&(acPath(a,p1[0],p1[1])||acPath(a,p2[0],p2[1])))r=Math.max(r,1)}
 return r}
// traffic flow: cruise speed per vehicle, gentle acceleration and braking, slowing for the vehicle
// ahead and for bends, a pause at the kerb on the terminal decks, and a slow turn round at a dead end
let vehGapT=0,vehDead=0;
function vehGaps(){const groups=new Map();for(const c of VEH){if(c.out!=null||c.q>Q.veh)continue;const k=c.l.id*4+(c.dir>0?2:0)+((c.l.cls==='deck'||c.l.cls==='curb')?c.ln%2:0);let g=groups.get(k);if(!g)groups.set(k,g=[]);g.push(c)}
 for(const g of groups.values()){g.sort((a,b)=>(a.s-b.s)*a.dir);for(let i=0;i<g.length;i++){const c=g[i],lead=g[i+1];if(!lead){c.gap=999;c.leadV=0;continue}c.gap=(lead.s-c.s)*c.dir-((VT[lead.ty]||VT.car)[0]+(VT[c.ty]||VT.car)[0])/2;c.leadV=lead.v}}}
// the lane segment a vehicle is on: it rarely changes, so the search starts from the one found last time
function vehSeg(c){const cum=c.l.cum,n=cum.length-2;let i=c.i|0;if(i>n)i=n;while(i<n&&cum[i+1]<=c.s)i++;while(i>0&&cum[i]>c.s)i--;return c.i=i}
function stepVeh(dt){if(VHG){const t0=performance.now();do{if(VHG.next().done){VHG=null;break}}while(performance.now()-t0<4)}
 vehGapT-=dt;acEl+=dt;if(vehGapT<=0){vehGapT=.2;vehGaps();acScan(acEl);acEl=0;for(const c of VEH)if(c.l.cls==='s'&&c.out==null&&c.q<=Q.veh)c.ab=GAC.length?acCheck(c):0}
 for(const c of VEH){if(c.q>Q.veh)continue;
  if(c.out!=null){ // driving into or out of a parking bay
   if(c.t>0){c.t-=dt;c.v=0;continue}
   const remain=c.dir>0?c.path.len-c.s:c.s,vt=Math.min(5,Math.sqrt(4*Math.max(0,remain))+.4);
   c.v+=Math.max(-3*dt,Math.min(2*dt,vt-c.v));c.s+=c.dir*c.v*dt;
   if(c.s>=c.path.len){c.s=c.path.len;c.dir=-1;c.t=25+Math.random()*50;c.v=0}else if(c.s<=0&&c.dir<0)c.dead=vehDead=1;
   vehHead(c,dt);continue}
  const l=c.l,lo=vehSeg(c),hi=lo+1;let vt=c.v0;
  if(c.gap<60){c.gap-=(c.v-c.leadV)*dt;vt=Math.min(vt,Math.max(0,c.leadV+(c.gap-7)*.55))}
  const vtx=c.dir>0?hi:lo,dnv=Math.abs(l.cum[vtx]-c.s),ang=l.turn[vtx]||0;
  if(ang>.22&&dnv<70){const vcap=Math.max(3.2,c.v0*(1-.62*Math.min(1,ang/1.7)));vt=Math.min(vt,Math.sqrt(vcap*vcap+6*Math.max(0,dnv-5)))}
  if(l.cls==='deck'||l.cls==='curb'){
   if(c.stopAt!=null){const dist=(c.stopAt-c.s)*c.dir;vt=Math.min(vt,Math.sqrt(5*Math.max(0,dist)));
    if(dist<.4&&c.v<.25){c.stopAt=null;c.dwell=3+Math.random()*8;c.v=0}}
   else if(c.dwell>0){c.dwell-=dt;vt=0}
   else if(Math.random()<dt*.03&&c.v>2.5)c.stopAt=c.s+c.dir*(c.v*c.v/5+3)}
  if(c.ab){vt=0;if(c.ab===2&&c.v<.3&&!(c.turnT>0)){c.dir*=-1;c.turnT=clk-(c.abT??-99)<25?18+Math.random()*24:2.6;c.abT=clk;c.v=0;c.ab=0}} // a second turn soon after the first: stay put for a while instead
  if(c.turnT>0){c.turnT-=dt;vt=0}
  const dv=vt-c.v;c.v+=Math.max(-4.5*dt,Math.min((l.cls==='m'?1.5:2.1)*dt,dv));if(vt===0&&c.v<.06)c.v=0;
  c.s+=c.dir*c.v*dt;
  if(c.s>l.len||c.s<0){const end=c.s>l.len?1:0,i=end?l.P.length-2:0,ex=l.P[i],ey=l.P[i+1],ez=l.Z?l.Z[end?l.Z.length-1:0]:0;
   const grp=o=>o.cls==='s'?'s':(o.cls==='deck'||o.cls==='curb')?'d':'p',j=end?i-2:2,hx=ex-l.P[j],hy=ey-l.P[j+1],hl=Math.hypot(hx,hy)||1,opts=[];
   for(let gx=-1;gx<=1;gx++)for(let gy=-1;gy<=1;gy++)for(const [o,e] of VK.get((Math.round(ex/4)+gx)+','+(Math.round(ey/4)+gy))||[]){
    if(o===l||grp(o)!==grp(l))continue;const k=e?o.P.length-2:0,ox=o.P[k],oy=o.P[k+1];
    if(Math.hypot(ox-ex,oy-ey)>16)continue;
    const oz=o.Z?o.Z[e?o.Z.length-1:0]:0;if(Math.abs(oz-ez)>4)continue; // never climb from a ground road onto a deck, bridge or roof road
    const m=e?k-2:2,dx=o.P[m]-ox,dy=o.P[m+1]-oy,dl=Math.hypot(dx,dy)||1,straight=(hx*dx+hy*dy)/(hl*dl);
    if(straight>-.35)opts.push([straight,o,e])}
   let joined=false;
   if(opts.length){opts.sort((a,b)=>b[0]-a[0]);const pick=opts[Math.floor(Math.random()*Math.min(3,opts.length))],o=pick[1],nd=pick[2]===0?1:-1,ns=pick[2]===0?0:o.len;
    // wait for a gap rather than merging on top of another vehicle
    const blocked=VEH.some(q=>q!==c&&q.out==null&&q.q<=Q.veh&&q.l===o&&q.dir===nd&&Math.abs(q.s-ns)<16);
    if(!blocked){c.l=o;c.s=ns;c.dir=nd;c.gap=999;joined=true}}
   if(!joined){if(l.cls==='deck'||l.cls==='curb'){c.s=end?0:l.len} // terminal loop: carry on round
    else{c.s=end?l.len:0;if(c.turnT==null||c.turnT<=0){c.dir*=-1;c.turnT=2.6;c.v=0}}}} // dead end: turn round slowly
  vehHead(c,dt)}
 if(vehDead){VEH=VEH.filter(c=>!c.dead);vehDead=0}
 for(const P of PARK){P.t-=dt;if(P.t>0)continue;P.t=5+Math.random()*8;if(Math.random()>Q.veh)continue;
  if(VEH.filter(c=>c.out!=null&&c.lot===P.f).length>=2)continue;
  const cars=carsIn(P.f,0),st=P.f.stalls||[];if(!st.length)continue;
  // the buildings a car could cross between the road and this lot, listed once per lot
  const f=P.f,qx0=Math.min(f.x0,P.e[0]),qx1=Math.max(f.x1,P.e[0]),qy0=Math.min(f.y0,P.e[1]),qy1=Math.max(f.y1,P.e[1]),NB=P.nb||(P.nb=M.bld.filter(b=>b.p&&b.kind!=='p'&&b.h>3&&b.bx1>qx0&&b.bx0<qx1&&b.by1>qy0&&b.by0<qy1));
  // an empty bay, reached without crossing a building: road point, aisle in front of the bay, then in
  for(let tries=0;tries<8;tries++){const k=Math.floor(Math.random()*(st.length/4))*4,bx=st[k],by=st[k+1],nx=st[k+2],ny=st[k+3];
   if(cars.some(q=>Math.hypot(q[0]-bx,q[1]-by)<2.2))continue;
   const fx=bx+nx*6.2,fy=by+ny*6.2;if(!hitc.isPointInPath(P.f.p,fx,fy,'evenodd'))continue;
   let clear=true;const D=Math.hypot(fx-P.e[0],fy-P.e[1]);if(D>420)continue;
   for(let d=10;d<D&&clear;d+=9){const x=P.e[0]+(fx-P.e[0])*d/D,y=P.e[1]+(fy-P.e[1])*d/D;
    for(const b of NB)if(x>b.bx0&&x<b.bx1&&y>b.by0&&y<b.by1&&hitc.isPointInPath(b.p,x,y,'evenodd')){clear=false;break}}
   if(!clear)continue;
   const P2=new Float32Array([P.e[0],P.e[1],fx,fy,bx+nx*.3,by+ny*.3]),cum=[0,D];cum.push(D+5.9);
   VEH.push({out:1,lot:P.f,path:{P:P2,cum,len:cum[2],Z:null},l:{P:P2,cum,len:cum[2],Z:null,cls:'p',id:-1,turn:new Float32Array(3)},s:0,dir:1,v:0,v0:5,t:0,ty:'car',col:CARC[Math.floor(Math.random()*CARC.length)],ln:0,gap:999,leadV:0,hx:0,hy:0,loff:0,q:0,i:0});
   break}}}
// heading eases round bends and junctions instead of snapping to the next segment
function vehHead(c,dt){const l=c.l,lo=vehSeg(c),hi=lo+1,P=l.P;let dx=(P[hi*2]-P[lo*2]),dy=(P[hi*2+1]-P[lo*2+1]);const L=Math.hypot(dx,dy)||1,sg=c.out!=null&&c.dir<0?1:c.dir;dx=dx/L*sg;dy=dy/L*sg;
 if(!c.hx&&!c.hy){c.hx=dx;c.hy=dy;return}
 const cross=c.hx*dy-c.hy*dx,dot=c.hx*dx+c.hy*dy,ang=Math.atan2(cross,dot),max=(c.turnT>0?Math.PI/2.6:1.9)*dt,turn=Math.max(-max,Math.min(max,ang)),cs=Math.cos(turn),sn=Math.sin(turn),hx=c.hx*cs-c.hy*sn,hy=c.hx*sn+c.hy*cs;c.hx=hx;c.hy=hy}
function vpos(c){const l=c.l,cum=l.cum,lo=vehSeg(c),hi=lo+1,f=Math.max(0,Math.min(1,(c.s-cum[lo])/((cum[hi]-cum[lo])||1))),P=l.P,ax=P[lo*2],ay=P[lo*2+1],bx=P[hi*2],by=P[hi*2+1];
 let dx=c.hx,dy=c.hy;if(!dx&&!dy){dx=(bx-ax)*c.dir;dy=(by-ay)*c.dir;const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;c.hx=dx;c.hy=dy}
 const cl=l.cls,lane=c.out?0:cl==='m'?2.6:cl==='deck'||cl==='curb'?(c.ln%2?1.7:-1.7):cl==='s'?2.2:2.4;
 if(c.loff==null)c.loff=lane;c.loff+=(lane-c.loff)*.08;
 const x=ax+(bx-ax)*f-dy*c.loff,y=ay+(by-ay)*f+dx*c.loff,z=l.Z?l.Z[lo]+(l.Z[hi]-l.Z[lo])*f:(0);return[x,y,dx,dy,z]}
// a vehicle's picture is shared by all vehicles of that kind, colour, heading (5-degree steps) and scale (steps of a fifth)
const VSPR=new Map();let VSPX=0;
function putVeh(g,m,q,S){const c=q[5],hk=(Math.atan2(q[3],q[2])*11.46+36.5)|0,sb=Math.pow(2,Math.round(Math.log2(S)*4)/4),key=c.ty+c.col+'|'+hk+'|'+sb;let e=VSPR.get(key);
 if(e===undefined){if(VSPX>5e6){VSPR.clear();VSPX=0}const d=VT[c.ty]||VT.car,R=d[0]/2+d[2]+3,a=(hk-36)/11.46;e=mkStamp(sb,0,0,[-R,-R,R,R],(sg,m2,s)=>{setM(sg,m2);drawVeh(sg,[0,0,Math.cos(a),Math.sin(a),0,c],s)});VSPR.set(key,e);if(e)VSPX+=e.c.width*e.c.height}
 if(e)putStamp(g,m,e,q[0]+UP[0]*q[4],q[1]+UP[1]*q[4],S);else{setM(g,m);drawVeh(g,q,S)}}
// ground support equipment around a parked aircraft, in the aircraft's frame (nose toward -y, right wing +x)
function gseOf(p,md){if(p.gse)return p.gse;const h=Math.abs(Math.sin(p.x*.013+p.y*.007)*1e4)%1,F=md.F,L=md.L,out=[];const add=(x,y,ang,ty,col)=>out.push([x,y,ang,ty,col]);
 add(F/2+3.2,-L/2+L*.14,90,'cat','#e8edef');add(F/2+1.4,-L/2+L*.3,62,'belt','#e0b23a');for(let i=0;i<3;i++)add(F/2+6+i*3.4,-L/2+L*.3+3.5+i*.6,90,'cart','#7d8790');
 add(F/2+1.4,L*.22,118,'belt','#e0b23a');if(h<.6)add(F/2+(md.S/2-F/2)*.42,-L*.02,0,'fuel','#dcdcd2');if(h>.35)add(0,-L/2-(L>55?5.2:4.2),0,L>55?'tbl':'tug','#e3b62c');return p.gse=out}
// ---- pixel clouds: drawn at quarter resolution, snapped to a few tones, then scaled up without smoothing ----
let CP=[[255,255,255],[236,239,240],[211,218,223],[168,178,191]];
const CP_GREY=[[226,230,233],[205,211,216],[176,184,193],[138,148,162]]; // overcast: the whole deck sits greyer
const RC=document.createElement('canvas'),RX=RC.getContext('2d',{willReadFrequently:true}),WC=document.createElement('canvas'),WX=WC.getContext('2d',{willReadFrequently:true});
function quantize(ctx,w,h,shadow){const id=ctx.getImageData(0,0,w,h),d=id.data;
 for(let i=0;i<d.length;i+=4){const a=d[i+3];if(shadow){d[i+3]=a>70?255:0;continue}if(a<110){d[i+3]=0;continue}const L=d[i]*.3+d[i+1]*.59+d[i+2]*.11,c=L>246?CP[0]:L>229?CP[1]:L>200?CP[2]:CP[3];d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}
 if(!shadow){const R=w*4;for(let y=h-2;y>=1;y--)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(!d[i+3])continue;const c=!d[i+R+3]?CP[3]:!d[i-R+3]?CP[0]:null;if(c){d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2]}}}
 ctx.putImageData(id,0,0)}
function puff(c,X,Y,R,fl=.6){c.fillStyle='rgb(168,178,191)';c.beginPath();c.ellipse(X,Y+R*.14,R,R*fl,0,0,7);c.fill();c.fillStyle='rgb(222,228,232)';c.beginPath();c.ellipse(X,Y,R*.95,R*fl*.93,0,0,7);c.fill();c.fillStyle='rgb(252,252,252)';c.beginPath();c.ellipse(X-R*.16,Y-R*.14,R*.58,R*fl*.55,0,0,7);c.fill()}
function weatherClouds(g,m,n,dx,dy,lift,S,cover,nightF,zf){const P=4,w=Math.ceil(W/P),h=Math.ceil(H/P),wrap=v=>((v+20000)%40000+40000)%40000-20000;if(WC.width!==w||WC.height!==h){WC.width=w;WC.height=h}
 for(const pass of[0,1]){WX.setTransform(1,0,0,1,0,0);WX.clearRect(0,0,w,h);WX.setTransform(1/P,0,0,1/P,0,0);
  const vis=[];for(let i=0;i<n;i++){const cl=CLOUDS[i],x=wrap(cl.x+dx),y=wrap(cl.y+dy);if(Math.hypot(x,y)>R0)continue;const ps=[];for(const [ox,oy,r] of cl.ps){const c=pj(m,x+ox,-(y+oy)),R=r*S,X=c[0],Y=c[1]-(pass?lift:0);if(X+R<0||Y+R<0||X-R>W||Y-R>H)continue;ps.push([X,Y,R])}if(ps.length)vis.push([depth(x,-y),ps])}
  vis.sort((a,b)=>a[0]-b[0]);
  for(const [,ps] of vis){if(!pass){WX.fillStyle='#000';WX.beginPath();for(const [X,Y,R] of ps){WX.moveTo(X+R,Y);WX.ellipse(X,Y,R,R*.6,0,0,7)}WX.fill();continue}
   // one cloud at a time: dark underside, body, lit upper lumps, highlights, each drawn as a union so the shading reads as one mass
   const dk=cover>.7;for(const [col,oy,k,ox] of dk?[['rgb(138,148,162)',.2,1,0],['rgb(176,184,193)',0,.97,0],['rgb(205,211,216)',-.16,.78,-.1],['rgb(226,230,233)',-.3,.48,-.2]]:[['rgb(168,178,191)',.2,1,0],['rgb(214,221,226)',0,.97,0],['rgb(238,241,243)',-.16,.78,-.1],['rgb(252,252,252)',-.3,.48,-.2]]){WX.fillStyle=col;WX.beginPath();for(const [X,Y,R] of ps){const r=R*k,x=X+ox*R,y=Y+oy*R;WX.moveTo(x+r,y);WX.ellipse(x,y,r,r*.62,0,0,7)}WX.fill()}}
  CP=cover>.7?CP_GREY:[[255,255,255],[236,239,240],[211,218,223],[168,178,191]];quantize(WX,w,h,!pass);g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.globalAlpha=(pass?(.85+cover*.15)*(1-nightF*.45):(.16+cover*.16)*(1-nightF*.6))*zf;g.drawImage(WC,0,0,w*P*DPR,h*P*DPR);g.globalAlpha=1;g.imageSmoothingEnabled=true;g.setTransform(DPR,0,0,DPR,0,0)}}
// detailed vehicle models, drawn from stacked boxes when zoomed in: [centre along, length, centre across, width, z0, height, colour, top]
// colours: B body, G glass, K tyre, D dark trim, W white, S steel, A amber lamp, L light body; a part list is drawn far to near
const VC={G:'#28343c',K:'#1b1c1d',D:'#3a3e41',W:'#eeece6',S:'#9aa2a6',A:'#f2a72a',R:'#c8402f'};
const whl=(a,b,r=.32,w=.3,h=.62)=>[[a,r*2.1,b,w,0,h,'K'],[a,r*2.1,-b,w,0,h,'K']];
const VM={
 car:[...whl(1.35,.78),...whl(-1.35,.78),[0,4.4,0,1.78,.22,.62,'B'],[-.25,2.3,0,1.6,.84,.52,'G','B']],
 taxi:[...whl(1.4,.78),...whl(-1.4,.78),[0,4.6,0,1.78,.22,.64,'B'],[-.25,2.4,0,1.6,.86,.52,'G','B'],[-.25,.45,0,.5,1.38,.16,'W']],
 fol:[...whl(1.35,.8),...whl(-1.35,.8),[0,4.5,0,1.85,.22,.66,'B'],[-.2,2.3,0,1.66,.88,.5,'G','B'],[-.2,.55,0,1.5,1.38,.32,'D','#f4d21c'],[-.2,.5,.55,.35,1.7,.05,'A'],[-.2,.5,-.55,.35,1.7,.05,'R']],
 van:[...whl(1.7,.9),...whl(-1.6,.9),[0,5.2,0,2,.25,.9,'B'],[-.45,4.2,0,1.96,1.15,1,'B'],[2.05,1,0,1.9,1.15,.85,'G','B'],[-.2,3.4,0,1.96,1.6,.22,'G','B'],[.9,.35,0,1.5,2.15,.14,'A']],
 bus:[...whl(4.6,1.25,.45,.34,.9),...whl(-3.9,1.25,.45,.34,.9),[0,13.6,0,2.8,.3,.62,'B'],[0,13.5,0,2.76,.92,1.78,'G'],[-1.6,1.3,0,2.78,.92,1.78,'B'],[2.6,1.3,0,2.78,.92,1.78,'B'],[0,13.6,0,2.8,2.7,.32,'B','L'],[-3.4,2.6,0,1.7,3.02,.34,'S'],[3.3,2,0,1.5,3.02,.28,'S']],
 tug:[...whl(1.9,1.12,.52,.42,1.05),...whl(-1.9,1.12,.52,.42,1.05),[0,5.8,0,2.5,.35,.85,'B'],[2.95,.3,0,2.5,.3,.55,'D'],[-1.55,1.7,.15,1.9,1.2,1.15,'G','B'],[-1.55,1.8,.15,2,2.35,.12,'B'],[-.4,.3,.15,.3,2.35,.1,'A']],
 tbl:[...whl(2.6,1.45,.48,.4,.95),...whl(-2.6,1.45,.48,.4,.95),[0,8,0,3.4,.3,.75,'B'],[-.5,4.4,0,1.6,.4,.42,'D'],[2.9,1.8,1.05,1.2,1.05,.95,'G','B'],[2.9,1.9,1.05,1.3,2,.1,'B'],[2.9,.3,1.05,.3,2.1,.1,'A']],
 fuel:[...whl(3.6,1.15,.48,.38,.95),...whl(-2.4,1.15,.48,.38,.95),...whl(-3.6,1.15,.48,.38,.95),[3.85,2.3,0,2.5,.45,1.2,'W'],[3.95,2.1,0,2.4,1.65,.72,'G','W'],[3.85,2.3,0,2.5,2.37,.13,'W'],[-1.1,7.2,0,2.4,.7,.5,'D'],[-1.1,7,0,2.45,1.2,1.75,'B','L'],[-1.1,6.6,0,.5,2.95,.12,'S'],[-4.75,.5,0,2.2,.7,1.9,'S'],[2.25,.6,0,1.8,1.2,.6,'D']],
 cat:[...whl(3,1.1,.42,.36,.85),...whl(-2.4,1.1,.42,.36,.85),[2.95,2,0,2.4,.4,1.05,'W'],[3.05,1.8,0,2.3,1.45,.7,'G','W'],[-.9,6.2,0,2.3,.4,.55,'D'],[-.9,1.2,.9,.25,.95,1.6,'S'],[-.9,1.2,-.9,.25,.95,1.6,'S'],[-.9,6,0,2.5,2.4,2.3,'B','W'],[-.9,6,0,2.52,3.3,.3,'D'],[2.15,.8,0,2,3.2,.25,'S']],
 truck:[...whl(3.1,1.15,.48,.38,.95),...whl(-2.6,1.15,.48,.38,.95),[3.35,2.2,0,2.4,.4,1.25,'W'],[3.45,2,0,2.3,1.65,.75,'G','W'],[3.35,2.2,0,2.4,2.4,.14,'W'],[-1.1,6.4,0,2.5,.6,2.6,'B','L']],
 cart:[[1,.6,.62,.25,0,.42,'K'],[1,.6,-.62,.25,0,.42,'K'],[-1,.6,.62,.25,0,.42,'K'],[-1,.6,-.62,.25,0,.42,'K'],[0,3,0,1.55,.3,.18,'D'],[0,2.6,0,1.5,.48,1.15,'B','S'],[1.75,.6,0,.15,.32,.08,'D']],
 belt:[...whl(2.6,.85,.36,.3,.7),...whl(-2.6,.85,.36,.3,.7),[0,7.4,0,1.9,.3,.55,'B'],[-2.4,1.5,-.25,1.2,.85,.9,'G','B'],[-2.4,1.6,-.25,1.3,1.75,.1,'B'],[-.8,2.6,.25,.95,.95,.22,'D'],[1.2,2.6,.25,.95,1.75,.22,'D'],[3.2,2.6,.25,.95,2.55,.22,'D'],[3.3,2.5,.78,.1,2.75,.32,'B'],[1.2,2.6,.78,.1,1.95,.32,'B']]};
const VMO={},VTOP={};
function vModel(g,x,y,hx,hy,ty,col,z){const P=VM[ty];if(!P)return false;const nx=-hy,ny=hx,top=VTOP[col]||(VTOP[col]=shade(col,1.12)),hk=ty+((Math.atan2(hy,hx)*11.46+36.5)|0);
 // the far-to-near order of the parts only depends on the heading: worked out once per 5 degrees
 const L=VMO[hk]||(VMO[hk]=P.map(q=>[(hx*q[0]+nx*q[2])*CAM[0]+(hy*q[0]+ny*q[2])*CAM[1],q]).sort((a,b)=>a[0]-b[0]||a[1][4]-b[1][4]).map(e=>e[1]));
 for(const q of L){const cx=x+hx*q[0]+nx*q[2],cy=y+hy*q[0]+ny*q[2],c=q[6]==='B'?col:q[6]==='L'?top:VC[q[6]],t=q[7]==null?null:q[7]==='B'?col:q[7]==='L'?top:q[7][0]==='#'?q[7]:VC[q[7]];box3(g,cx,cy,hx,hy,q[1],q[3],z+q[4],q[5],c,t)}return true}
function drawVeh(g,q,S){const [x,y,dx,dy,z,c]=q,d=VT[c.ty]||VT.car,X=x+UP[0]*z,Y=y+UP[1]*z,px=d[0]*S;if(px<2.6){box3(g,x,y,dx,dy,d[0],d[1],z,d[2],c.col);return} // a couple of pixels long: one box
 if(S>.22){g.fillStyle='rgba(18,22,16,.22)';boxShadow(g,X,Y,dx,dy,d[0],d[1],d[2])}if(px>4.6&&S>.38&&vModel(g,x,y,dx,dy,c.ty,c.col,z))return;
 if(c.ty==='car'||c.ty==='taxi'||c.ty==='fol'){box3(g,x,y,dx,dy,d[0],d[1],z,d[2]*.46,c.col);box3(g,x-dx*d[0]*.06,y-dy*d[0]*.06,dx,dy,d[0]*.52,d[1]*.88,z+d[2]*.46,d[2]*.54,'#28343c',shade(c.col,1.1))}
 else if(c.ty==='bus'||c.ty==='van'){box3(g,x,y,dx,dy,d[0],d[1],z,d[2]*.34,c.col);box3(g,x,y,dx,dy,d[0]*.97,d[1]*.98,z+d[2]*.34,d[2]*.42,'#2c3a44');box3(g,x,y,dx,dy,d[0],d[1],z+d[2]*.76,d[2]*.24,c.col,shade(c.col,1.12))}
 else box3(g,x,y,dx,dy,d[0],d[1],z,d[2],c.col)}

// ---- floodlighting: where apron masts, car-park lighting and resort lighting reach the ground [x, y, radius m, strength] ----
const mkFlood=c=>tex(64,(g,n)=>{const gr=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);gr.addColorStop(0,`rgba(${c},1)`);gr.addColorStop(.42,`rgba(${c},.78)`);gr.addColorStop(.78,`rgba(${c},.26)`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(0,0,n,n)}),FLOODA=mkFlood('166,160,138'),FLOODW=mkFlood('178,148,102');
// airfield light sprites: a white-hot core in a small coloured halo
const LSPR={};for(const [k,c] of[['w','255,244,214'],['y','255,204,110'],['r','255,72,56'],['g','96,255,150'],['b','100,150,255']])LSPR[k]=tex(16,(g,n)=>{const gr=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.2,`rgba(${c},1)`);gr.addColorStop(.46,`rgba(${c},.4)`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(0,0,n,n)});
// ---- floodlighting: where apron masts, car-park lighting and resort lighting reach the ground [x, y, radius m, strength, 0 apron | 1 landside, car-park lamp] ----
let FLD=null;function floods(){if(FLD)return FLD;const out=[];for(const q of gates){const a=q.hdg*Math.PI/180;out.push(q.rem?[q.x,-q.y,104,.24,0]:[q.x-Math.sin(a)*10,-q.y+Math.cos(a)*10,124,.22,0])}
 for(const f of M.infra.pk||[]){const fx=(f.x0+f.x1)/2,fy=(f.y0+f.y1)/2;if(f.sz<50||(Math.hypot(fx-M.tc[0],fy-M.tc[1])>2600&&Math.hypot(fx-M.t2c[0],fy-M.t2c[1])>2600))continue;const d=f.pts[0],st=62;for(let x=f.x0+st*.35;x<f.x1;x+=st)for(let y=f.y0+st*.35;y<f.y1;y+=st)if(inPoly(d,x,y))out.push([x,y,46,.27,1,1])}
 for(const o of M.curb||[]){if(Math.hypot((o.x0+o.x1)/2-M.tc[0],(o.y0+o.y1)/2-M.tc[1])>1000&&Math.hypot((o.x0+o.x1)/2-M.t2c[0],(o.y0+o.y1)/2-M.t2c[1])>1000)continue;let acc=35;for(let i=2;i<o.P.length;i+=2){const ax=o.P[i-2],ay=o.P[i-1],L2=Math.hypot(o.P[i]-ax,o.P[i+1]-ay),z0=o.Z[i/2-1],z1=o.Z[i/2];while(acc<L2){const t=acc/L2,z=z0+(z1-z0)*t;out.push([ax+(o.P[i]-ax)*t+UP[0]*z,ay+(o.P[i+1]-ay)*t+UP[1]*z,38,.24,1]);acc+=70}acc-=L2}}
 for(const b of M.bld){if(b.z0)continue;if(b.kind==='p')out.push([b.cx+UP[0]*b.h,b.cy+UP[1]*b.h,Math.max(50,b.sz*.6),.3,1]);else if(HOTELK[b.kind]&&b.pts&&b.kind!=='dmt'){const d=b.pts[0];let ar=0;for(let i=0;i<d.length-2;i+=2)ar+=d[i]*d[i+3]-d[i+2]*d[i+1];const sg=ar>0?1:-1;let acc=12;
   // resort grounds lit from the facade outward: pools along the walls the camera sees (a pool behind a block would light its roof)
   for(let i=0;i<d.length-2;i+=2){const ax=d[i],ay=d[i+1],ex=d[i+2]-ax,ey=d[i+3]-ay,el=Math.hypot(ex,ey);if(el<1)continue;const nx=sg*ey/el,ny=-sg*ex/el;if(nx*CAM[0]+ny*CAM[1]<=.2){acc=12;continue}while(acc<el){out.push([ax+ex*acc/el+nx*11,ay+ey*acc/el+ny*11,30,.24,1]);acc+=44}acc-=el}}}
 return FLD=out}
const HOTELK={par:1,pal:1,pcv:1,ins:1,hp:1,hpg:1,arn:1,arc:1,dom:1,dmt:1,pgd:1,pgl:1,hyw:1,hye:1,hyp:1,nst:1};
// ---- static map render into a cached layer; redrawn sharper whenever the view settles ----
// A generator: it draws into the back canvases and pauses at every `yield`, so render() can give it a few milliseconds per
// frame and the map never freezes while a new base is made. `nt` is true when the night layers are needed (they are skipped by day).
function* renderBaseG(v,E,nt){const g=bx2,s=v.s,bw=bc2.width,bh=bc2.height,w=bw/DPR,h=bh/DPR,m=mat(v,w,h),T=()=>setM(g,m),px=n=>n/s;
 const cs=[unpj(m,0,0),unpj(m,w,0),unpj(m,0,h),unpj(m,w,h)],pad=200,X0=Math.min(...cs.map(c=>c[0]))-pad,X1=Math.max(...cs.map(c=>c[0]))+pad,Y0=Math.min(...cs.map(c=>c[1]))-pad,Y1=Math.max(...cs.map(c=>c[1]))+pad;
 const vis=f=>f.x1>=X0&&f.x0<=X1&&f.y1>=Y0&&f.y0<=Y1,fade=(a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a)));
 const fill=(fs,col,minPx=1.2)=>{g.fillStyle=col;for(const f of fs)if(f.sz*s>=minPx&&vis(f))g.fill(f.p,'evenodd')};
 const texFill=(fs,img,sc,alpha,minPx=6)=>{if(alpha<=0)return;const p=g.createPattern(img,'repeat');p.setTransform(new DOMMatrix([sc,0,0,sc,0,0]));g.fillStyle=p;g.globalAlpha=alpha;for(const f of fs)if(f.sz*s>=minPx&&vis(f))g.fill(f.p,'evenodd');g.globalAlpha=1};
 const stroke=(fs,col,wm,minPx=0,cap='round')=>{g.strokeStyle=col;g.lineWidth=Math.max(wm,px(minPx));g.lineCap=cap;g.lineJoin='round';for(const f of fs)if(vis(f)&&(minPx||f.sz*s>=2))g.stroke(f.p)};
 g.setTransform(1,0,0,1,0,0);g.fillStyle=K.sea;g.fillRect(0,0,bw,bh);T();
 if(s>.04){const p=g.createPattern(TX.wave,'repeat');p.setTransform(new DOMMatrix([1.6,0,0,1.6,0,0]));g.fillStyle=p;g.globalAlpha=.25+fade(.04,.12)*.75;g.fillRect(X0,Y0,X1-X0,Y1-Y0);g.globalAlpha=1}
 if(seaImg.complete&&seaImg.naturalWidth)g.drawImage(seaImg,-21500,-21500,43000,43000);
 // tidal flats: mud that shows at low water, outside the land outline
 if(M.cover.tf){g.globalAlpha=.5;fill(M.cover.tf,'#7f8270',2);g.globalAlpha=1;if(s>.05){g.globalAlpha=.35;texFill(M.cover.tf,TX.patch,6,.35,8);g.globalAlpha=1}}
 yield;
 // land and cover
 g.lineJoin='round';g.strokeStyle='rgba(215,232,224,.7)';g.lineWidth=Math.max(9,px(3));for(const f of M.land)if(vis(f))g.stroke(f.p);g.strokeStyle=K.shore;g.lineWidth=Math.max(5,px(1.8));for(const f of M.land)if(vis(f))g.stroke(f.p);
 fill(M.land,K.land,0);yield;
 for(const c of['lb','ls','lcr','lu','lw','re','in','co','fa','go','pa'])if(M.cover[c])fill(M.cover[c],K[c]);
 fill(M.area,K.airgrass,0);yield;
 for(const c of['gr','sc','we','sa','ro','pi','gg','bu','pe','sp'])if(M.cover[c])fill(M.cover[c],K[c]);
 yield;texFill(M.land,TX.grass,1/s,.85,0);texFill(M.area,TX.grass,1/s,.95,0);yield;
 if(s>.03&&RW[0]){const r=RW[0],ang=Math.atan2(-(r.b[1]-r.a[1]),r.b[0]-r.a[0]),p=g.createPattern(TX.mow,'repeat');p.setTransform(new DOMMatrix().translate(r.a[0],-r.a[1]).rotate(ang*180/Math.PI).scale(26/16));g.fillStyle=p;g.globalAlpha=fade(.03,.08);for(const f of M.area)if(vis(f))g.fill(f.p,'evenodd');g.globalAlpha=1}
 if(s>.012)texFill(M.area,TX.patch,6,.9*fade(.012,.03),0);
 yield;fill(M.cover.lf||[],K.lf);fill(M.cover.fo||[],K.fo);
 const treesOn=s>=Q.ts;if(!treesOn)texFill(M.forest,TX.canopy,s>.06?.12:.5,s>.03?.95:.6,3);else texFill(M.forest,TX.canopy,.12,.55,3);
 if(M.cover.fa&&s>.1){g.strokeStyle='rgba(60,60,35,.22)';g.lineWidth=px(1);for(const f of M.cover.fa)if(vis(f)&&f.sz*s>30)g.stroke(f.p)}
 yield;fill(M.water,K.water);for(const f of M.wline)if(vis(f)&&f.sz*s>3){g.strokeStyle=K.water;g.lineWidth=Math.max(f.w,px(.8));g.stroke(f.p)}
 if(hill.complete&&hill.naturalWidth)g.drawImage(hill,-21500,-21500,43000,43000);
 if(E.snow){g.fillStyle='rgba(238,241,243,.6)';for(const f of M.land)if(vis(f))g.fill(f.p,'evenodd')}
 yield;
 // roads that serve the airport, and rail
 if(M.infra.pk&&s>.06)fill(M.infra.pk,K.pk,2);
 if(M.infra.pk&&s>.3){g.strokeStyle='rgba(208,204,192,.62)';g.lineWidth=Math.max(1.1,px(1));g.lineJoin='round';for(const f of M.infra.pk)if(vis(f)&&f.sz>18)g.stroke(f.p);
  for(const f of M.infra.pk)if(vis(f)&&f.sz>18){const C=carsIn(f,0);if(s>.5)drawStalls(g,f,0,s);drawCars(g,C.filter(c=>c[0]>X0&&c[0]<X1&&c[1]>Y0&&c[1]<Y1),0,s);yield}
  if(s>.8){g.strokeStyle='rgba(66,70,74,.9)';g.lineWidth=px(1.1);g.lineCap='butt';g.beginPath();const L=[];for(const q of floods())if(q[5]&&q[0]>X0&&q[0]<X1&&q[1]>Y0&&q[1]<Y1){L.push(q);g.moveTo(q[0],q[1]);g.lineTo(q[0]+UP[0]*12,q[1]+UP[1]*12)}g.stroke();g.fillStyle='#dfe3e3';for(const q of L)for(const o of[-1.3,1.3])g.fillRect(q[0]+UP[0]*12+o-.7,q[1]+UP[1]*12-.35,1.4,.7)}}
 {const sm=s>.08,tm=s>.025;if(tm)fill(M.tpC,K.roadE,1);if(sm)stroke(M.rd.s,K.roadE,7,1.3);if(tm)stroke(M.rd.t,K.roadE,10,1.7);stroke(M.rd.p,K.roadE,15,2.6);if(sm)stroke(M.rd.s,K.road,5,.75);if(tm)stroke(M.rd.t,K.road,7.5,1);stroke(M.rd.p,K.road,12,1.7)}
 yield;if(s>.012)stroke(M.rd.l,K.roadE,11.5,2);
 stroke(M.rd.m,K.roadE,17.5,3.2);stroke(M.rd.m,K.road,14,2.3);
 if(s>.35){g.setLineDash([3,6]);stroke(M.rd.p,K.mark,.35);g.setLineDash([]);stroke(M.rd.m,K.yel,.5)}if(s>.012)stroke(M.rd.l,K.road,8.5,1.3);if(s>.025)fill(M.tpF,K.road,1);
  // near the airport the ground roads are one fused surface: kerb islands, a light kerb edge, then asphalt, then lane marks
  if(M.rsF.length&&s>.06){g.save();if(s>.12)fill(M.rsI,K.pe,0);fill(M.rsC,K.roadE,0);fill(M.rsF,K.road,0);
   if(s>.35){g.setLineDash([3,6]);stroke(M.rd.p,K.mark,.35);g.setLineDash([]);stroke(M.rd.m,K.yel,.5)}
   if(s>.8){g.globalAlpha=.55;g.setLineDash([2.5,5]);stroke(M.rd.t,K.mark,.22);stroke(M.rd.l,K.mark,.22);g.setLineDash([]);g.globalAlpha=1}g.restore()}
 if(s>.03)for(const [k,w] of[['um',14],['ul',8.5],['up',12],['ut',7.5],['us',5]]){const U=M.road[k]||[];if(!U.length||(k==='us'&&s<.12))continue;stroke(U,'rgba(28,28,26,.17)',w,1,'butt');
  if(s>.2&&k!=='us'){g.setLineDash([4,5]);stroke(U,'rgba(226,221,204,.3)',.5,0,'butt');g.setLineDash([])}
  if(s>.06&&k!=='us'){for(const f of U){if(!vis(f)||f.sz<25)continue;const P=f.pts[0];for(const [i,j] of[[0,2],[P.length-2,P.length-4]]){if(j<0||j>=P.length)continue;const x=P[i],y=P[i+1],dx=P[j]-x,dy=P[j+1]-y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,h=w/2+1.2;g.save();g.translate(x,y);g.transform(ux,uy,-uy,ux,0,0);g.fillStyle='#242422';g.fillRect(0,-h+1,3,h*2-2);g.fillStyle='#9a978b';g.fillRect(-1.4,-h,1.4,h*2);g.restore()}}}}
 if(M.infra.pr)fill(M.infra.pr,K.pr,2);if(M.infra.prl)stroke(M.infra.prl,K.pr,3,.6);if(M.infra.pl)fill(M.infra.pl,K.pe,2);
 yield;
 // elevated guideways (the airport maglev, the Wolmi monorail): shadow on the ground, piers, then the beam 9 m up
  if(M.road.rm&&M.road.rm.length&&s>.03){const z=9,ox=UP[0]*z,oy=UP[1]*z;stroke(M.road.rm,'rgba(16,20,14,.2)',3,1,'butt');
   if(s>.3){if(!M.rmP){M.rmP=[];for(const f of M.road.rm){const P=f.pts[0];let acc=0;for(let i=0;i+3<P.length;i+=2){const L=Math.hypot(P[i+2]-P[i],P[i+3]-P[i+1]);while(acc<L){M.rmP.push(P[i]+(P[i+2]-P[i])*acc/L,P[i+1]+(P[i+3]-P[i+1])*acc/L);acc+=32}acc-=L}}}
    g.beginPath();for(let i=0;i<M.rmP.length;i+=2){const x=M.rmP[i],y=M.rmP[i+1];if(x<X0||x>X1||y<Y0||y>Y1)continue;g.moveTo(x,y);g.lineTo(x+ox,y+oy)}g.strokeStyle='#8a877e';g.lineWidth=1.6;g.lineCap='butt';g.stroke()}
   g.save();g.translate(ox,oy);stroke(M.road.rm,'#7d7a72',3.4,1.4,'butt');stroke(M.road.rm,'#cfccc1',2.2,.8,'butt');g.restore()}
  stroke(M.road.r||[],'#6d6a62',4,1,'butt');stroke(M.road.r||[],K.rail,2.2,.6,'butt');if(s>.5){g.setLineDash([.5,1.4]);stroke(M.road.r||[],'#8b877c',3.2,0,'butt');g.setLineDash([])}
 {const rv=M.ramp.filter(b=>vis(b.f));for(const b of rv)drawRoadDeck(g,b,s,0,1);for(const b of rv)drawRoadDeck(g,b,s,0,2);
  for(const lv of[1,2,3]){const ov=M.over.filter(b=>b.lv===lv&&vis(b.f));for(const b of ov)drawRoadDeck(g,b,s,0,1);for(const b of ov)drawRoadDeck(g,b,s,0,2)}}
 yield;
 // airfield
 // paved shoulders first, then the aprons over them (an apron has no shoulders: taxilanes cross it flush), then the taxiway pavement
 const twy=M.taxi.filter(f=>f.tw);if(!M.twA){M.twA=twy.filter(f=>ASPH[f.ref]);M.twC=twy.filter(f=>!ASPH[f.ref])}const fine=M.tws.length&&s>.05;
 if(fine)fill(M.tws,K.shoulder,0);else if(s>.02)stroke(twy,K.shoulder,44,0);
 fill(M.apron,K.apron,0);fill(M.twp,K.apron,0);if(M.lead){g.strokeStyle=K.apron;g.lineWidth=44;g.lineCap='round';g.stroke(M.lead)}if(s>.32)texFill(M.apron,TX.slab,15/64,.62*fade(.32,1.15));
 yield;
 // taxiways are concrete except B, C, N and P (asphalt, per the AIP); concrete pads fill the gaps where taxiways bunch
 if(fine){fill(M.twpA,K.twy,0);fill(M.twpC,K.conc,0)}else{fill(M.conc,K.conc,0);stroke(M.twA,K.twy,30,.8);stroke(M.twC,K.conc,30,.8)}
 if(s>.32){g.globalAlpha=.55;texFill(M.twpC.length?M.twpC:M.conc,TX.slab,15/64,.62*fade(.32,1.15));g.globalAlpha=1}
 if(s>.06&&M.tsh.length)fill(M.tsh,'rgba(16,18,14,.38)',1);
 // taxiway bridges over roads: the deck edge with its side face, a light parapet and short wing walls, so the taxiway reads as flat and the road dips under it
 if(s>.08)for(const [x0,y0,ux,uy0,w] of M.brg){const x=x0,y=-y0,uy=-uy0,nx=-uy,ny=ux,h=w/2+2.2;if(x<X0-40||x>X1+40||y<Y0-40||y>Y1+40)continue;
  const q=(a,b)=>[x+ux*a+nx*b,y+uy*a+ny*b];g.beginPath();g.moveTo(...q(0,-h));g.lineTo(...q(0,h));g.lineTo(...q(2.6,h));g.lineTo(...q(2.6,-h));g.closePath();g.fillStyle='#77756d';g.fill();
  g.lineCap='butt';g.strokeStyle='#5f5d57';g.lineWidth=Math.max(.9,px(.7));g.beginPath();for(const sg of[-1,1]){g.moveTo(...q(.3,sg*(w/2+1)));g.lineTo(...q(14,sg*(w/2+1)))}g.stroke();
  g.strokeStyle='#e2dfd3';g.lineWidth=Math.max(.7,px(.6));g.beginPath();g.moveTo(...q(-.4,-h-1));g.lineTo(...q(-.4,h+1));g.stroke()}
 yield;
 // runways: asphalt with concrete end sections, paved shoulders and a 120 m stopway with yellow chevrons beyond each end
 for(const r of RW){const ax=r.a[0],ay=-r.a[1],bx=r.b[0],by=-r.b[1],ux=(bx-ax)/r.L,uy=(by-ay)/r.L,seg=(x0,y0,x1,y1)=>{g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()};g.lineCap='butt';
  g.strokeStyle=K.rwyS;g.lineWidth=Math.max(r.w+15,px(2.4));seg(ax-ux*120,ay-uy*120,bx+ux*120,by+uy*120);
  g.strokeStyle='#4b4c4e';g.lineWidth=Math.max(r.w,px(1.8));seg(ax-ux*120,ay-uy*120,bx+ux*120,by+uy*120);
  g.strokeStyle=K.rwy;g.stroke(r.p);g.strokeStyle=K.rwyC;seg(ax,ay,ax+ux*r.ce,ay+uy*r.ce);seg(bx,by,bx-ux*r.ce,by-uy*r.ce);
  if(s>.16){g.strokeStyle=K.yel;g.lineWidth=2.2;g.lineJoin='miter';for(const [x0,y0,sg] of[[ax,ay,-1],[bx,by,1]])for(let d=18;d<115;d+=30){g.beginPath();g.moveTo(x0+ux*sg*(d+24)-uy*27,y0+uy*sg*(d+24)+ux*27);g.lineTo(x0+ux*sg*d,y0+uy*sg*d);g.lineTo(x0+ux*sg*(d+24)+uy*27,y0+uy*sg*(d+24)-ux*27);g.stroke()}g.lineJoin='round'}}
 fill(M.heli,K.twy,2);
 if(s>.07){g.lineCap='butt';for(const r of RW){g.save();const dx=(r.b[0]-r.a[0])/r.L,dy=-(r.b[1]-r.a[1])/r.L;g.transform(dx,dy,-dy,dx,r.a[0],-r.a[1]);const w2=r.w,L=r.L;g.fillStyle=K.mark;g.strokeStyle=K.mark;
   if(s>.3){g.save();g.beginPath();g.rect(r.ce,-w2/2,L-2*r.ce,w2);g.clip();const pp=g.createPattern(TX.slab,'repeat');pp.setTransform(new DOMMatrix().scale(9/64));g.fillStyle=pp;g.globalAlpha=.5;g.fillRect(r.ce,-w2/2,L-2*r.ce,w2);g.globalAlpha=1;g.restore()}
   g.lineWidth=Math.max(.9,px(.6));g.setLineDash([30,20]);g.beginPath();g.moveTo(150,0);g.lineTo(L-150,0);g.stroke();g.setLineDash([]);
   if(s>.18){g.lineWidth=.9;g.beginPath();g.moveTo(0,-w2/2+1.5);g.lineTo(L,-w2/2+1.5);g.moveTo(0,w2/2-1.5);g.lineTo(L,w2/2-1.5);g.stroke();
    for(const e of[0,1]){g.save();if(e){g.translate(L,0);g.rotate(Math.PI)}
     for(let i=0;i<12;i++){if(i===5||i===6)continue;g.fillRect(6,-w2/2+3.5+i*(w2-8.8)/11,30,1.8)}
     for(const d of[150,300,600,750,900])for(const sg of[-1,1])for(let j=0;j<(d<400?3:d<700?2:1);j++)g.fillRect(d,sg*(9+j*3)-.9,22.5,1.8);
     for(const sg of[-1,1])g.fillRect(400,sg*14-4.5,50,9);
     if(s>.16){for(const [a2,wd,ln] of[[.16,13,620],[.22,9,520],[.3,5.5,420]]){g.fillStyle=`rgba(18,18,20,${a2})`;for(let i=0;i<46;i++){const y0=-wd/2+((i*37)%100)/100*wd;g.fillRect(170+((i*61)%140),y0,ln-((i*43)%180),1.1+((i*29)%10)/6)}}g.fillStyle=K.mark} // rubber laid down in the touchdown zone
     if(s>.35){g.strokeStyle='rgba(40,40,38,.4)';g.lineWidth=.5;g.beginPath();for(let d=15;d<r.ce;d+=15){g.moveTo(d,-w2/2);g.lineTo(d,w2/2)}for(const ly of[-w2/4,0,w2/4]){g.moveTo(0,ly);g.lineTo(r.ce,ly)}g.stroke()} // concrete slab joints at the ends
     g.save();g.translate(64,0);g.rotate(Math.PI/2);g.font='700 17px Galmuri14,sans-serif';g.textAlign='center';g.fillText(r.names[e],0,6);g.restore();g.restore()}}
   g.restore()}}
 if(s>.05)for(const r of RW){const ax=r.a[0],ay=-r.a[1],bx=r.b[0],by=-r.b[1],L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L;
  for(const [x0,y0,sx] of[[ax,ay,-1],[bx,by,1]]){const dx=ux*sx,dy=uy*sx,nx=-dy,ny=dx;g.fillStyle='rgba(235,232,220,.9)';
   for(let d=150;d<=900;d+=30){const cx=x0+dx*d,cy=y0+dy*d,hw=d===300?15:d===150||d===450||d===600||d===750?4.5:2.2;g.fillRect(cx-nx*hw-1,cy-ny*hw-1,2,2);g.beginPath();g.moveTo(cx-nx*hw,cy-ny*hw);g.lineTo(cx+nx*hw,cy+ny*hw);g.lineWidth=Math.max(1,px(.8));g.strokeStyle='rgba(235,232,220,.9)';g.stroke()}
   if(s>.12){g.fillStyle='rgba(70,72,70,.9)';const ex=x0-dx*(L+300),ey=y0-dy*(L+300);for(let t=-20;t<=20;t+=2.5)g.fillRect(ex+nx*t-.6,ey+ny*t-.6,1.2,1.2);g.fillStyle='rgba(200,60,50,.85)';g.fillRect(x0+dx*30+nx*(r.w/2+12)-2,y0+dy*30+ny*(r.w/2+12)-2,4,4)}}}
 // the airport name in capitals on the ground beyond both ends of each runway pair, read from the runway side: upright with north up at the south ends, turned round at the north ends
 if(s>.035){g.fillStyle='rgba(242,238,224,.93)';g.font='700 62px Galmuri14,sans-serif';g.textAlign='center';g.textBaseline='middle';
  // one name per pair of parallel runways, centred between them
  const PR=new Map();for(const r of RW){const k=r.ref.slice(0,2);if(!PR.has(k))PR.set(k,[]);PR.get(k).push(r)}
  for(const rs of PR.values()){const r0=rs[0],d0=[r0.b[0]-r0.a[0],r0.b[1]-r0.a[1]],E=rs.map(r=>(r.b[0]-r.a[0])*d0[0]+(r.b[1]-r.a[1])*d0[1]>0?[r.a,r.b]:[r.b,r.a]),av=i=>[E.reduce((t,e)=>t+e[i][0],0)/E.length,E.reduce((t,e)=>t+e[i][1],0)/E.length],A=av(0),Bq=av(1),rL=Math.hypot(Bq[0]-A[0],Bq[1]-A[1]);
   const ax=A[0],ay=-A[1],bx=Bq[0],by=-Bq[1],ux=(bx-ax)/rL,uy=(by-ay)/rL,n=uy<0?1:-1,Ux=ux*n,Uy=uy*n;
   for(const [x0,y0,sg] of[[ax,ay,-1],[bx,by,1]]){const f=y0<(ay+by)/2?-1:1;g.save();g.transform(-Uy*f,Ux*f,-Ux*f,-Uy*f,x0+ux*sg*NAMED,y0+uy*sg*NAMED);g.fillText('INCHEON',0,0);g.restore()}}g.textBaseline='alphabetic'}
 yield;
 // apron service lanes: painted white edge lines on the concrete
 if(s>.12&&M.saE.length){g.globalAlpha=Math.min(.75,fade(.12,.3)*.75);stroke(M.saE,'#f3f1e8',.32,.6,'butt');g.globalAlpha=1}
 yield;
 // taxiway markings: double yellow edge lines, centre lines with a dark outline on concrete, runway-holding positions and location labels
 if(s>.35){g.globalAlpha=.45;stroke(M.tedge,K.yel,.3,.4,'butt');g.globalAlpha=1}
 if(s>.22){g.lineCap='round';g.lineJoin='round';g.globalAlpha=.38;g.strokeStyle='#2c2c28';g.lineWidth=Math.max(.95,px(1.25));for(const f of M.taxi)if(vis(f))g.stroke(f.pd||f.p);g.globalAlpha=.92;g.strokeStyle=K.yel;g.lineWidth=Math.max(.55,px(.8));for(const f of M.taxi)if(vis(f))g.stroke(f.pd||f.p);g.globalAlpha=1}
 if(s>.28)for(const h of M.hold){const x=h[0],y=-h[1];if(x<X0||x>X1||y<Y0||y>Y1)continue;g.save();g.transform(h[2],-h[3],h[3],h[2],x,y);
  g.fillStyle='rgba(24,24,20,.5)';g.fillRect(-4.2,-17,4.8,34);g.fillStyle=K.yel;g.fillRect(-3.8,-16.5,.7,33);g.fillRect(-2.6,-16.5,.7,33);for(let t=-16.5;t<16;t+=3.2){g.fillRect(-1.4,t,.7,2);g.fillRect(-.2,t,.7,2)}
  if(s>.6&&TXT.twy){g.fillStyle='#c41f26';g.fillRect(-21,-8.5,7,17);g.save();g.translate(-17.5,0);g.rotate(Math.PI/2);g.fillStyle='#fff';g.font='700 4.2px Arial,Helvetica,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(h[4],0,.2);g.restore()}
  g.restore()}
 if(s>.5&&TXT.twy){g.font='700 6px Arial,Helvetica,sans-serif';g.textAlign='center';g.textBaseline='middle';for(const [x0,y0,an,ref] of M.tlab){const x=x0,y=-y0;if(x<X0||x>X1||y<Y0||y>Y1)continue;g.save();g.translate(x,y);let a=-an;const T0=g.getTransform(),sx=T0.a*Math.cos(a)+T0.c*Math.sin(a);if(sx<0)a+=Math.PI;g.rotate(a);const w=g.measureText(ref).width+3;g.fillStyle='#141412';g.fillRect(-w/2,-4,w,8);g.strokeStyle=K.yel;g.lineWidth=.4;g.strokeRect(-w/2+.6,-3.4,w-1.2,6.8);g.fillStyle=K.yel;g.fillText(ref,0,.3);g.restore()}}
 if(s>.3)for(const q of gates){if(q.x<X0-80||q.x>X1+80||-q.y<Y0-80||-q.y>Y1+80)continue;const a=q.hdg*Math.PI/180,ux=Math.sin(a),uy=-Math.cos(a);g.strokeStyle=K.yel;g.lineWidth=Math.max(.5,px(.9));g.lineCap='butt';g.beginPath();g.moveTo(q.x-ux*46,-q.y-uy*46);g.lineTo(q.x+ux*30,-q.y+uy*30);g.moveTo(q.x+ux*30+uy*5,-q.y+uy*30-ux*5);g.lineTo(q.x+ux*30-uy*5,-q.y+uy*30+ux*5);g.stroke()}
 yield;
 // jet bridges
 drawStands(g,s,X0,X1,Y0,Y1);
 yield;
 // individual trees when close enough
 if(treesOn){const list=[];for(const f of M.forest)if(vis(f))for(const t of treesOf(f))if(t[0]>X0&&t[0]<X1&&t[1]>Y0&&t[1]<Y1)list.push(t);if(list.length>Q.tree){const st=Math.ceil(list.length/Q.tree);let i=0;const l2=list.filter(()=>i++%st===0);list.length=0;list.push(...l2)}list.sort((a,b)=>a[4]-b[4]);
  g.setTransform(DPR,0,0,DPR,0,0);for(const t of list){const [X,Y]=pj(m,t[0],t[1]),d=t[2]*s*1.6;g.drawImage(TREES[t[3]],X-d*.5,Y-d*.83,d,d)}T()}
 yield;
 // the two sea bridges: shadow, piers, girders and deck (pylons, towers and cables come with the buildings)
 for(const b of M.bridges)if(b.x1>=X0&&b.x0<=X1&&b.y1>=Y0&&b.y0<=Y1){drawBrDeck(g,b,s,X0,X1,Y0,Y1);yield}
 // street light poles when close: a slim mast with an arm reaching over the kerb
 if(s>.6){g.strokeStyle='rgba(70,74,78,.85)';g.lineWidth=px(1);g.lineCap='butt';g.beginPath();for(const q of lamps()){const [x,y,nx,ny]=q;if(x<X0||x>X1||y<Y0||y>Y1)continue;const tx=x+UP[0]*10,ty=y+UP[1]*10;g.moveTo(x,y);g.lineTo(tx,ty);g.lineTo(tx-nx*2.2,ty-ny*2.2)}g.stroke();g.fillStyle='#d8dcdc';for(const q of lamps()){const [x,y,nx,ny]=q;if(x<X0||x>X1||y<Y0||y>Y1)continue;g.fillRect(x+UP[0]*10-nx*2.2-.6,y+UP[1]*10-ny*2.2-.4,1.2,.8)}}
 yield;
 // buildings: shadows, then each one from back to front
 const B=[];for(const b of M.bld)if(b.sz*s>=1.2&&b.bx1>=X0&&b.bx0<=X1&&b.by1>=Y0&&b.by0<=Y1&&!FARLOW(b,s))B.push(b);
 if(s>.03){const sp=new Path2D();for(const b of B)if(b.h*s>1.2&&b.sh)sp.addPath(b.sh);g.fillStyle='rgba(16,20,14,.34)';g.fill(sp,'nonzero')}yield;
 if(s<.5){let n=0;for(const c of farChunks()){if(c.x1<X0||c.x0>X1||c.y1<Y0||c.y0>Y1)continue;if(s>.08)for(let i=0;i<3;i++){g.fillStyle=FARW[i];g.fill(c.W[i])}for(const [col,p] of c.cols){g.fillStyle=E.snow?'#e9ecec':col;g.fill(p)}
   if(s>.2){g.strokeStyle='rgba(28,30,26,.5)';g.lineWidth=px(.9);g.lineJoin='round';g.stroke(c.all)}if(++n%4===0)yield}yield}
 g.lineJoin='round';const lw=px(.9);{let n=0;for(const b of B){drawB(g,b,E,s,lw);if(++n%48===0)yield}}
 yield;
 // cloud bank beyond 20 km, as pixel clouds
 {const P=4*DPR,cw=Math.ceil(bw/P),ch=Math.ceil(bh/P);if(RC.width!==cw||RC.height!==ch){RC.width=cw;RC.height=ch}const r=RX;r.setTransform(1,0,0,1,0,0);r.clearRect(0,0,cw,ch);setM(r,m,DPR/P);
  const p=new Path2D();p.rect(-80000,-80000,160000,160000);p.arc(0,0,R0+1000,0,Math.PI*2);r.fillStyle='rgb(222,228,232)';r.fill(p,'evenodd');
  for(const [x,y,rad] of RING){r.save();r.translate(x,y);r.scale(1,1);puff(r,0,0,rad,1);r.restore()}
  CP=[[255,255,255],[236,239,240],[211,218,223],[168,178,191]];quantize(r,cw,ch,false);g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.drawImage(RC,0,0,cw*P,ch*P);g.imageSmoothingEnabled=true;T()}
 yield;
 // labels
 // labels are collected here in world space and drawn every frame after buildings, vehicles and aircraft, so nothing redrawn on top can hide them
 g.setTransform(DPR,0,0,DPR,0,0);BLAB=[];let LC='bld';const lab=(x,y,t,col,al='center',font,dy=0)=>BLAB.push([x,y,t,col,al,font,dy,LC]);
 if(s>.04&&s<1.6)for(const b of B)if(b.name&&b.sz*s>70)lab(b.cx+UP[0]*b.h,b.cy+UP[1]*b.h,b.name,K.text);
 if(TOWER&&s>.06)lab(TOWER.px+UP[0]*126,TOWER.py+UP[1]*126,'관제탑',K.text);
 LC='gate';if(s>.55)for(const q of gates){if(q.rem||q.x<X0||q.x>X1||-q.y<Y0||-q.y>Y1)continue;const a=q.hdg*Math.PI/180;lab(q.x-Math.sin(a)*48,-q.y+Math.cos(a)*48,q.id,'#ffe28a','center','11px GalmuriMono11,monospace',4)}
 LC='rwy';if(s>.025&&s<.2)for(const r of RW){lab(r.a[0],-r.a[1],r.names[0],K.mark,'center',undefined,14);lab(r.b[0],-r.b[1],r.names[1],K.mark,'center',undefined,-6)}
 LC='bld';if(s<.09&&s>.008)for(const b of M.bridges)lab(b.c[0]+UP[0]*250,b.c[1]+UP[1]*250,b.kind==='ib'?'인천대교':'영종대교',K.text,'center',undefined,-6);
 if(s<.06)for(const [n,la,lo] of PLACES){const [x,y]=ll2xy(la,lo);if(Math.hypot(x,y)>R0-1800)continue;lab(x,-y,n,K.text)}
 yield;
 // night lights layer (screen space)
 const fin=()=>{[bc,bc2]=[bc2,bc];[bx,bx2]=[bx2,bx];[lc,lc2]=[lc2,lc];[lx,lx2]=[lx2,lx];[mc,mc2]=[mc2,mc];[mx,mx2]=[mx2,mx];bv={x:v.x,y:v.y,s:v.s,snow:!!E.snow,nt:!!nt};lastBase=performance.now()};
 const l=lx2;l.setTransform(1,0,0,1,0,0);l.clearRect(0,0,bw,bh);l.setTransform(DPR,0,0,DPR,0,0);
 if(!nt){mx2.setTransform(1,0,0,1,0,0);mx2.clearRect(0,0,mc2.width,mc2.height);fin();return}
 // building lights first, back to front: each building first wipes out the lights of those it hides (lamps and airfield lights come after, on top)
 setM(l,m);{const HOTEL=HOTELK,lit=b=>{if(b.layer){const k=b.kind;if(s>.06&&b.walls&&(k==='tcd'||k==='tcg'||k==='tcp'||k==='tck'||(k==='tcc'&&b.h>12))){l.fillStyle=k==='tcd'?'rgba(255,226,180,.1)':k==='tcp'?'rgba(255,230,190,.08)':k==='tck'||k==='tcc'?'rgba(255,222,176,.26)':'rgba(255,216,166,.15)';for(let i=0;i<3;i++)l.fill(b.walls[i]);l.fill(b.roof,'evenodd')}
   else if(s>.06&&(k==='t2g'||k==='t2w')){l.fillStyle=k==='t2w'?'rgba(255,226,184,.14)':'rgba(255,220,170,.27)';for(let i=0;i<3;i++)l.fill(b.walls[i])} // the lit hall behind the glass walls, and the skylight glowing on the crown
   else if(s>.06&&k==='t2s'&&M.t2f){l.fillStyle='rgba(150,240,220,.3)';l.fill(M.t2f.G)}return}const hotel=HOTEL[b.kind]||/호텔|하얏트|파라다이스|인스파이어|리조트/.test(b.name||'');
  if(TERM[b.kind]){if(s>.06){l.fillStyle='rgba(255,216,166,.15)';for(let i=0;i<3;i++)l.fill(b.walls[i])}
   if(b.kind==='tc'&&M.tcf&&s>.06){const f=M.tcf;l.save();l.translate(UP[0]*17,UP[1]*17);l.fillStyle='rgba(255,216,166,.16)';l.fill(f.G);l.translate(-UP[0]*7,-UP[1]*7);l.fill(f.W);l.restore();l.fillStyle='rgba(255,214,160,.32)';for(const w of f.win)l.fill(tcEye(w))}l.strokeStyle='rgba(255,228,186,.14)';l.lineWidth=Math.max(.6,px(.7));l.stroke(b.roof);l.fillStyle='rgba(255,200,130,.025)';l.fill(b.roof,'evenodd');if(s>.25){l.strokeStyle='rgba(255,222,172,.3)';l.lineWidth=px(1.1);l.stroke(b.fl)}}
  else if(b.kind==='dmt'){if(s>.04){const d=domeOf(b);l.fillStyle='rgba(110,165,255,.18)';l.fill(d.S);if(s>.2){l.strokeStyle='rgba(170,205,255,.32)';l.lineWidth=px(.8);l.stroke(d.G)}}}
  else if(hotel){const pool=b.kind==='pal'||b.kind==='pcv',arena=b.kind==='arc'||b.kind==='arn';
   l.strokeStyle=arena?'rgba(150,200,255,.42)':pool?'rgba(120,230,225,.28)':'rgba(255,214,160,.22)';l.lineWidth=Math.max(.7,px(.8));l.stroke(b.roof);if(s>.2&&FAC[b.kind]){const f=facOf(b);if(f){l.strokeStyle='rgba(255,220,170,.5)';l.lineWidth=Math.max(px(1),1);l.stroke(f.C)}}
   l.fillStyle=pool?'rgba(90,210,215,.07)':arena?'rgba(110,160,255,.06)':'rgba(255,190,110,.05)';l.fill(b.roof,'evenodd');
   if(s>.12){l.strokeStyle='rgba(255,214,150,.75)';l.lineWidth=px(1);l.setLineDash([px(1.6),px(2.2)]);l.stroke(b.fl);l.setLineDash([])}
   if(b.h>=14&&s>.06){const [X,Y]=pj(m,b.cx+UP[0]*b.h,b.cy+UP[1]*b.h),R=Math.max(6,26*s),gr=l.createRadialGradient(X,Y,0,X,Y,R);gr.addColorStop(0,arena?'rgba(150,200,255,.4)':'rgba(255,205,140,.42)');gr.addColorStop(1,'rgba(255,205,140,0)');l.setTransform(DPR,0,0,DPR,0,0);l.fillStyle=gr;l.fillRect(X-R,Y-R,R*2,R*2);setM(l,m)}}
  else if(b.dk&&s>.2){l.fillStyle=b.kind==='h'?'rgba(255,226,170,.3)':'rgba(255,220,160,.55)';l.fill(b.dk)}
  else if(s>.62&&winOf(b)){l.strokeStyle=b.hash<.15?'rgba(214,230,255,.8)':'rgba(255,214,146,.82)';l.lineWidth=1.3;l.lineCap='butt';l.stroke(b.winN)}
  else if(b.hash<.65&&b.h*HB*s>2&&s>.08){l.strokeStyle=b.hash<.15?'rgba(200,225,255,.5)':'rgba(255,207,133,.5)';l.lineWidth=px(.9);l.setLineDash([px(1.5),px(2.5)]);l.stroke(b.fl);l.setLineDash([])}},
  punch=b=>{const t2=b.kind==='t2s'&&M.t2f;if(s<=.1||(b.layer&&!t2)||!b.walls||b.kind==='ship'||b.kind==='deck'||(b.h-(b.z0||0))*HB*s<=2)return;l.globalCompositeOperation='destination-out';l.fillStyle='#000';if(b.kind==='dmt')l.fill(domeOf(b).S);else if(t2){l.fill(t2.E);for(let i=0;i<3;i++)l.fill(t2.fas[i])}else{for(let i=0;i<3;i++)l.fill(b.walls[i]);l.fill(b.roof,'evenodd')}l.globalCompositeOperation='source-over'};
  // far from the airport the floor lights of all buildings go into two shared paths (warm and cool) and nothing is wiped
  const FL=s<.62?[new Path2D(),new Path2D()]:null;
  for(const b of B){if(b.kind==='tower'||b.kind==='bt'||b.sz*s<2)continue;if(b.kind==='clip'){if(s>.1&&!(FL&&b.of.far)){l.save();l.clip(clipPath(b,s));for(const x of b.stk){punch(x);lit(x)}l.restore()}continue}
   if(FL&&b.far){if(b.hash<.65&&b.h*HB*s>2&&s>.08)FL[b.hash<.15?0:1].addPath(b.fl);continue}punch(b);lit(b)}
  if(FL&&s>.08){l.lineWidth=px(.9);l.setLineDash([px(1.5),px(2.5)]);l.strokeStyle='rgba(200,225,255,.5)';l.stroke(FL[0]);l.strokeStyle='rgba(255,207,133,.5)';l.stroke(FL[1]);l.setLineDash([])}}
 l.setTransform(DPR,0,0,DPR,0,0);
 const dot=(x,y,col,sz=1.6)=>{if(x<X0||x>X1||y<Y0||y>Y1)return;const [X,Y]=pj(m,x,y);l.fillStyle=col;l.fillRect(X-sz/2,Y-sz/2,sz,sz)};
 const LS=s>.2?Math.min(9,2.6+s*3.2):0,lamp=(x,y,k,f=1)=>{if(x<X0||x>X1||y<Y0||y>Y1)return;const [X,Y]=pj(m,x,y),z=Math.max(2.4,(LS||3)*f);l.drawImage(LSPR[k],X-z/2,Y-z/2,z,z)};
 const along=(d,step,fn)=>{let acc=0;for(let i=2;i<d.length;i+=2){const ax=d[i-2],ay=d[i-1],L2=Math.hypot(d[i]-ax,d[i+1]-ay);while(acc<L2){fn(ax+(d[i]-ax)*acc/L2,ay+(d[i+1]-ay)*acc/L2);acc+=step}acc-=L2}};
 for(const r of RW){const dx=(r.b[0]-r.a[0])/r.L,dy=-(r.b[1]-r.a[1])/r.L,nx=-dy,ny=dx,st=s>.25?60:s>.06?120:300;
  for(let d=0;d<=r.L;d+=st)for(const sg of[-1,1]){const x=r.a[0]+dx*d+nx*sg*(r.w/2+2),y=-r.a[1]+dy*d+ny*sg*(r.w/2+2),yl=d<600||d>r.L-600;if(LS)lamp(x,y,yl?'y':'w',1.1);else dot(x,y,yl?'rgba(255,217,138,.75)':'rgba(255,244,214,.7)',1.3)}
  if(s>.3)for(let d=30;d<r.L;d+=30){const e2=Math.min(d,r.L-d);lamp(r.a[0]+dx*d,-r.a[1]+dy*d,e2<300||(e2<900&&(d/30)%2)?'r':'w',.82)} // centreline: white, red/white, then red
  if(s>.05)for(const [ox,oy,sg] of[[r.a[0],-r.a[1],-1],[r.b[0],-r.b[1],1]]){for(let j=-5;j<=5;j++){if(LS){lamp(ox+nx*j*5.5,oy+ny*j*5.5,'g',.8);lamp(ox+dx*sg*7+nx*j*5.5,oy+dy*sg*7+ny*j*5.5,'r',.7)}else{dot(ox+nx*j*5.5,oy+ny*j*5.5,'rgba(76,255,122,.75)',1.35);dot(ox+dx*sg*7+nx*j*5.5,oy+dy*sg*7+ny*j*5.5,'rgba(255,60,45,.7)',1.2)}} // green threshold bar, red end bar behind it
   if(s>.3){for(let j=0;j<4;j++)lamp(ox-dx*sg*300-nx*sg*(r.w/2+14+j*4.5),oy-dy*sg*300-ny*sg*(r.w/2+14+j*4.5),j<2?'w':'r',.95); // PAPI beside the touchdown point
    for(let d=60;d<=900;d+=60)for(const sd of[-1,1])for(let j=0;j<3;j++){const o=sd*(9+j*1.6);lamp(ox-dx*sg*d+nx*o,oy-dy*sg*d+ny*o,'w',.5)}} // touchdown-zone barrettes
   for(let d=60;d<=900;d+=s>.2?30:90){if(LS)lamp(ox+dx*sg*d,oy+dy*sg*d,'w',.9);else dot(ox+dx*sg*d,oy+dy*sg*d,'#ffffff',1.8);if(d%300===0&&s>.2)for(let j=-3;j<=3;j++)lamp(ox+dx*sg*d+nx*j*4,oy+dy*sg*d+ny*j*4,'w',.7)}}}
 yield;
 // taxiway centre lines green, alternating green and yellow where they lead on or off a runway; blue edge lights when close
 if(s>.12){const nearR=(x,y)=>{for(const r of RW){const ux=(r.b[0]-r.a[0])/r.L,uy=-(r.b[1]-r.a[1])/r.L,px2=x-r.a[0],py2=y+r.a[1],t=px2*ux+py2*uy;if(t>-120&&t<r.L+120&&Math.abs(px2*uy-py2*ux)<95)return true}return false};let n=0;
  for(const f of M.taxi)if(vis(f))along(f.pts[0],s>.5?22:60,(x,y)=>{if(!onPave(x,-y))return;n++;if(LS)lamp(x,y,(n&1)&&nearR(x,y)?'y':'g',.7);else dot(x,y,'rgba(80,230,140,.7)',1.2)})}
 if(s>.3&&M.tedge)for(const f of M.tedge)if(vis(f))along(f.pts[0],60,(x,y)=>lamp(x,y,'b',.48));
 if(s>.02){const every=s>.3?1:s>.1?2:4,pool=s>.1?LPOOL():null,pool2=s>.1?LPOOL2():null,R=Math.max(3.2,13*s);for(const q of lamps()){if(q[4]%every)continue;const [x,y,nx,ny]=q;if(x<X0||x>X1||y<Y0||y>Y1)continue;const hx=x-nx*2.2,hy=y-ny*2.2,cool=q[4]%5===0;
  if(pool){const [X,Y]=pj(m,hx-nx*2,hy-ny*2);l.globalAlpha=s>.3?.45:.38;l.drawImage(cool?pool2:pool,X-R,Y-R*.72,R*2,R*1.44);l.globalAlpha=1}dot(hx+UP[0]*10,hy+UP[1]*10,cool?'#e2efff':'#ffd9a0',s>.3?1.9:1.5)}}
 if(s>.04)for(const q of gates){const qx=q.rem?q.x:q.gx,qy=q.rem?q.y:q.gy;if(qx<X0-200||qx>X1+200||-qy<Y0-200||-qy>Y1+200)continue;if(!q.rem&&s>.2)lamp(q.gx+UP[0]*19,-q.gy+UP[1]*19,'w',1.1);const [X,Y]=pj(m,q.x,-q.y),R=58*s,gr=l.createRadialGradient(X,Y,0,X,Y,R);gr.addColorStop(0,'rgba(255,226,180,.05)');gr.addColorStop(1,'rgba(255,214,160,0)');l.fillStyle=gr;l.fillRect(X-R,Y-R,R*2,R*2)}
 yield;
 // floodlight map at quarter resolution: at night the frame is multiplied by the hour's tint plus this map, so whatever stands in a pool keeps its own colours
 {const q=1/LMQ,c=mx2;c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,mc2.width,mc2.height);c.globalCompositeOperation='lighter';
  if(s>.02){const F=floods();for(const pass of[0,1]){for(const [x,y,R,a,t] of F){if(t!==pass||x<X0-R||x>X1+R||y<Y0-R||y>Y1+R)continue;const [X,Y]=pj(m,x,y),rx=R*s*q,ry=rx*KC;if(rx<.5)continue;c.globalAlpha=a;c.drawImage(t?FLOODW:FLOODA,X*q-rx,Y*q-ry,rx*2,ry*2)}
   if(!pass){const k=kx;k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,kc.width,kc.height);setM(k,m,q);k.fillStyle='#fff';for(const f of[...M.apron,...M.twp,...M.twpC,...M.conc])if(vis(f))k.fill(f.p,'evenodd');k.strokeStyle='#fff';k.lineJoin='round';if(M.lead){k.lineWidth=44;k.lineCap='round';k.stroke(M.lead)}k.globalAlpha=.45;k.lineWidth=24;for(const f of M.apron)if(vis(f))k.stroke(f.p);k.globalAlpha=1;
    c.globalAlpha=1;c.globalCompositeOperation='destination-in';c.drawImage(kc,0,0);c.globalCompositeOperation='lighter'}}}c.globalAlpha=1}
 setM(l,m);
 yield;
 // ships: lit bridge windows, a masthead light and deck floodlights
 if(s>.03)for(const b of M.ships){if(b.x<X0-200||b.x>X1+200||b.y<Y0-200||b.y>Y1+200)continue;const {x,y,u,n,L,F,t}=b,h=L/2,a=t==='cc'?h*.66:-h+L*.075,zt=F+(t==='cc'?Math.min(24,L*.12):0)+Math.min(26,8+L*.08);
  for(const c of[-.5,-.2,.2,.5])dot(x+u[0]*a+n[0]*c*b.B+UP[0]*(zt-4),y+u[1]*a+n[1]*c*b.B+UP[1]*(zt-4),'#fff1cf',1.3);dot(x+u[0]*h*.9+UP[0]*(F+12),y+u[1]*h*.9+UP[1]*(F+12),'#ffffff',1.5);
  if(s>.15)for(let k=-2;k<=2;k++)dot(x+u[0]*k*L*.16+UP[0]*(F+3),y+u[1]*k*L*.16+UP[1]*(F+3),'#ffd9a0',1.2)}
 // the sea bridges: a warm wash on the deck, a string of lamps along each parapet with its glint below, floodlit pylons and towers
 l.setTransform(DPR,0,0,DPR,0,0);for(const b of M.bridges){if(b.x1<X0||b.x0>X1||b.y1<Y0||b.y0>Y1)continue;const Q=brSpan(b,X0,X1,Y0,Y1,0);if(!Q)continue;
  const ib=b.kind==='ib',dA=Q[0][6],dB=Q[Q.length-1][6],BP=(q,t,z)=>pj(m,q[0]-q[3]*t+UP[0]*z,q[1]+q[2]*t+UP[1]*z),path=(sg,dz)=>{l.beginPath();Q.forEach((q,i)=>{const [X,Y]=BP(q,sg*(q[5]+BRH),q[4]+dz);i?l.lineTo(X,Y):l.moveTo(X,Y)})};
  l.lineCap='butt';l.strokeStyle='rgba(255,205,140,.13)';l.lineWidth=Math.max(3,35*s);l.beginPath();Q.forEach((q,i)=>{const [X,Y]=BP(q,0,q[4]+1);i?l.lineTo(X,Y):l.moveTo(X,Y)});l.stroke();
  l.strokeStyle='rgba(255,220,165,.62)';l.lineWidth=Math.max(1.4,3*s);for(const sg of[-1,1]){path(sg,1);l.stroke()}
  if(s<.45){l.strokeStyle='rgba(255,205,140,.18)';l.lineWidth=Math.max(1.6,5*s);l.beginPath();for(let d=Math.ceil(dA/110)*110;d<=dB;d+=110){const q=brAt(b,d);if(q[4]<4||(ib?d>4030:d<-590||d>1410||(d>460&&d<590)))continue;for(const sg of[-1,1]){const [X,Y]=BP(q,sg*(q[5]+BRH),0);l.moveTo(X,Y+1);l.lineTo(X,Y+5+9*s)}}l.stroke()}
  {const st=s>.05?50:150;for(let d=Math.ceil(dA/st)*st;d<=dB;d+=st){const q=brAt(b,d);if(q[4]<3)continue;for(const sg of[-1,1]){const c=brPt(q,sg*(q[5]+BRH),q[4]+10);dot(c[0],c[1],'#ffe9bd',s>.05?2.2:1.9)}}}
  for(const D of ib?[-400,400]:[-150,150]){if(D<dA-400||D>dB+400)continue;const q=brAt(b,D),[X,Y]=BP(q,0,ib?232:101),R=Math.max(10,90*s),gr=l.createRadialGradient(X,Y+R*.55,0,X,Y+R*.55,R);gr.addColorStop(0,'rgba(255,220,170,.34)');gr.addColorStop(1,'rgba(255,220,170,0)');l.fillStyle=gr;l.fillRect(X-R,Y-R*.45,R*2,R*2);
   // floodlit concrete and steel
   {const zd=q[4],F=BP(q,0,zd),T=BP(q,0,ib?238.5:107),gl=l.createLinearGradient(F[0],F[1],T[0],T[1]),c=ib?'225,236,255':'215,235,255';gl.addColorStop(0,'rgba('+c+',0)');gl.addColorStop(.3,'rgba('+c+',.26)');gl.addColorStop(1,'rgba('+c+',.5)');
    l.strokeStyle=gl;l.lineCap='butt';l.lineJoin='round';l.lineWidth=Math.max(.9,(ib?6.4:4.2)*s);l.beginPath();
    if(ib){const J=BP(q,0,162),tz=34*(1-zd/162);for(const sg of[-1,1]){l.moveTo(...BP(q,sg*tz,zd));l.lineTo(...J)}l.moveTo(...J);l.lineTo(...T)}
    else for(const sg of[-1,1]){l.moveTo(...BP(q,sg*(21-9*zd/107),zd));l.lineTo(...BP(q,sg*12,107))}
    l.stroke()}
   if(ib){ // lamps strung down every third stay, red obstruction lights on the mast
    for(let j=1;j<26;j+=3){const A=brPt(q,0,167+j*2.6);for(const dir of[-1,1]){const e=brAt(b,D+dir*(dir*D<0?14+j*15:12+j*12.6));for(const sg of[-1,1]){const c=brPt(e,sg*15.4,e[4]+.9);for(const f of[.3,.6,.85])dot(A[0]+(c[0]-A[0])*f,A[1]+(c[1]-A[1])*f,'rgba(195,224,255,.75)',1.15)}}}
    for(const z of[238.5,162])dot(q[0]+UP[0]*z,q[1]+UP[1]*z,'#ff3a2a',2.4)}
   else{const sgn=D<0?-1:1; // the main cables are picked out with lamps
    for(const sg of[-1,1]){for(let x=0;x<=150;x+=12.5){const f=1-x/150,e=brAt(b,D-sgn*x),c=brPt(e,sg*(18-6*f*f),e[4]+4+(107-e[4]-4)*f*f);dot(c[0],c[1],'rgba(205,228,255,.85)',1.25)}
     for(let x=12.5;x<125;x+=12.5){const u=x/125,e=brAt(b,D+sgn*x),c=brPt(e,sg*(12+6*u),107+(e[4]+1.5-107)*u-22*u*(1-u));dot(c[0],c[1],'rgba(205,228,255,.85)',1.25)}
     const c=brPt(q,sg*12,108);dot(c[0],c[1],'#ff3a2a',2.2)}}}}
 for(const b of M.curb){if(b.br)continue;l.strokeStyle='rgba(255,214,150,.1)';l.lineWidth=Math.max(.7,1.6*s);l.beginPath();for(let i=0;i<b.Z.length;i++){const [X,Y]=pj(m,b.P[i*2]+UP[0]*(b.Z[i]+1.1),b.P[i*2+1]+UP[1]*(b.Z[i]+1.1));i?l.lineTo(X,Y):l.moveTo(X,Y)}l.stroke();
  for(let i=0;i<b.Z.length;i+=3)dot(b.P[i*2]+UP[0]*(b.Z[i]+3),b.P[i*2+1]+UP[1]*(b.Z[i]+3),'#ffe6b8',1.6)}
 if(TOWER){const [X,Y]=pj(m,TOWER.px+UP[0]*106,TOWER.py+UP[1]*106);l.fillStyle='#ff3a2a';l.fillRect(X-1.5,Y-1.5,3,3);const [X2,Y2]=pj(m,TOWER.px+UP[0]*91,TOWER.py+UP[1]*91);const gr=l.createRadialGradient(X2,Y2,0,X2,Y2,24*s*5);gr.addColorStop(0,'rgba(140,230,220,.45)');gr.addColorStop(1,'rgba(140,230,220,0)');l.fillStyle=gr;l.fillRect(X2-120*s,Y2-120*s,240*s,240*s)}
 fin()}
const PLACES=[['영종도',37.493,126.52],['무의도',37.40,126.415],['신도',37.527,126.445],['송도국제도시',37.39,126.645],['인천항',37.465,126.60],['강화 남단',37.61,126.44],['인천 서구',37.55,126.66],['장봉도',37.535,126.35]];
// ---- aircraft models (metres, nose toward -y) ----
// [length, span, fuselage width, sweep, root chord, tip chord, wing root position, engine stations, nacelle length, nacelle width, tailplane span, fin height, upper deck, wingtip]
const TY={A320:[37.6,35.8,3.95,25,6.1,1.5,.40,[.34],4.4,2.4,12.5,6,0,'sh'],A321:[44.5,35.8,3.95,25,6.1,1.5,.42,[.34],4.4,2.4,12.5,6,0,'sh'],A21N:[44.5,35.8,3.95,25,6.1,1.5,.42,[.34],5.1,2.6,12.5,6,0,'sh'],
 B738:[39.5,35.8,3.76,25,6.5,1.3,.40,[.33],4,2.2,14.4,6.5,0,'bw'],B739:[42.1,35.8,3.76,25,6.5,1.3,.41,[.33],4,2.2,14.4,6.5,0,'bw'],B38M:[39.5,35.9,3.76,25,6.5,1.3,.40,[.33],4.6,2.35,14.4,6.5,0,'sc'],B39M:[42.2,35.9,3.76,25,6.5,1.3,.41,[.33],4.6,2.35,14.4,6.5,0,'sc'],
 B77W:[73.9,64.8,6.2,31.6,13.5,2.6,.38,[.32],7.6,3.9,21.5,10.5,0,'rk'],B772:[63.7,60.9,6.2,31.6,13,2.8,.37,[.32],7,3.6,21.5,10.5,0,'no'],B789:[62.8,60.1,5.77,32.2,11,1.8,.38,[.30],6.4,3.3,19.6,9.5,0,'rk'],B78X:[68.3,60.1,5.77,32.2,11,1.8,.39,[.30],6.4,3.3,19.6,9.5,0,'rk'],
 A332:[58.8,60.3,5.64,30,10.6,2.4,.37,[.33],6,3,19.4,9.5,0,'wl'],A333:[63.7,60.3,5.64,30,10.6,2.4,.38,[.33],6,3,19.4,9.5,0,'wl'],A359:[66.8,64.75,5.96,31.9,12,2.2,.38,[.32],6.8,3.4,18.8,10,0,'cv'],A35K:[73.8,64.75,5.96,31.9,12.5,2.2,.38,[.32],6.8,3.5,19.4,10,0,'cv'],
 B744:[70.7,64.4,6.5,37.5,15,3,.36,[.29,.53],5,2.7,22,12.5,.17,'w4'],B748:[76.3,68.4,6.5,37.5,15,2.6,.36,[.29,.53],5.6,2.9,22,12.5,.2,'rk'],A388:[72.7,79.8,7.1,33.5,17,4,.38,[.29,.53],6.2,3.3,30.4,13,.8,'fe']};
const typeKey=t=>TY[t]?t:/^A38/.test(t)?'A388':/^B74[0-4]/.test(t)?'B744':/^B74/.test(t)?'B748':/^B77[WL3]/.test(t)?'B77W':/^B77/.test(t)?'B772':/^B78X|^B781/.test(t)?'B78X':/^B78/.test(t)?'B789':/^A35K/.test(t)?'A35K':/^A35/.test(t)?'A359':/^A332/.test(t)?'A332':/^(A33|A34|B76)/.test(t)?'A333':/^(A321|A21|B75)/.test(t)?'A321':/^(A31|A32|A20|A22|BCS)/.test(t)?'A320':/^B3[89]M|^B7M/.test(t)?'B38M':/^(B73|B3)/.test(t)?'B738':'A320';
const MODEL={};
for(const k in TY){const [L,S,F,sw,rc,tc,wy,en,el,ew,hs,fh,hump,tip]=TY[k],n=-L/2,t=Math.tan(sw*Math.PI/180),semi=S/2,y0=n+wy*L,
  fus=new Path2D(),wing=new Path2D(),stab=new Path2D(),eng=new Path2D(),pyl=new Path2D(),intake=new Path2D(),exh=new Path2D(),win=new Path2D(),flap=new Path2D(),fair=new Path2D(),hp=new Path2D(),cone=new Path2D();
 const nl=F*1.75,ts=L/2-.25*L,ens=[];
 fus.moveTo(0,n);fus.bezierCurveTo(F*.34,n,F*.5,n+nl*.45,F*.5,n+nl);fus.lineTo(F/2,ts);fus.bezierCurveTo(F*.5,ts+L*.12,F*.2,L/2-.6,F*.1,L/2);fus.lineTo(-F*.1,L/2);fus.bezierCurveTo(-F*.2,L/2-.6,-F*.5,ts+L*.12,-F*.5,ts);fus.lineTo(-F/2,n+nl);fus.bezierCurveTo(-F*.5,n+nl*.45,-F*.34,n,0,n);fus.closePath();
 cone.ellipse(0,L/2-.4,F*.08,.5,0,0,7);
 fair.ellipse(0,y0+rc*.5,F*.64,rc*.72,0,0,7);
 const kx=F/2+.34*(semi-F/2),LE=x=>y0+(x-F/2)*t,ck=rc*.6,tips=[];
 for(const sg of[-1,1]){const xt=semi,rk=tip==='rk'||tip==='cv',xr=rk?semi*.9:semi;
  wing.moveTo(sg*F*.45,y0);wing.lineTo(sg*xr,LE(xr));
  if(rk){wing.quadraticCurveTo(sg*semi*.985,LE(xr)+tc*.6,sg*xt,LE(xr)+tc*1.9);wing.lineTo(sg*xt,LE(xr)+tc*2.25);wing.lineTo(sg*xr,LE(xr)+tc*1.3)}
  else{wing.lineTo(sg*xt,LE(xt)+tc)}
  wing.lineTo(sg*kx,LE(kx)+ck);wing.lineTo(sg*F*.5,y0+rc);wing.closePath();
  flap.moveTo(sg*F*.55,y0+rc*.84);flap.lineTo(sg*kx,LE(kx)+ck*.82);flap.lineTo(sg*semi*.9,LE(semi*.9)+tc*1.05);
  for(const fx of[.2,.45,.68]){const x=F/2+fx*(semi-F/2),ty=x<kx?y0+rc+(LE(kx)+ck-y0-rc)*(x-F/2)/(kx-F/2):LE(kx)+ck+(LE(semi)+tc-LE(kx)-ck)*(x-kx)/(semi-kx);flap.moveTo(sg*x,ty-1);flap.lineTo(sg*x,ty+rc*.12)}
  tips.push([sg*(rk?xt:xt),rk?LE(xr)+tc*1.9:LE(xt),rk?LE(xr)+tc*2.25:LE(xt)+tc]);
  const ys=n+.82*L,t2=Math.tan((sw+5)*Math.PI/180),rcs=.105*L;stab.moveTo(sg*F*.14,ys);stab.lineTo(sg*hs/2,ys+hs/2*t2);stab.lineTo(sg*hs/2,ys+hs/2*t2+.036*L);stab.lineTo(sg*F*.12,ys+rcs);stab.closePath();
  flap.moveTo(sg*F*.16,ys+rcs*.78);flap.lineTo(sg*hs/2*.95,ys+hs/2*t2+.03*L);
  for(const e of en){const x=sg*(F/2+e*(semi-F/2)),yl=LE(Math.abs(x)),yf=yl-el*.78;ens.push([x,yf,ew,el]);eng.roundRect(x-ew/2,yf,ew,el,[ew*.48,ew*.48,ew*.3,ew*.3]);intake.ellipse(x,yf+ew*.12,ew*.4,ew*.15,0,0,7);exh.moveTo(x-ew*.22,yf+el);exh.lineTo(x,yf+el+ew*.55);exh.lineTo(x+ew*.22,yf+el);exh.closePath();pyl.rect(x-ew*.09,yf+el*.55,ew*.18,yl-yf-el*.55+rc*.35)}}
 for(const sg of[-1,1]){win.moveTo(sg*F*.05,n+F*.5);win.lineTo(sg*F*.34,n+F*.66);win.lineTo(sg*F*.33,n+F*.9);win.lineTo(sg*F*.05,n+F*.82);win.closePath()}
 if(hump>=.5)hp.roundRect(-F*.3,n+F*.9,F*.6,L*.72,F*.3);else if(hump)hp.ellipse(0,n+F*1.2+hump*L*.5,F*.33,hump*L*.55,0,0,7);
 const wh={sh:2.4,bw:2.5,sc:2.9,wl:2.7,cv:1.9,fe:2.4,w4:1.8,rk:0,no:0}[tip]||0;
 MODEL[k]={L,S,F,fh,ens,rc,fus,wing,stab,eng,pyl,intake,exh,win,flap,fair,hp,cone,tips,wh,y0,fin:[[0,.27*L,F*.92],[0,.47*L,F*.92],[0,.5*L,F*.92+fh*.95],[0,.4*L,F*.92+fh*.95]]}}
const FINSTRIPES={uae:['#d71920','#00843d','#ffffff','#111111'],afr:['#002157','#ffffff','#e4002b']};
function finPoint(Q,u,v){const a=[Q[0][0]+(Q[1][0]-Q[0][0])*u,Q[0][1]+(Q[1][1]-Q[0][1])*u],b=[Q[3][0]+(Q[2][0]-Q[3][0])*u,Q[3][1]+(Q[2][1]-Q[3][1])*u];return[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v]}
// Asiana tail (saekdong): colour regions traced from the airline's tail mark, in fin coordinates (u leading→trailing edge, v root→tip) over a grey base
const AARFIN=[['#b00042',[-0.25,-0.15,-0.25,0.753,0.031,0.753,0.111,0.715,0.116,0.703,0.176,0.674,0.181,0.661,0.277,0.598,0.272,0.594,0.362,0.511,0.357,0.49,0.337,0.477,0.337,0.46,0.317,0.452,0.317,0.431,0.297,0.423,0.292,0.389,0.277,0.381,0.272,0.347,0.262,0.339,0.267,0.322,0.252,0.31,0.257,0.293,0.242,0.268,0.247,0.251,0.232,0.226,0.237,0.21,0.222,0.184,0.227,0.126,0.217,0.113,0.227,0.097,0.217,0.076,0.217,0.034,0.227,0.026,0.217,0.017,0.227,0.001,0.227,-0.15]],['#ee0010',[0.232,-0.15,0.232,0.001,0.222,0.017,0.232,0.026,0.222,0.034,0.222,0.076,0.232,0.097,0.222,0.113,0.232,0.126,0.227,0.184,0.242,0.21,0.237,0.226,0.252,0.251,0.247,0.268,0.262,0.293,0.257,0.31,0.272,0.322,0.267,0.339,0.277,0.347,0.282,0.381,0.297,0.389,0.302,0.423,0.322,0.431,0.322,0.452,0.342,0.46,0.342,0.477,0.367,0.498,0.402,0.46,0.397,0.456,0.417,0.439,0.412,0.435,0.437,0.414,0.432,0.41,0.472,0.356,0.467,0.347,0.482,0.335,0.482,0.314,0.513,0.268,0.508,0.26,0.518,0.251,0.533,0.189,0.518,0.184,0.523,0.18,0.508,0.164,0.482,0.155,0.487,0.151,0.432,0.101,0.437,0.097,0.407,0.072,0.407,0.055,0.372,0.009,0.382,-0.004,0.382,-0.15]],['#4f1f91',[0.392,-0.15,0.392,0.001,0.382,0.017,0.417,0.042,0.412,0.059,0.422,0.063,0.422,0.076,0.452,0.092,0.447,0.105,0.462,0.109,0.457,0.113,0.477,0.126,0.472,0.13,0.492,0.134,0.482,0.143,0.497,0.155,0.528,0.164,0.518,0.172,0.533,0.184,0.548,0.168,0.543,0.143,0.553,0.134,0.553,0.092,0.563,0.08,0.553,0.072,0.563,0.063,0.558,0.046,0.573,0.001,0.573,-0.15]],['#ffc625',[0.538,0.193,0.523,0.251,0.513,0.26,0.518,0.268,0.508,0.276,0.513,0.281,0.487,0.314,0.487,0.335,0.472,0.347,0.477,0.356,0.462,0.368,0.467,0.373,0.452,0.385,0.452,0.398,0.437,0.41,0.442,0.414,0.402,0.456,0.407,0.46,0.362,0.506,0.402,0.531,0.402,0.548,0.412,0.548,0.422,0.557,0.417,0.561,0.432,0.561,0.447,0.573,0.442,0.577,0.462,0.586,0.457,0.59,0.472,0.59,0.482,0.598,0.477,0.603,0.513,0.611,0.518,0.623,0.533,0.623,0.538,0.636,0.558,0.64,0.548,0.644,0.613,0.665,0.613,0.674,0.638,0.682,0.633,0.686,0.688,0.694,0.688,0.703,0.713,0.707,0.713,0.715,0.748,0.72,0.748,0.728,0.814,0.736,0.814,0.745,0.899,0.761,0.899,0.77,0.959,0.778,1.25,0.778,1.25,0.389,0.934,0.385,0.929,0.377,0.894,0.373,0.894,0.364,0.844,0.356,0.844,0.347,0.809,0.343,0.809,0.335,0.773,0.331,0.773,0.322,0.738,0.314,0.733,0.306,0.713,0.302,0.713,0.293,0.688,0.289,0.688,0.281,0.628,0.26,0.628,0.251,0.583,0.23,0.583,0.222,0.573,0.222,0.563,0.214,0.568,0.21,0.548,0.205]],['#270093',[0.578,-0.15,0.578,0.001,0.563,0.046,0.568,0.063,0.558,0.072,0.568,0.08,0.558,0.092,0.558,0.134,0.548,0.143,0.553,0.168,0.538,0.184,0.593,0.222,0.588,0.226,0.643,0.247,0.663,0.268,0.743,0.302,0.743,0.31,0.824,0.331,0.829,0.339,0.854,0.343,0.854,0.352,0.949,0.373,0.949,0.381,1.25,0.381,1.25,-0.15]]];
function finAAR(g,Q,lw){g.fillStyle='#ada497';const a=finPoint(Q,-.3,-.2),b=finPoint(Q,1.3,-.2),c=finPoint(Q,1.3,1.2),d=finPoint(Q,-.3,1.2);g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c);g.lineTo(...d);g.fill();g.lineJoin='round';g.lineWidth=lw;
 for(const [cl,pts] of AARFIN){g.fillStyle=g.strokeStyle=cl;g.beginPath();for(let i=0;i<pts.length;i+=2){const q=finPoint(Q,pts[i],pts[i+1]);i?g.lineTo(...q):g.moveTo(...q)}g.closePath();g.fill();g.stroke()}}
const quadP=(g,Q)=>{g.beginPath();Q.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()};
// ---- simplified tail logos, drawn in the fin's own frame: x runs front to back along the fin (metres), y runs up ----
// Korean Air tail mark, traced from the user's reference (unit circle, y up)
const KLOGO=(()=>{const a=[-0.054,1.0,-0.202,0.979,-0.279,0.958,-0.371,0.923,-0.466,0.873,-0.55,0.817,-0.603,0.775,-0.698,0.68,-0.754,0.61,-0.817,0.511,-0.863,0.42,-0.898,0.325,-0.923,0.237,-0.94,0.139,-0.947,-0.04,-0.933,-0.128,-0.902,-0.223,-0.835,-0.343,-0.747,-0.445,-0.645,-0.515,-0.564,-0.547,-0.48,-0.564,-0.371,-0.564,-0.283,-0.547,-0.178,-0.501,-0.114,-0.455,-0.069,-0.406,-0.023,-0.325,-0.005,-0.272,0.019,-0.156,0.033,-0.04,0.058,0.037,0.114,0.128,0.195,0.202,0.244,0.23,0.322,0.258,0.381,0.269,0.48,0.269,0.55,0.258,0.62,0.237,0.677,0.209,0.729,0.17,0.764,0.135,0.8,0.086,0.831,0.019,0.849,-0.051,0.852,-0.174,0.821,-0.304,0.789,-0.374,0.736,-0.459,0.698,-0.508,0.613,-0.592,0.508,-0.67,0.378,-0.736,0.234,-0.782,0.076,-0.807,-0.121,-0.807,-0.308,-0.782,-0.452,-0.74,-0.571,-0.684,-0.698,-0.599,-0.817,-0.49,-0.821,-0.494,-0.803,-0.533,-0.754,-0.606,-0.645,-0.733,-0.564,-0.803,-0.466,-0.87,-0.346,-0.93,-0.202,-0.975,-0.054,-0.996,0.054,-0.996,0.199,-0.975,0.276,-0.954,0.367,-0.919,0.438,-0.884,0.536,-0.821,0.613,-0.757,0.687,-0.684,0.747,-0.61,0.807,-0.518,0.849,-0.438,0.888,-0.343,0.912,-0.262,0.933,-0.156,0.944,-0.054,0.944,0.037,0.93,0.132,0.895,0.234,0.831,0.346,0.747,0.445,0.666,0.504,0.55,0.554,0.476,0.568,0.371,0.568,0.258,0.543,0.181,0.508,0.111,0.459,0.065,0.409,0.019,0.329,-0.016,0.202,-0.033,0.069,-0.058,-0.023,-0.076,-0.062,-0.121,-0.128,-0.167,-0.174,-0.216,-0.209,-0.29,-0.244,-0.357,-0.262,-0.483,-0.265,-0.554,-0.255,-0.613,-0.237,-0.68,-0.206,-0.733,-0.167,-0.768,-0.132,-0.803,-0.083,-0.835,-0.016,-0.852,0.054,-0.856,0.174,-0.845,0.237,-0.824,0.308,-0.764,0.427,-0.666,0.55,-0.55,0.649,-0.406,0.729,-0.279,0.775,-0.17,0.8,-0.083,0.81,0.114,0.81,0.269,0.793,0.427,0.75,0.561,0.691,0.698,0.599,0.814,0.494,0.817,0.497,0.75,0.61,0.641,0.736,0.547,0.817,0.462,0.873,0.343,0.933,0.199,0.979,0.093,0.996],q=new Path2D();q.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)q.lineTo(a[i],a[i+1]);q.closePath();return q})();
const LG=(()=>{const D=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()},R=(g,x,y,r,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,7);g.stroke()},
 P=(g,c,...pt)=>{g.fillStyle=c;g.beginPath();pt.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()},
 T=(g,s,x,y,sz,c,fl)=>{g.save();g.translate(x,y);g.scale(fl,-1);g.font=`700 ${sz}px Arial,Helvetica,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,0,0);g.restore()},
 BAND=(g,y0,y1,c,L)=>P(g,c,[-L,y0],[L,y0+L*.35],[L,y1+L*.35],[-L,y1]);
 const tg=(g,r,a,b,gap)=>{D(g,0,0,r,a);g.fillStyle=b;g.beginPath();g.arc(0,0,r,Math.PI,2*Math.PI,true);g.arc(r*.5,0,r*.5,0,Math.PI,true);g.arc(-r*.5,0,r*.5,0,Math.PI,false);g.fill();if(gap){g.strokeStyle=gap;g.lineWidth=r*.1;g.beginPath();g.arc(-r*.5,0,r*.5,Math.PI,0,true);g.arc(r*.5,0,r*.5,Math.PI,0,false);g.stroke()}};
 return{
 kal:(g,r,H,L,fl,p)=>{if(p.liv){g.save();g.scale(r*1.2*fl,r*1.2);g.fillStyle='#061766';g.fill(KLOGO);g.restore()}
  else{D(g,0,0,r*1.14,'#ffffff');tg(g,r,'#1d4fa0','#c8102e')}},
 jja:(g,r,H,L,fl)=>{BAND(g,-H*.6,-H*.42,'#ffffff',L);R(g,0,r*.1,r*.75,r*.26,'#ffffff');D(g,r*.35,r*.95,r*.22,'#6cbf3c')},
 twb:(g,r,H,L,fl)=>{g.fillStyle='#ffffff';g.fillRect(-r*.14,-r*.9,r*.3,r*1.8);g.fillRect(-r*.6,r*.2,r*1.2,r*.28);D(g,r*.6,r*.85,r*.16,'#a7cf3d');T(g,"t'way",0,-H*.38,r*.62,'#ffffff',fl)},
 jna:(g,r,H,L,fl)=>{g.fillStyle='#2e2a5a';for(const s of[-1,1]){g.beginPath();g.ellipse(s*r*.45,r*.1,r*.55,r*.3,s*.7,0,7);g.fill()}D(g,0,0,r*.16,'#2e2a5a');T(g,'JINAIR',0,-H*.36,r*.5,'#2e2a5a',fl)},
 abl:(g,r,H,L,fl)=>{g.strokeStyle='#ffffff';g.lineWidth=r*.28;g.beginPath();g.arc(0,-r*.9,r*1.25,Math.PI*.6,Math.PI*.15,true);g.stroke();D(g,r*.25,r*.75,r*.2,'#7ac4ec');T(g,'AIR BUSAN',0,-H*.38,r*.38,'#ffffff',fl)},
 asv:(g,r,H,L,fl)=>{R(g,0,0,r*.8,r*.24,'#ffffff');D(g,0,0,r*.25,'#ffffff');T(g,'AIRSEOUL',0,-H*.38,r*.38,'#ffffff',fl)},
 esr:(g,r,H,L,fl)=>{const pt=[];for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,q=i%2?r*.42:r;pt.push([Math.cos(a)*q,Math.sin(a)*q])}P(g,'#ffffff',...pt)},
 apz:(g,r,H,L,fl)=>{R(g,0,0,r*.8,r*.2,'#8fb0e0');P(g,'#8fb0e0',[-r*.2,-r*.9],[r*.2,-r*.9],[r*.2,r*.9],[-r*.2,r*.9])},
 cpa:(g,r,H,L,fl)=>{g.strokeStyle='#ffffff';g.lineCap='round';g.lineWidth=r*.3;g.beginPath();g.moveTo(-r*1.1,-r*.5);g.quadraticCurveTo(0,r*.1,r*1.2,r*.9);g.stroke();g.lineWidth=r*.18;g.beginPath();g.moveTo(-r*.9,-r*.95);g.quadraticCurveTo(r*.2,-r*.4,r*1.1,r*.2);g.stroke();g.lineCap='butt'},
 sun:(g,r,H,L,fl,p)=>{if(p.al==='JAL'){D(g,0,0,r*1.05,'#d0021b');g.strokeStyle='#ffffff';g.lineWidth=r*.09;g.beginPath();g.arc(0,r*.15,r*.62,Math.PI*1.15,Math.PI*1.85,true);g.stroke();D(g,0,r*.62,r*.17,'#ffffff')}
  else{D(g,0,0,r*.9,'#c8102e');g.fillStyle='#ffffff';g.beginPath();g.ellipse(0,-r*.1,r*.75,r*.22,.35,0,7);g.fill();g.fillStyle='#1d4fa0';g.beginPath();g.ellipse(0,-r*.45,r*.55,r*.14,.35,0,7);g.fill()}},
 ana:(g,r,H,L,fl)=>{BAND(g,-H*.62,-H*.3,'#1aa3e0',L);BAND(g,-H*.3,-H*.22,'#ffffff',L);T(g,'ANA',0,r*.5,r*.9,'#ffffff',fl)},
 cca:(g,r,H,L,fl)=>{g.strokeStyle='#d71921';g.lineCap='round';g.lineWidth=r*.24;g.beginPath();g.arc(0,0,r*.75,Math.PI*.2,Math.PI*1.75);g.stroke();g.beginPath();g.moveTo(r*.1,0);g.quadraticCurveTo(r*.8,r*.3,r*.5,r*1);g.stroke();g.lineCap='butt';T(g,'AIR CHINA',0,-H*.38,r*.38,'#d71921',fl)},
 csn:(g,r,H,L,fl)=>{g.fillStyle='#d71921';for(let i=0;i<6;i++){const a=i*Math.PI/3+.3;g.beginPath();g.ellipse(Math.cos(a)*r*.48,Math.sin(a)*r*.48,r*.42,r*.2,a,0,7);g.fill()}D(g,0,0,r*.18,'#f6c344')},
 sia:(g,r,H,L,fl)=>{P(g,'#f2b632',[-r*.9,r*.1],[r*.1,-r*.25],[r*1.05,r*.85],[r*.05,r*.15],[-r*.5,r*.85]);P(g,'#f2b632',[-r*.3,-r*.35],[r*.2,-r*.55],[r*.5,-r*.95],[-r*.05,-r*.75])},
 ual:(g,r,H,L,fl)=>{D(g,0,0,r,'#5aa0e0');g.strokeStyle='#0b2a6b';g.lineWidth=r*.09;for(const e of[.35,.75]){g.beginPath();g.ellipse(0,0,r*e,r,0,0,7);g.stroke()}for(const y of[-.5,0,.5]){g.beginPath();g.moveTo(-r,y*r);g.lineTo(r,y*r);g.stroke()}},
 dal:(g,r,H,L,fl)=>{P(g,'#e01933',[-r*.95,-r*.7],[r*.95,-r*.7],[0,r*.95]);P(g,'#98122a',[0,-r*.7],[r*.95,-r*.7],[0,r*.95])},
 qtr:(g,r,H,L,fl)=>{g.strokeStyle='#ffffff';g.lineCap='round';g.lineWidth=r*.2;g.beginPath();g.arc(0,-r*.2,r*.8,Math.PI*.25,Math.PI*.95);g.stroke();g.beginPath();g.moveTo(r*.45,r*.4);g.lineTo(r*.75,r*1.05);g.moveTo(r*.25,r*.5);g.lineTo(r*.35,r*1.1);g.stroke();g.lineCap='butt'},
 dlh:(g,r,H,L,fl)=>{D(g,0,0,r*1.02,'#f9b000');R(g,0,0,r*.92,r*.1,'#0a1f5c');g.strokeStyle='#0a1f5c';g.lineWidth=r*.12;g.beginPath();g.moveTo(-r*.6,r*.2);g.lineTo(0,-r*.15);g.lineTo(r*.6,r*.4);g.moveTo(0,-r*.15);g.lineTo(r*.15,-r*.75);g.stroke()},
 fdx:(g,r,H,L,fl)=>{T(g,'Fed',-r*.45*fl,0,r*.95,'#ffffff',fl);T(g,'Ex',r*.75*fl,0,r*.95,'#ff6600',fl)},
 ups:(g,r,H,L,fl)=>{P(g,'#ffb500',[-r*.8,r*.8],[r*.8,r*.8],[r*.8,-r*.1],[0,-r*.95],[-r*.8,-r*.1]);T(g,'ups',0,0,r*.6,'#351c15',fl)},
 eva:(g,r,H,L,fl)=>{D(g,0,0,r*.9,'#f28c28');g.fillStyle='#00704a';for(const y of[-.35,.05,.45])g.fillRect(-r,y*r,r*2,r*.15)},
 vjc:(g,r,H,L,fl)=>{BAND(g,-H*.65,-H*.35,'#ffd400',L);T(g,'VIETJET',0,r*.3,r*.45,'#ffffff',fl)},
 hvn:(g,r,H,L,fl)=>{g.fillStyle='#c9a14a';for(const [a,s] of[[0,1],[-.55,.8],[.55,.8],[-1.05,.6],[1.05,.6]]){g.beginPath();g.ellipse(Math.sin(a)*r*.35,-r*.3+Math.cos(a)*r*.35,r*.16,r*.6*s,-a,0,7);g.fill()}},
 pal:(g,r,H,L,fl)=>{BAND(g,-H*.7,-H*.15,'#0038a8',L);BAND(g,-H*.15,-H*.05,'#ffffff',L);BAND(g,-H*.05,H*.1,'#d71921',L);D(g,0,r*.9,r*.35,'#ffd400')},
 thy:(g,r,H,L,fl)=>{D(g,0,0,r*.95,'#ffffff');P(g,'#c8102e',[-r*.6,-r*.1],[r*.55,r*.55],[r*.2,-r*.05],[r*.6,-r*.55])},
 klm:(g,r,H,L,fl)=>{P(g,'#ffffff',[-r*.7,r*.2],[-r*.45,r*.9],[-r*.2,r*.45],[0,r*1],[r*.2,r*.45],[r*.45,r*.9],[r*.7,r*.2]);T(g,'KLM',0,-r*.35,r*.75,'#ffffff',fl)},
 pac:(g,r,H,L,fl)=>{R(g,0,0,r*.75,r*.22,'#ffffff');T(g,'POLAR',0,-H*.38,r*.42,'#ffffff',fl)},
 aih:(g,r,H,L,fl)=>{g.strokeStyle='#ffffff';g.lineWidth=r*.26;g.beginPath();g.arc(-r*.3,-r*.8,r*1.3,Math.PI*.15,Math.PI*.55);g.stroke();D(g,r*.3,r*.6,r*.2,'#ffffff')},
 dot:(g,r,H,L,fl,p,acc)=>D(g,0,0,r*.85,acc)}})();
function finArt(g,Q,md,p,at,acc,zs){g.save();quadP(g,Q);g.clip();
 if(at==='aar')finAAR(g,Q,.6);
 else if(FINSTRIPES[at]){const cols=FINSTRIPES[at];cols.forEach((c,i)=>{const v0=at==='aar'?.1+i*.085:.15+i*.18,v1=v0+(at==='aar'?.085:.18),a=finPoint(Q,-.2,v0),b=finPoint(Q,1.2,v0),c2=finPoint(Q,1.2,v1),d=finPoint(Q,-.2,v1);g.fillStyle=c;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c2);g.lineTo(...d);g.fill()})}
 else{const c=finPoint(Q,.5,.48),ch=.2*md.L,e1=[(Q[1][0]-Q[0][0])/ch,(Q[1][1]-Q[0][1])/ch],H=md.fh*.95,r=md.fh*.28,f=LG[(at==='dot'&&LG[(p.al||'').toLowerCase()])?(p.al||'').toLowerCase():at]||LG.dot;
  g.setTransform(DPR*e1[0],DPR*e1[1],0,-DPR*zs,DPR*c[0],DPR*c[1]);f(g,r,H,md.L*.2,e1[0]<0?-1:1,p,acc)}
 g.restore()}
function drawPlane(g,m,p,isSel){const s=view.s,md=MODEL[typeKey(p.t||'')],gnd=p.ph==='park'||p.ph==='taxi',altm=(p.alt||0)*.3048,lift=altm*HF*s,k=Math.max(1,(gnd?11:17)/(md.L*s)),h=(p.trk||0)*Math.PI/180,px=p.x,py=-p.y,ca=Math.cos(h),sa=Math.sin(h),F=md.F;
 const lv=p.al?AL[p.al]:null,kal=p.al==='KAL',body=lv?(kal?(p.liv?'#84c4ee':'#86c3ea'):lv[1]):'#f0eee8',finC=lv?(kal?body:lv[2]):'#d0d3d6',acc=lv?lv[3]:'',at=lv?lv[4]:'',engC=lv?lv[5]:'#d9dcdf';
 const zs=k*HB*s,base=z=>{g.setTransform(1,0,0,1,0,0);setM(g,m,DPR,lift+z*zs);g.translate(px,py);g.rotate(h);g.scale(k,k)};
 const scr=(x,y,z)=>{const wx=px+(x*ca-y*sa)*k,wy=py+(x*sa+y*ca)*k,[X,Y]=pj(m,wx,wy);return[X,Y-lift-z*zs]};
 const big=md.L*k*s>26,zE=F*.22,zW=F*.36,zS=F*.78;
 // shadow: cast along the sun direction by the aircraft's height above ground
 if(altm<4500){const hgt=altm+F*.5,ox=SHD[0]*hgt,oy=SHD[1]*hgt;g.setTransform(1,0,0,1,0,0);setM(g,m,DPR,0);g.translate(px+ox,py+oy);g.rotate(h);g.scale(k,k);g.fillStyle=`rgba(12,16,10,${gnd?.32:.24*(1-altm/4500)})`;g.fill(md.wing);g.fill(md.stab);g.fill(md.fus);g.fill(md.eng);
  if(gnd){g.setTransform(1,0,0,1,0,0);setM(g,m,DPR,0);g.beginPath();md.fin.forEach(([x,y,z],i)=>{const wx=px+(x*ca-y*sa)*k+SHD[0]*z*k,wy=py+(x*sa+y*ca)*k+SHD[1]*z*k;i?g.lineTo(wx,wy):g.moveTo(wx,wy)});g.fill()}}
 // ground equipment around parked aircraft, pushback tug while pushing back
 if(gnd&&s>.3){const list=p.ph==='park'?gseOf(p,md):(p.path&&(p.path.pts[p.path.i].rev||p.path.pts[p.path.i].tow)?[[0,-md.L/2-(md.L>55?5.2:4.2),0,md.L>55?'tbl':'tug','#e3b62c']]:[]);
  const gse=(g,s)=>{for(const [x,y,ang,ty,col] of list){const wx=px+(x*ca-y*sa)*k,wy=py+(x*sa+y*ca)*k,a=h+ang*Math.PI/180,hx=Math.sin(a),hy=-Math.cos(a),d=VT[ty];g.fillStyle='rgba(18,22,16,.25)';boxShadow(g,wx,wy,hx,hy,d[0],d[1],d[2]);if(!(s>.55&&vModel(g,wx,wy,hx,hy,ty,col,0)))box3(g,wx,wy,hx,hy,d[0],d[1],ty==='cat'?1.2:0,ty==='belt'?1:d[2],col)}};
  // the equipment round a parked aircraft stands still: stamped from its own picture
  const R=(Math.max(md.L,md.S)/2+16)*k,e=p.ph==='park'&&list.length?stampOf(p,'_gs',px+'|'+py+'|'+h+'|'+k,s,px,py,[-R,-R,R,R],(sg,m2,ss)=>{setM(sg,m2);gse(sg,ss)}):null;
  if(e)putStamp(g,m,e,px,py,s);else if(list.length){g.setTransform(1,0,0,1,0,0);setM(g,m,DPR,0);gse(g,s)}}
 // 3D model sprite (draft): falls back to the flat drawing while a sprite is being made
 const ppm=k*s,k3=typeKey(p.t||'');let S3=null;if(P3D&&ppm*md.L>8){const lv3=p._lv||(p._lv={key:(p.al||'')+(p.liv?1:0)+(isCgo(p)?'c':''),cg:isCgo(p),p,kal,body,bel:kal?(p.liv?'#eef1f3':'#c3c8cc'):null,finC:finC.length===7?finC:'#d0d3d6',acc,at,engC});S3=p3sprite(p,k3,lv3,gnd||(p.alt||0)<2500,h,ppm)||(p._s3&&p._s3.k3===k3?p._s3:null);if(S3){S3.k3=k3;p._s3=S3}}
 p._dr=null;if(S3){const f=ppm/S3.pb,c0=pj(m,px,py);g.setTransform(DPR,0,0,DPR,0,0);p._dr=[S3.c,c0[0]-S3.ox/S3.dpr*f,c0[1]-lift-S3.oy/S3.dpr*f,S3.w/S3.dpr*f,S3.h/S3.dpr*f];g.drawImage(...p._dr)}else{
 // wings with dihedral (each half sheared upward toward the tip), thickness and a lit upper surface; engines are shaded nacelles under them
 const DH=.09,half=(z,sg,fn)=>{base(z);const T=g.getTransform();g.setTransform(T.a,T.b-sg*DH*zs*DPR,T.c,T.d,T.e,T.f);g.save();g.beginPath();g.rect(sg>0?0:-md.S,-md.L,md.S,md.L*2);g.clip();fn();g.restore()};
 for(const sg of[-1,1]){
  half(zE-F*.12,sg,()=>{g.fillStyle=shade(engC,.5);g.fill(md.eng)});
  half(zW-.45,sg,()=>{g.fillStyle='#7d8489';g.fill(md.wing)});
  half(zE,sg,()=>{for(const [x,yf,ew,el] of md.ens){if(x*sg<0)continue;const gr=g.createLinearGradient(x-ew/2,0,x+ew/2,0);gr.addColorStop(0,shade(engC,1.08));gr.addColorStop(.35,shade(engC,1.12));gr.addColorStop(.75,shade(engC,.86));gr.addColorStop(1,shade(engC,.66));g.fillStyle=big?gr:engC;g.beginPath();g.roundRect(x-ew/2,yf,ew,el,[ew*.48,ew*.48,ew*.3,ew*.3]);g.fill()}
   if(big){g.fillStyle='#1f2428';g.fill(md.intake);g.fillStyle='rgba(255,255,255,.28)';for(const [x,yf,ew] of md.ens)if(x*sg>0){g.beginPath();g.ellipse(x,yf+ew*.12,ew*.46,ew*.2,0,Math.PI,0);g.fill()}g.fillStyle='#5f6468';g.fill(md.exh)}});
  half(zW,sg,()=>{g.fillStyle='#9aa0a5';g.fill(md.pyl);const gr=g.createLinearGradient(0,md.y0-md.S*.25,0,md.y0+md.rc);gr.addColorStop(0,'#e3e6e8');gr.addColorStop(.55,'#cdd1d4');gr.addColorStop(1,'#b3b8bc');g.fillStyle=big?gr:'#c6cbcf';g.fill(md.wing);
   if(big){g.fillStyle='#d6d9db';g.fill(md.fair);g.strokeStyle='rgba(60,66,70,.45)';g.lineWidth=.1;g.stroke(md.flap);g.strokeStyle='rgba(40,44,48,.55)';g.lineWidth=.08;g.stroke(md.wing)}});
 }
 // fuselage: a smooth tube; the flank toward the camera is swept from the belly up in fine steps with cylinder shading, then the lit top
 const steps=big?Math.max(4,Math.min(30,Math.ceil(F*zs*.9))):2,bel=kal?(p.liv?'#eef1f3':'#c3c8cc'):null,kb=p.liv?.45:.35;
 for(let i=0;i<steps;i++){const t=i/(steps-1||1),z=F*(.06+.84*t),a=Math.sin(t*Math.PI/2);base(z);g.fillStyle=shade(bel&&t<kb?bel:body,.5+.42*a);g.fill(md.fus)}
 if(big){base(F*.5);g.strokeStyle='rgba(20,24,28,.18)';g.lineWidth=.12;g.stroke(md.fus)}
 if(kal&&md.L*k*s>50&&!p.liv){{g.fillStyle='#1d3f86';const n0=-md.L/2+md.L*.13,lw=md.L*.02;for(const z of[.5,.6,.7]){base(F*z);for(const sg of[-1,1])for(let i=0;i<9;i++)g.fillRect(sg>0?F/2-.35:-F/2,n0+i*lw*1.25,.35,lw)}}}
 base(F*.95);if(big){const gr=g.createLinearGradient(-F/2,0,F/2,0),edge=shade(body,.8);gr.addColorStop(0,edge);gr.addColorStop(.28,shade(body,1.05));gr.addColorStop(.42,shade(body,kal&&p.liv?1.22:1.12));gr.addColorStop(.72,body);gr.addColorStop(1,shade(body,.78));g.fillStyle=gr}else g.fillStyle=body;g.fill(md.fus);
 if(kal&&p.liv&&md.L*k*s>50){const sv=(ca*CAM[0]+sa*CAM[1])>0?1:-1,fs=F*.5,y0=-md.L/2+md.L*.15;base(F*.95);g.save();g.translate(sv*F*.27,y0);g.rotate(sv>0?-Math.PI/2:Math.PI/2);g.font=`600 ${fs}px Arial,Helvetica,sans-serif`;g.textAlign=sv>0?'right':'left';g.textBaseline='middle';g.fillStyle='#081a68';g.fillText('KOREAN',0,0);g.restore()}
 if(big){g.fillStyle='rgba(255,255,255,.16)';g.fill(md.hp);g.strokeStyle='rgba(40,44,48,.45)';g.lineWidth=.09;g.stroke(md.fus);g.fillStyle='#1b2630';g.fill(md.win);g.fillStyle='#8b9095';g.fill(md.cone)}
 for(const sg of[-1,1]){half(zS-.3,sg,()=>{g.fillStyle='#8a9095';g.fill(md.stab)});half(zS,sg,()=>{g.fillStyle='#c9cdd0';g.fill(md.stab);if(big){g.strokeStyle='rgba(60,66,70,.45)';g.lineWidth=.08;g.stroke(md.stab)}})}
 g.setTransform(DPR,0,0,DPR,0,0);
 if(md.wh&&big)for(const [x,y1,y2] of md.tips){const Q=[scr(x,y1,zW),scr(x,y2,zW),scr(x,y2+.4,zW+md.wh),scr(x,y1+md.wh*.7,zW+md.wh)];g.fillStyle=finC==='#ffffff'?shade(body,.92):finC;quadP(g,Q);g.fill()}
 const Q=md.fin.map(([x,y,z])=>scr(x,y,z)),lit=Math.abs(ca*LIT[0]+sa*LIT[1]);
 g.fillStyle=shade(finC.length===7?finC:'#d0d3d6',.84+lit*.2);quadP(g,Q);g.fill();if(big){g.strokeStyle='rgba(30,34,38,.55)';g.lineWidth=.8;g.stroke()}
 const fw=Math.hypot(Q[1][0]-Q[0][0],Q[1][1]-Q[0][1]),fhgt=Math.hypot(Q[3][0]-Q[0][0],Q[3][1]-Q[0][1]);
 if(fw>2.5&&fhgt>3){finArt(g,Q,md,p,at,acc,zs);if(big){quadP(g,Q);g.strokeStyle='rgba(30,34,38,.55)';g.lineWidth=.8;g.stroke()}}
 }
 if(isSel||p.id===hoverId){g.setTransform(DPR,0,0,DPR,0,0);const c=pj(m,px,py),r=Math.max(md.L,md.S)*k*s*.62+6,q=Math.max(6,r*.35),X=c[0],Y=c[1]-lift-F*.5*zs;
  if(isSel&&altm>40){g.strokeStyle='rgba(210,58,44,.55)';g.lineWidth=1;g.setLineDash([3,4]);g.beginPath();g.moveTo(X,Y);g.lineTo(c[0],c[1]);g.stroke();g.setLineDash([]);g.beginPath();g.ellipse(c[0],c[1],Math.max(7,r*.55),Math.max(3,r*.22),0,0,7);g.stroke()}
  if(isSel){const pr=r+5+(reduce?0:Math.sin(clk*3.2)*2);g.strokeStyle='rgba(210,58,44,.5)';g.lineWidth=1.4;g.beginPath();g.ellipse(X,Y,pr,pr*.72,0,0,7);g.stroke()}
  g.strokeStyle=isSel?K.acc:'rgba(255,243,214,.9)';g.lineWidth=isSel?2:1.4;for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]]){g.beginPath();g.moveTo(X+a*r,Y+b*(r-q));g.lineTo(X+a*r,Y+b*r);g.lineTo(X+a*(r-q),Y+b*r);g.stroke()}}
 // light positions on the model: red port tip, green starboard tip, white tail, red beacons, landing lights at the wing roots
 // (dir: where the nose points and where the starboard wing points, as directions on the screen)
 const DIR=[CB*sa-SB*ca,KC*(-SB*sa-CB*ca),CB*ca+SB*sa,KC*(-SB*ca+CB*sa)];
 const tipL=md.tips[0],tipR=md.tips[1],semi=md.S/2,ms3=S3?p3mesh(k3):null,LT=ms3?{port:scr(-semi,tipL[1]+.5,ms3.wz),stbd:scr(semi,tipR[1]+.5,ms3.wz),tail:scr(0,md.L/2,ms3.zc0+ms3.R*.4),bcn:scr(0,0,ms3.top+.2),bcn2:scr(0,md.L*.05,ms3.zc0-ms3.R*ms3.HH),land:[scr(-F*.9,md.y0,ms3.zw(F*.9)),scr(F*.9,md.y0,ms3.zw(F*.9))],nose:scr(0,-md.L/2,ms3.zc0),dir:DIR}:{port:scr(-semi,tipL[1]+.5,zW),stbd:scr(semi,tipR[1]+.5,zW),tail:scr(0,md.L/2,F*.7),bcn:scr(0,0,F*1.02),bcn2:scr(0,md.L*.05,F*.05),land:[scr(-F*.9,md.y0,zW),scr(F*.9,md.y0,zW)],nose:scr(0,-md.L/2,F*.4),dir:DIR};
 const c=pj(m,px,py);return[c[0],c[1]-lift-F*.5*zs,md.L*k*s,LT]}
// ---- sky: time of day and weather ----
let wx={ok:false},flash=0,clk=0;
let VDOT=[],VSH=[];const GLOW={};for(const [k,c] of[['w','255,246,214'],['r','255,70,50'],['g','80,255,120'],['y','255,196,60']])GLOW[k]=tex(32,(g,n)=>{const gr=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);gr.addColorStop(0,`rgba(${c},1)`);gr.addColorStop(.35,`rgba(${c},.35)`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(0,0,n,n)});
const PUFF=tex(64,(g,n)=>{const gr=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.55,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,n,n)}),
 PUFFD=tex(64,(g,n)=>{const gr=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);gr.addColorStop(0,'rgba(8,12,10,1)');gr.addColorStop(.6,'rgba(8,12,10,.7)');gr.addColorStop(1,'rgba(8,12,10,0)');g.fillStyle=gr;g.fillRect(0,0,n,n)});
const CLOUDS=[];{let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<64;i++){const x=(r()-.5)*40000,y=(r()-.5)*40000,ps=[];const nk=7+Math.floor(r()*5),sc=.8+r()*.7;for(let k=0;k<nk;k++){const ox=(r()-.5)*2800*sc,oy=(r()-.5)*1100*sc;ps.push([ox,oy,(380+r()*700)*sc*(1.15-Math.abs(ox)/(1400*sc)*.45)])}CLOUDS.push({x,y,ps})}}
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const NIGHT=[66,78,128],TWI=[166,134,176],GOLD=[255,214,172],DAY=[255,255,250];
function sunTimes(){if(wx.sr)return[wx.sr,wx.ss];const n=new Date(),d0=Date.UTC(n.getUTCFullYear(),0,0),doy=(n-d0)/864e5,de=23.44*Math.sin(2*Math.PI*(284+doy)/365)*Math.PI/180,la=37.46*Math.PI/180,ha=Math.acos(-Math.tan(la)*Math.tan(de))*180/Math.PI/15,noon=12+(135-126.44)/15;return[noon-ha,noon+ha]}
function kstHour(){const v=$('selT').value;if(v!=='auto')return+v;const d=new Date();return(d.getUTCHours()+9)%24+d.getUTCMinutes()/60+d.getUTCSeconds()/3600}
function skyTint(h){const [sr,ss]=sunTimes(),k=[[sr-1.2,NIGHT],[sr-.35,TWI],[sr+.45,GOLD],[sr+1.4,DAY],[ss-1.4,DAY],[ss-.45,GOLD],[ss+.35,TWI],[ss+1.2,NIGHT]];
 if(h<=k[0][0]||h>=k[7][0])return NIGHT;for(let i=0;i<7;i++)if(h<k[i+1][0])return lerp(k[i][1],k[i+1][1],(h-k[i][0])/(k[i+1][0]-k[i][0]));return DAY}
function dayName(h){const [sr,ss]=sunTimes();return h<sr-1.2||h>ss+1.2?'밤':h<sr+.5?'새벽':h>ss-.6?(h>ss+.35?'초저녁':'노을'):h<11?'아침':h<15?'한낮':'오후'}
const PRESET={clear:{cloud:5},cloudy:{cloud:45},overcast:{cloud:95},rain:{cloud:100,rain:1},storm:{cloud:100,rain:2,storm:1},snow:{cloud:90,snow:1},fog:{cloud:60,vis:500}};
function wxKind(c){return c>=95?'storm':c>=85?'snow':c>=80?'rain':c>=71?'snow':c>=51?'rain':c>=45?'fog':c===3?'overcast':c===2?'cloudy':'clear'}
const WXN={0:'맑음',1:'대체로 맑음',2:'구름 조금',3:'흐림',45:'안개',48:'서리 안개',51:'약한 이슬비',53:'이슬비',55:'강한 이슬비',56:'어는 이슬비',57:'어는 이슬비',61:'약한 비',63:'비',65:'강한 비',66:'어는 비',67:'어는 비',71:'약한 눈',73:'눈',75:'강한 눈',77:'싸락눈',80:'약한 소나기',81:'소나기',82:'강한 소나기',85:'눈 소나기',86:'강한 눈 소나기',95:'뇌우',96:'우박 동반 뇌우',99:'우박 동반 뇌우'};
function eff(){const s=$('selW').value,w=wx.ok?wx:{wind:15,wdir:315};if(s!=='auto')return{...PRESET[s],wind:w.wind??15,wdir:w.wdir??315};if(!wx.ok)return{cloud:0,wind:15,wdir:315};
 const k=wxKind(wx.code),amt=[65,82,75,86,99].includes(wx.code)?1.7:[51,53,61,71,80,85].includes(wx.code)?.55:1;return{cloud:wx.cloud,vis:wx.vis,rain:k==='rain'||k==='storm'?amt:0,snow:k==='snow'?amt:0,storm:k==='storm'?1:0,wind:wx.wind,wdir:wx.wdir}}
const dirName=d=>['북','북동','동','남동','남','남서','서','북서'][Math.round(d/45)%8]+'풍';
async function getWx(){try{const j=await getJSON('https://api.open-meteo.com/v1/forecast?latitude=37.46&longitude=126.44&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,visibility,pressure_msl&daily=sunrise,sunset&timezone=Asia%2FSeoul&forecast_days=1');
 const cu=j.current,hh=s=>{const t=String(s).slice(11,16).split(':');return+t[0]+t[1]/60};wx={ok:true,code:cu.weather_code,temp:cu.temperature_2m,cloud:cu.cloud_cover,wind:cu.wind_speed_10m,wdir:cu.wind_direction_10m,vis:cu.visibility,qnh:cu.pressure_msl,sr:hh(j.daily.sunrise[0]),ss:hh(j.daily.sunset[0])}}
 catch(e){wx={ok:false}}wxUI()}
function wxUI(){const m=$('selW').value!=='auto';if(wx.ok){$('wxT').textContent=Math.round(wx.temp)+'°C';$('wxTxt').textContent=(WXN[wx.code]||'날씨')+' · '+dirName(wx.wdir)+' '+Math.round(wx.wind)+'km/h';$('wxPill').classList.add('live');$('wxSt').textContent=m?'날씨 미리보기 중':'실시간 날씨'}
 else{$('wxT').textContent='--°C';$('wxTxt').textContent='날씨 데이터 없음';$('wxPill').classList.remove('live');$('wxSt').textContent=m?'날씨 미리보기 중':'날씨 직접 선택'}}
const ft=s=>{const h=Math.floor(s),m=Math.round((s-h)*60);return String(h).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
// ---- per-frame composite ----
let hits=[],BLAB=[],LABR=[];
function render(){if(!W||!M)return;P3T=0;const S=view.s,E=eff(),h=kstHour(),tint=skyTint(h),nightF=Math.max(0,Math.min(1,(205-tint[1])/120)),nt=nightF>.04,t=clk,g=cx,now=performance.now(),m=mat(view,W,H);
 let need=dirty;const mov=pts.size>0||Math.abs(view.ts/view.s-1)>.02||Math.hypot(view.tx-view.x,view.ty-view.y)*S>2;if(mov)lastMove=now;const rest=now-lastMove>140;STLOOSE=!rest;stampSweep();
 if(bv){const kk=S/bv.s,c=pj(m,bv.x,-bv.y),ox=Math.abs(c[0]-W/2),oy=Math.abs(c[1]-H/2),lim=(MARGIN-1)/2;
  if(bv.snow!==!!E.snow||(rest?Math.abs(kk-1)>.012||ox>W*lim*.4||oy>H*lim*.4:kk>1.75||kk<1/MARGIN+.06||ox>W*lim*.96||oy>H*lim*.96))need=true}
 if(bv&&bv.nt!==nt)need=true;
 if(!BG&&need&&(!bv||now-lastBase>(rest?30:220))){dirty=false;BG=renderBaseG({x:view.x,y:view.y,s:view.s},E,nt)}
 // the base in the making gets a few milliseconds of drawing per frame (all of it at once only for the very first picture)
 // (drawing a pixel of the back canvas after each step makes the browser carry out the step now, so the time measured is the real one)
 if(BG){const t0=performance.now(),lim=bv?BGMS:1e9;let r;try{do{r=BG.next();if(!r.done&&bv){fx.drawImage(bc2,0,0,1,1,0,0,1,1);if(nt)fx.drawImage(lc2,0,0,1,1,0,0,1,1)}}while(!r.done&&performance.now()-t0<lim)}catch(e){BG=null;throw e}if(r.done)BG=null}
 g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle=K.cloud;g.fillRect(0,0,W,H);
 const kk=S/bv.s,bc0=pj(m,bv.x,-bv.y),bw=bc.width/DPR*kk,bh=bc.height/DPR*kk,bX=bc0[0]-bw/2,bY=bc0[1]-bh/2;g.imageSmoothingEnabled=true;g.drawImage(bc,bX,bY,bw,bh);
 // trails that fade toward the tail
 const list=[...planes.values()];
 g.lineCap='round';for(const p of list){const tl=p.trail;if(tl.length<2)continue;const pts2=tl.map(q=>{const c=pj(m,q[0],-q[1]);return[c[0],c[1]-q[2]*.3048*HF*S]}),c=pj(m,p.x,-p.y);pts2.push([c[0],c[1]-(p.alt||0)*.3048*HF*S]);const n=pts2.length,col=p.id===sel?'255,92,72':{arr:'255,170,92',dep:'140,190,235',taxi:'232,220,180',cru:'190,190,180'}[p.ph]||'245,240,222';
  for(let i=1;i<n;i++){g.strokeStyle=`rgba(${col},${Math.pow(i/n,1.6)*.75})`;g.lineWidth=(p.id===sel?1.6:1)+1.7*i/n;g.beginPath();g.moveTo(pts2[i-1][0],pts2[i-1][1]);g.lineTo(pts2[i][0],pts2[i][1]);g.stroke()}}
 // ground traffic interleaved with the buildings in front of it, then aircraft in the air
 hits=[];const ground=[],air=[];for(const p of list){const c=pj(m,p.x,-p.y),lf=Math.max(0,(p.alt||0)*.3048*HF*S),pr=Math.max(200,90*S);if(c[0]<-pr||c[0]>W+pr||c[1]-lf<-pr*2||c[1]>H+lf+pr*1.5)continue;(p.alt>200?air:ground).push(p)}
 const GD=new Map(gates.map(q=>[q.id,q])),pdp=p=>{const q=p.ph==='park'&&p.gate!=null?GD.get(p.gate):null;return q&&q.dpo!=null?q.dpo:depth(p.x,-p.y)},items=ground.filter(p=>p.id!==sel).map(p=>({dp:pdp(p),p})),occP=ground.map(p=>[p.x,-p.y,pdp(p),64,p]);VDOT=[];VSH=[];
 if(S>.04&&VEH.length){const big=S>.2,GA=big?ground.map(p=>{const a=acOf(p);a.k=Math.max(1,11/(a.md.L*S));a.dp=pdp(p);a.R2=(a.R*a.k+26)**2;return a}):null;
  for(const c of VEH){if(c.l.tun||c.q>Q.veh)continue;const q=vpos(c);if(q[0]*q[0]+q[1]*q[1]>3.8e8)continue;
   // out of sight under or behind a building (see vehHide)
   if(c.l.hid&&q[4]<2){const f=c.l.hid[(c.s/HS+.5)|0];if(f&&f&(c.dir*(c.loff<0?-1:1)>0?1:2)*(big?4:1))continue}
   const sc=pj(m,q[0]+UP[0]*q[4],q[1]+UP[1]*q[4]);if(sc[0]<-30||sc[0]>W+30||sc[1]<-30||sc[1]>H+30)continue;q.push(c);
   if(!big){VDOT.push([sc[0],sc[1],c.col,q[2],q[3],c]);continue}let dp=depth(q[0],q[1]);if(c.l.dk)dp=Math.max(dp,c.l.dk.dp+.001);else if(q[4]>2&&c.l.cls==='m')dp=1e12;
   // a vehicle under an aircraft, or behind it as the camera sees it, is drawn before the aircraft whatever its own depth
   if(q[4]<2)for(const a of GA){const ex=q[0]-a.x,ey=q[1]-a.y;if(ex*ex+ey*ey<a.R2&&dp>a.dp&&underAc(a,q[0],q[1])){dp=a.dp-1e-4;break}}
   items.push({dp,v:q});VSH.push(q);if(q[4]<2)occP.push([q[0],q[1],dp,9])}}
 if(S>.22)for(const q of gates){if(q.rem)continue;const c=pj(m,q.x,-q.y);if(c[0]<-120||c[0]>W+120||c[1]<-120||c[1]>H+120)continue;const pp=q.occ&&planes.get(q.occ),a_=q.hdg*Math.PI/180,back=pp&&pp.ph==='park'&&Math.cos(a_)*SB-Math.sin(a_)*CB<0,dp=back?(q.dpo!=null?q.dpo:depth(pp.x,-pp.y))-.0005:q.dpo!=null?q.dpo+.001:depth(q.x,-q.y)+3;items.push({dp,j:q});occP.push([q.gx,-q.gy,dp,30,q])}
 // the buildings in front of each of them, to be put back over it: found in the grid cells its reach touches, and remembered
 // for whatever has not moved since the last frame (parked aircraft, jet bridges)
 if(S>.12){const occ=new Set(),G=M.grid;for(const [x,y,dp,R,o] of occP){let L=o&&o._oc;if(!L||L.x!==x||L.y!==y||L.dp!==dp){L=[];L.x=x;L.y=y;L.dp=dp;if(o)o._oc=L;
    for(let gx=Math.floor((x-R)/250),g1=Math.floor((x+R)/250);gx<=g1;gx++)for(let gy=Math.floor((y-R)/250),g2=Math.floor((y+R)/250);gy<=g2;gy++){const cell=G.get(gx*4096+gy);if(!cell)continue;for(const b of cell)if(b.dp>dp&&b.bx0<x+R&&b.bx1>x-R&&b.by0<y+R&&b.by1>y-R&&!L.includes(b))L.push(b)}}
   for(const b of L){occ.add(b);if(b.ovr)for(const o of b.ovr)occ.add(o)}}for(const b of occ)items.push({dp:b.dp,b})}
 items.sort((a,b)=>a.dp-b.dp);const lw=1/S*.9;
 if(VDOT.length){const r=S>.1?1.6:1.2;for(const [X,Y,col] of VDOT){g.fillStyle=col;g.fillRect(X-r/2,Y-r/2,r,r)}}
 if(BPV!==bv||!BPAT){BPAT=g.createPattern(bc,'no-repeat');BPV=bv}
 BPAT.setTransform(new DOMMatrix([DPR*m[0],DPR*m[1],DPR*m[2],DPR*m[3],DPR*m[4],DPR*m[5]]).inverse().multiply(new DOMMatrix([kk,0,0,kk,DPR*bX,DPR*bY])));
 for(const it of items){if(it.p)hits.push([it.p,...drawPlane(g,m,it.p,it.p.id===sel)]);else if(it.v)putVeh(g,m,it.v,S);else if(it.j)putJB(g,m,it.j,S);else{g.fillStyle=BPAT;restoreB(g,m,it.b,E,S,lw)}}
 {const sp=ground.find(p=>p.id===sel);if(sp)hits.push([sp,...drawPlane(g,m,sp,true)])}air.sort((a,b)=>a.alt-b.alt);for(const p of air)hits.push([p,...drawPlane(g,m,p,p.id===sel)]);
 g.setTransform(DPR,0,0,DPR,0,0);
 // weather clouds with shadows on the ground
 const cover=(E.cloud||0)/100,n=Math.round(CLOUDS.length*cover);if(n){const sp=(E.wind||10)/3.6*6*t,to=((E.wdir||0)+180)*Math.PI/180,dx=Math.sin(to)*sp,dy=Math.cos(to)*sp,wrap=v=>((v+20000)%40000+40000)%40000-20000,lift=2200*HF*S;
  const zf=Math.max(0,Math.min(1,(.55-S)/.2));if(zf>0)weatherClouds(g,m,n,dx,dy,lift,S,cover,nightF,zf);}
 // light of the hour and weather
 const dim=E.storm?.62:E.rain?.76:cover>.85?.86:1,tc=tint.map(v=>Math.round(v*dim));g.globalCompositeOperation='multiply';
 if(nightF>.08){const q=1/LMQ,tw=Math.ceil(W*q),th=Math.ceil(H*q),c=tmx;if(tmc.width!==tw||tmc.height!==th){tmc.width=tw;tmc.height=th}c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle=`rgb(${tc})`;c.fillRect(0,0,tw,th);
  c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=true;c.globalAlpha=Math.min(1,nightF*1.05)*dim;c.drawImage(mc,bX*q,bY*q,bw*q,bh*q);
  // an aircraft moving on the ground lights the pavement around it (taxi, wing and logo lights)
  for(const [p,X,Y,len] of hits){if(p.ph==='park'||p.alt>200)continue;const rx=Math.max(len*1.05,14)*q,ry=rx*KC;c.globalAlpha=nightF*.4*dim;c.drawImage(FLOODA,X*q-rx,Y*q-ry,rx*2,ry*2)}
  c.globalAlpha=1;g.imageSmoothingEnabled=true;g.drawImage(tmc,0,0,tw*LMQ,th*LMQ)}
 else{g.fillStyle=`rgb(${tc})`;g.fillRect(0,0,W,H)}g.globalCompositeOperation='source-over';
 const fog=E.vis!=null&&E.vis<8000?Math.min(.72,(8000-E.vis)/8000*.78):0;if(fog){g.fillStyle=`rgba(${tc.map(v=>Math.round(v*.85))},${fog})`;g.fillRect(0,0,W,H)}
 g.globalCompositeOperation='lighter';
 if(nightF>.08){g.globalAlpha=nightF*.72;g.drawImage(lc,bX,bY,bw,bh);g.globalAlpha=1}
 // aircraft in the air stay readable at night: their own picture added faintly, as if lit by the moon and their logo lights
 if(nightF>.1){g.globalAlpha=nightF*.32;for(const [p] of hits)if(p._dr&&p.alt>200)g.drawImage(...p._dr);g.globalAlpha=1}
 const glow=(X,Y,R,col,a)=>{if(a<=0||R<.5)return;g.globalAlpha=a;g.drawImage(GLOW[col],X-R,Y-R,R*2,R*2)},dot2=(P,r,col,a)=>{g.globalAlpha=a;g.fillStyle=col;g.fillRect(P[0]-r/2,P[1]-r/2,r,r)};
 for(const [p,X,Y,len,LT] of hits){if(!LT)continue;const r=Math.max(1.3,Math.min(3,len*.035)),A=Math.max(nightF,.35),moving=p.ph!=='park',runway=moving&&p.ph!=='taxi';
  dot2(LT.port,r,'#ff3a2a',A);dot2(LT.stbd,r,'#3aff6a',A);dot2(LT.tail,r*.8,'#fff8e8',A*.9);
  if(nightF>.1){glow(LT.port[0],LT.port[1],r*4,'r',nightF*.5);glow(LT.stbd[0],LT.stbd[1],r*4,'g',nightF*.5)}
  if(moving){const ph=(t*1.1+p.x*.0007)%1;if(ph<.14){dot2(LT.bcn,r,'#ff4030',1);dot2(LT.bcn2,r,'#ff4030',.8);if(nightF>.1)glow(LT.bcn[0],LT.bcn[1],r*5,'r',nightF*.6)}}
  if(runway){const ph=(t*1.3+p.y*.0009)%1;if(ph<.06||(ph>.14&&ph<.18)){dot2(LT.port,r*1.6,'#ffffff',1);dot2(LT.stbd,r*1.6,'#ffffff',1);dot2(LT.tail,r*1.2,'#ffffff',.9);if(nightF>.1){glow(LT.port[0],LT.port[1],r*7,'w',nightF*.7);glow(LT.stbd[0],LT.stbd[1],r*7,'w',nightF*.7)}}}
  // landing and taxi lights: a glow at each lamp, a beam fanning out ahead of the nose, and near the ground the pool it lights
  if(nightF>.15&&moving&&p.ph!=='cru'&&(p.ph==='taxi'||p.alt<10000)){const d=LT.dir,tx=p.ph==='taxi',K2=tx?.5:1;for(const q of LT.land)glow(q[0],q[1],r*4*K2,'w',nightF);
   if(p.alt<3000||tx){const Lb=len*(tx?1.1:2.1),w=Lb*.19,x0=(LT.land[0][0]+LT.land[1][0])/2,y0=(LT.land[0][1]+LT.land[1][1])/2,x1=x0+d[0]*Lb,y1=y0+d[1]*Lb,gr=g.createLinearGradient(x0,y0,x1,y1),a=nightF*(tx?.09:.13);
    gr.addColorStop(0,`rgba(255,246,214,${a})`);gr.addColorStop(.45,`rgba(255,246,214,${a*.3})`);gr.addColorStop(1,'rgba(255,246,214,0)');g.globalAlpha=1;g.fillStyle=gr;
    for(const f of[1.5,.8,.4]){const v=w*f;g.beginPath();g.moveTo(x0-d[2]*v*.1,y0-d[3]*v*.1);g.lineTo(x1-d[2]*v,y1-d[3]*v);g.lineTo(x1+d[2]*v,y1+d[3]*v);g.lineTo(x0+d[2]*v*.1,y0+d[3]*v*.1);g.closePath();g.fill()}
    if(tx||p.alt<250){const R=len*(tx?.4:.62);glow(x0+d[0]*Lb*.62,y0+d[1]*Lb*.62,R,'w',nightF*.4*K2)}}}}
 // sequenced flashing lights on every approach: one strobe runs from 900 m out towards the threshold, twice a second
 if(S>.025){const A=Math.max(nightF,.6),gr=Math.max(4,S*36);for(const r of RW){const dx=(r.b[0]-r.a[0])/r.L,dy=-(r.b[1]-r.a[1])/r.L;
  for(const [ox,oy,sg,ph] of[[r.a[0],-r.a[1],-1,0],[r.b[0],-r.b[1],1,.21]]){const n=21,k=Math.floor((((t+ph+r.L*.0001)%.5)/.5)*n);
   for(const j of[k,k-1,k-2]){if(j<0)continue;const d=900-j*30,P=pj(m,ox+dx*sg*d,oy+dy*sg*d);if(P[0]<-30||P[0]>W+30||P[1]<-30||P[1]>H+30)continue;const a=A*(j===k?1:j===k-1?.45:.18);
    glow(P[0],P[1],gr*(j===k?1:.7),'w',a*(.45+nightF*.55));dot2(P,j===k?2.8:2,'#ffffff',a)}}}}
 // runway guard lights at every holding position: two yellow lamps either side of the taxiway flashing in turn; red stop bars by night
 if(S>.22){const A=Math.max(nightF,.7);for(const h of M.hold){const x=h[0],y=-h[1],c=h[2],sn=h[3],P=(lx,ly)=>pj(m,x+c*lx+sn*ly,y-sn*lx+c*ly),C=P(0,0);if(C[0]<-60||C[0]>W+60||C[1]<-60||C[1]>H+60)continue;
   const on=Math.floor(t*2.2+((x*7+y*3)%10)*.1)%2?1:-1;for(const sg of[-1,1]){const Q=P(-5.5,sg*20.5);if(sg===on){glow(Q[0],Q[1],Math.max(3,S*14),'y',A*.7);dot2(Q,2.2,'#ffcf3a',A)}else dot2(Q,1.6,'#6b5a2a',.5)}
   if(nightF>.1)for(let ly=-15;ly<=15;ly+=3){const Q=P(-6.5,ly);glow(Q[0],Q[1],Math.max(2.2,S*3.2),'r',nightF*.55);dot2(Q,1.5,'#ff3a2a',nightF*.95)}}}
 g.globalAlpha=1;
 if(nightF>.15){g.globalAlpha=nightF;if(VSH.length){for(const q of VSH){const [x,y,dx,dy,z,c]=q,d=VT[c.ty]||VT.car,hl=d[0]/2,hw=d[1]*.36,zz=z+d[2]*.45,R=Math.max(1,S*1.15);
   for(const sg of[-1,1]){const f=pj(m,x+dx*hl-dy*hw*sg+UP[0]*zz,y+dy*hl+dx*hw*sg+UP[1]*zz),b2=pj(m,x-dx*hl-dy*hw*sg+UP[0]*zz,y-dy*hl+dx*hw*sg+UP[1]*zz);
    g.fillStyle='#fff6d8';g.fillRect(f[0]-R/2,f[1]-R/2,R,R);g.fillStyle='#ff3826';g.fillRect(b2[0]-R/2,b2[1]-R/2,R,R)}
   const fx=pj(m,x+dx*(hl+10)+UP[0]*z,y+dy*(hl+10)+UP[1]*z);glow(fx[0],fx[1],Math.max(2.4,S*8.5),'w',nightF*.34);g.globalAlpha=nightF;
   const bx=pj(m,x-dx*(hl+2)+UP[0]*zz,y-dy*(hl+2)+UP[1]*zz);glow(bx[0],bx[1],Math.max(1.6,S*3.4),'r',nightF*.3);g.globalAlpha=nightF;
   if(c.l.cls==='s'&&(t*2+x*.01)%1<.3){const tp=pj(m,x+UP[0]*(z+d[2]+.3),y+UP[1]*(z+d[2]+.3));g.fillStyle='#ffb020';g.fillRect(tp[0]-R/2,tp[1]-R/2,R,R)}}}
  for(const [X,Y,col,dx,dy,c] of VDOT){let sx=dx*CB+dy*SB,sy=KC*(-dx*SB+dy*CB);const sl=Math.hypot(sx,sy)||1;sx/=sl;sy/=sl;
   g.fillStyle='#fff2c4';g.fillRect(X+sx*1.7-.6,Y+sy*1.7-.6,1.2,1.2);g.fillStyle='#ff4630';g.fillRect(X-sx*1.7-.6,Y-sy*1.7-.6,1.2,1.2)}}
 g.globalAlpha=1;g.globalCompositeOperation='source-over';
 // precipitation
 const want=Math.round((E.rain?240*E.rain:E.snow?190*E.snow:0)*W*H/700000*Q.wx);while(parts.length<want)parts.push({x:Math.random()*W,y:Math.random()*H,z:.5+Math.random()*.8});if(parts.length>want)parts.length=want;
 if(want){const to=((E.wdir||0)+180)*Math.PI/180,wdx=Math.sin(to)*(E.wind||10)/12;if(E.rain){g.strokeStyle='rgba(190,205,214,.5)';g.lineWidth=1.2;g.beginPath();for(const q of parts){g.moveTo(q.x,q.y);g.lineTo(q.x+wdx*q.z*2.2,q.y+9+q.z*9)}g.stroke()}else{g.fillStyle='rgba(244,247,249,.9)';for(const q of parts){const s2=q.z>1?3:2;g.fillRect(q.x,q.y,s2,s2)}}}
 if(flash>0){g.fillStyle=`rgba(230,235,255,${flash})`;g.fillRect(0,0,W,H)}
 if(Q.grain){g.fillStyle=g.createPattern(TX.grain,'repeat');g.fillRect(0,0,W,H)}
 // labels on top of everything on the ground; one that would overlap a label already placed is left out
 {const RS=[],fits=(X,Y,w)=>{const r=[X-w/2-5,Y-12,X+w/2+5,Y+4];for(const q of RS)if(r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1])return false;RS.push(r);return true};
  if(S>.18&&TXT.floor)for(const [x,y,z,t] of M.flabels||[]){const dep=t[0]==='출',zz=dep?z+6:0,[X,Y]=pj(m,x+UP[0]*zz,y+UP[1]*zz),Y2=Y+(dep?-6:14);g.font='11px Galmuri11,sans-serif';if(fits(X,Y2,g.measureText(t).width))txt(g,t,X,Y2,dep?'#ffd28a':'#bfe3ff','center','11px Galmuri11,sans-serif')}
  for(const [x,y,t,col,al,font,dy,lc] of BLAB){if(!TXT[lc])continue;const [X,Y]=pj(m,x,y);if(X<-80||X>W+80||Y<-30||Y>H+30)continue;g.font=font||'12px Galmuri11,sans-serif';const tw=g.measureText(t).width;if(fits(X,Y+dy,tw)){if(lc==='bld'||lc==='gate'){g.fillStyle='rgba(14,15,12,.58)';g.fillRect(Math.round(X-tw/2-4),Math.round(Y+dy-11),Math.round(tw+8),15)}txt(g,t,X,Y+dy,col,al,font)}}LABR=RS}
 g.font='11px GalmuriMono11,monospace';g.textAlign='left';
 {const placed=[...LABR],ordered=[...hits].sort((a,b)=>(b[0].id===sel)-(a[0].id===sel)||(b[0].id===hoverId)-(a[0].id===hoverId));
 for(const [p,X,Y,len] of ordered){if(p.id===sel||p.id===hoverId||(TXT.ac&&p.ph!=='park'&&(p.ph!=='taxi'||S>.25))){const on=p.id===sel,L=[p.cs];if(p.org&&p.dst&&(on||S>.045))L.push(p.org+'>'+p.dst);if(p.alt>200&&(S>.05||on))L.push(Math.round(p.alt/100)*100+'ft'+(on&&p.gs?' · '+p.gs+'kt':''));else if(on&&p.gate)L.push('게이트 '+p.gate);
   const w=Math.ceil(Math.max(...L.map(t=>g.measureText(t).width)))+10,h=L.length*11+5;let x=Math.round(X+len*.5+9);if(x+w>W-6)x=Math.round(X-len*.5-9-w);const y=Math.max(42,Math.min(H-h-6,Math.round(Y-h/2-4)));
   if(!on&&p.id!==hoverId&&placed.some(r=>x<r[2]&&x+w>r[0]&&y<r[3]&&y+h>r[1]))continue;placed.push([x,y,x+w,y+h]);
   g.strokeStyle='rgba(12,13,10,.75)';g.lineWidth=1;g.beginPath();g.moveTo(X+(x>X?len*.3:-len*.3),Y);g.lineTo(x>X?x:x+w,y+h/2);g.stroke();
   g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+2,y+2,w,h);g.fillStyle=on?'rgba(43,18,14,.94)':'rgba(14,15,12,.86)';g.fillRect(x,y,w,h);g.strokeStyle=on?'#d23a2c':'rgba(0,0,0,.8)';g.strokeRect(x+.5,y+.5,w-1,h-1);g.fillStyle=on?'#ff6a55':TAGC[p.ph]||'#a9a38d';g.fillRect(x,y,3,h);L.forEach((t,i)=>{g.fillStyle=i?(i===1?'#ffd28a':'#b7b09a'):on?'#ffb0a2':'#f0ead4';g.fillText(t,x+6,y+11+i*11-1)})}}}
 drawScale(S);drawMini(m)}
// map scale just above the minimap: a black-and-white bar of a round distance (40-110 px) and the ratio 1:N (CSS px taken as 0.2646 mm)
function drawScale(S){if(!mini.clientWidth)return;const g=cx;g.setTransform(DPR,0,0,DPR,0,0);const mpp=1/S;let L=5;for(const v of[5,10,20,25,50,100,200,250,500,1000,2000,2500,5000,10000])if(v/mpp<=110)L=v;
 const bw=Math.round(L/mpp),f=n=>n>=1000?(n/1000)+' km':n+' m',N=3780/S,k=Math.pow(10,Math.floor(Math.log10(N))-1),rt='1:'+(Math.round(N/k)*k).toLocaleString('en-US');g.font='11px GalmuriMono11,monospace';
 const end=f(L),ew=Math.ceil(g.measureText(end).width),rw=Math.ceil(g.measureText(rt).width),w=Math.max(bw+ew/2+16,rw+16),h=34,r=W-8,y=mini.offsetTop-6,x=r-w;
 g.fillStyle='rgba(14,15,12,.84)';g.fillRect(x,y-h,w,h);g.strokeStyle='#000';g.lineWidth=1;g.strokeRect(x+.5,y-h+.5,w-1,h-1);
 const bx=x+8,by=y-10;g.fillStyle='#000';g.fillRect(bx-1,by-1,bw+2,6);for(let q=0;q<4;q++){g.fillStyle=q%2?'#141512':'#ddd6c1';g.fillRect(bx+Math.round(bw*q/4),by,Math.round(bw*(q+1)/4)-Math.round(bw*q/4),4)}
 g.fillStyle='#ddd6c1';g.textAlign='left';g.fillText('0',bx-2,by-3);g.textAlign='right';g.fillText(end,Math.min(r-4,bx+bw+ew/2),by-3);
 g.fillStyle='#ffd28a';g.textAlign='right';g.fillText(rt,r-6,y-h+12);g.textAlign='left'}
const TAGC={arr:'#e08a3c',dep:'#79a6cf',taxi:'#a9a38d',cru:'#7c7868'};
// ---- minimap: the whole 20 km circle, aircraft as dots, the current view as a frame ----
const mini=$('mini'),mg=mini.getContext('2d'),mb=document.createElement('canvas'),MS=132,miniMat=()=>mat({x:0,y:0,s:MS/(2*(R0+500))},MS,MS);
function miniBase(){mb.width=mb.height=MS;const g=mb.getContext('2d'),m=miniMat();g.clearRect(0,0,MS,MS);setM(g,m,1);g.save();g.beginPath();g.arc(0,0,R0,0,7);g.clip();g.fillStyle=K.sea;g.fillRect(-R0,-R0,2*R0,2*R0);
 g.fillStyle='#7d8463';for(const f of M.land)g.fill(f.p,'evenodd');g.fillStyle='#4f6640';for(const f of M.forest||[])if(f.sz>600)g.fill(f.p,'evenodd');g.fillStyle='#93a070';for(const f of M.area)g.fill(f.p,'evenodd');g.fillStyle='#b9b7ab';for(const f of M.apron)g.fill(f.p,'evenodd');
 g.lineCap='butt';g.strokeStyle='#3d3d3b';g.lineWidth=170;for(const f of M.road.m||[])g.stroke(f.p);g.strokeStyle='#f1ecdc';g.lineWidth=230;for(const r of RW)g.stroke(r.p);g.restore();
 g.strokeStyle='#000';g.lineWidth=420;g.beginPath();g.arc(0,0,R0+100,0,7);g.stroke();g.strokeStyle='#5d5e54';g.lineWidth=150;g.stroke()}
function drawMini(m){if(!mini.clientWidth)return;if(!mb.ok){miniBase();mb.ok=1}const g=mg,mm=miniMat();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,MS,MS);g.drawImage(mb,0,0);
 const c=[[0,0],[W,0],[W,H],[0,H]].map(([x,y])=>{const q=unpj(m,x,y);return pj(mm,q[0],q[1])});g.fillStyle='rgba(255,210,138,.16)';g.strokeStyle='#ffd28a';g.lineWidth=1.6;g.beginPath();c.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill();g.stroke();
 for(const p of planes.values()){if(p.ph==='park'&&p.id!==sel)continue;const q=pj(mm,p.x,-p.y),on=p.id===sel;g.fillStyle=on?'#ff5a48':TAGC[p.ph]||'#ddd6c1';const r=on?5:2.4;g.fillRect(Math.round(q[0]-r/2),Math.round(q[1]-r/2),r,r);if(on){g.strokeStyle='#fff3d6';g.lineWidth=1;g.beginPath();g.arc(q[0],q[1],6+(reduce?0:Math.sin(clk*3.2)*1.2),0,7);g.stroke()}}
 // north arrow
 const nl=Math.hypot(mm[2],mm[3]),nx=-mm[2]/nl,ny=-mm[3]/nl,ox=14,oy=MS-14;g.strokeStyle='#ddd6c1';g.fillStyle='#ddd6c1';g.lineWidth=1;g.beginPath();g.moveTo(ox-nx*7,oy-ny*7);g.lineTo(ox+nx*7,oy+ny*7);g.stroke();g.beginPath();g.moveTo(ox+nx*9,oy+ny*9);g.lineTo(ox+nx*4-ny*3,oy+ny*4+nx*3);g.lineTo(ox+nx*4+ny*3,oy+ny*4-nx*3);g.fill();g.fillStyle='rgba(14,15,12,.72)';g.fillRect(ox+nx*14-6,oy+ny*14-6,12,12);g.fillStyle='#ffd28a';g.font='700 9px GalmuriMono11,monospace';g.textAlign='center';g.fillText('N',ox+nx*14,oy+ny*14+3)}
function tick(dt){clk+=dt;const E=eff();
 if(parts.length&&!reduce){const to=((E.wdir||0)+180)*Math.PI/180,wdx=Math.sin(to)*(E.wind||10)/12;for(const q of parts){if(E.rain){q.y+=dt*560*q.z;q.x+=dt*wdx*60*q.z}else{q.y+=dt*52*q.z;q.x+=dt*(wdx*15+Math.sin(clk*1.5+q.z*20)*18)}if(q.y>H){q.y-=H+20;q.x=Math.random()*W}q.x=(q.x+W)%W}}
 flash=Math.max(0,flash-dt*2.2);if(E.storm&&!reduce&&Math.random()<dt*.07)flash=.55}
// ---- 3D aircraft: a low-poly mesh per type built from TY, drawn by a small z-buffer rasterizer into cached sprites ----
let P3D=true,P3T=0;const P3M={},P3C=new Map(),P3X=new Map();
const naca=s=>5*(.2969*Math.sqrt(s)-.126*s-.3516*s*s+.2843*s*s*s-.1036*s*s*s*s);
function p3mesh(k){if(P3M[k])return P3M[k];
 const [L,S,F,sw,rc,tc,wy,en,el,ew,hs,fh,hump,tip]=TY[k],md=MODEL[k],n=-L/2,tn=Math.tan(sw*Math.PI/180),semi=S/2,y0=n+wy*L,big=L>55,a38=k==='A388';
 const R=F/2,HH=a38?1.2:1.05,gh=F*(big?.34:.3),zc0=gh+R*HH,nl=F*1.75,ts=L/2-.27*L,P=[],T=[];
 const grid=(rows,wrap,mat)=>{const b=P.length/3,nr=rows.length,nc=rows[0].length;for(const r of rows)for(const q of r)P.push(q[0],q[1],q[2]);const cc=wrap?nc:nc-1;
  for(let i=0;i<nr-1;i++)for(let j=0;j<cc;j++){const j2=(j+1)%nc,a=b+i*nc+j,c=b+i*nc+j2,d=b+(i+1)*nc+j2,e=b+(i+1)*nc+j;T.push(a,c,d,mat,a,d,e,mat)}return b};
 const fan=(ring,ctr,mat)=>{const b=P.length/3;P.push(...ctr);const r0=P.length/3;for(const q of ring)P.push(...q);for(let j=0;j<ring.length;j++)T.push(b,r0+j,r0+(j+1)%ring.length,mat)};
 const box=(x0,x1,y0_,y1,z0,z1,mat)=>{const c=[[x0,y0_,z0],[x1,y0_,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0_,z1],[x1,y0_,z1],[x1,y1,z1],[x0,y1,z1]];for(const f of[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]])grid([[c[f[0]],c[f[1]]],[c[f[3]],c[f[2]]]],false,mat)};
 // fuselage: rings along the body; nose and tail taper, tail cone sweeps up, 747 hump, A380 double deck
 const prof=y=>{let r=R,zc=zc0;if(y<n+nl){const u=Math.max(0,(y-n)/nl);r=R*Math.pow(1-Math.pow(1-u,2.2),.5);zc=zc0-R*.25*Math.pow(1-u,2)}
  else if(y>ts){const u=(y-ts)/(L/2-ts);r=R*(1-.84*Math.pow(u,1.3));zc=zc0+(R-r)*HH*.86}return[r,zc]};
 const hmp=y=>{if(!hump||a38)return 0;const y1=n+F*.9,y2=n+F*1.2+hump*L*1.05,u=Math.min((y-y1)/(F*1.5),(y2-y)/(F*1.8));return u<=0?0:R*.46*Math.sin(Math.min(1,u)*Math.PI/2)};
 const NS=22,ys=[];for(let i=0;i<=12;i++)ys.push(n+nl*(1-Math.cos(i/12*Math.PI/2)));for(let i=1;i<10;i++)ys.push(n+nl+(ts-n-nl)*i/10);for(let i=0;i<=12;i++)ys.push(ts+(L/2-ts)*i/12);
 const ring=y=>{const [r,zc]=prof(y),e=hmp(y),o=[];for(let j=0;j<NS;j++){const th=j/NS*Math.PI*2,c=Math.cos(th),s=Math.sin(th);o.push([r*s*(1-(c>0?e/R*.18*c:0)),y,zc+r*HH*c+(c>0?e*Math.pow(c,1.4):0)])}return o};
 const rows=ys.map(ring);grid(rows,true,0);{const y=L/2,[r,zc]=prof(y);fan(rows[rows.length-1],[0,y+.2,zc],0)}
 const top=y=>{const [r,zc]=prof(y);return zc+r*HH+hmp(y)};
 // wings: NACA-like sections between root, kink and tip, with dihedral; winglets
 const kx=F/2+.34*(semi-F/2),ck=rc*.6,LE=x=>y0+(x-F/2)*tn,TE=x=>x<kx?y0+rc+(LE(kx)+ck-y0-rc)*(x-F/2)/(kx-F/2):LE(kx)+ck+(LE(semi)+tc-LE(kx)-ck)*(x-kx)/(semi-kx);
 const dih=Math.tan((big?5.5:5)*Math.PI/180),zw0=zc0-R*HH*.6,zw=x=>zw0+Math.max(0,x-F/2)*dih,SC=[0,.02,.06,.13,.22,.33,.46,.6,.74,.87,1];
 const surf=(st,ax,mat)=>{const rs=[];for(const q of st){const ch=Math.hypot(q.te[0]-q.le[0],q.te[1]-q.le[1],q.te[2]-q.le[2]),pt=(s,sg)=>{const h=naca(s)*q.th*ch*sg+(q.cam||0)*ch*4*s*(1-s);return[q.le[0]+(q.te[0]-q.le[0])*s+ax[0]*h,q.le[1]+(q.te[1]-q.le[1])*s+ax[1]*h,q.le[2]+(q.te[2]-q.le[2])*s+ax[2]*h]},r=[];
   for(let i=SC.length-1;i>=0;i--)r.push(pt(SC[i],1));for(let i=1;i<SC.length-1;i++)r.push(pt(SC[i],-1));rs.push(r)}grid(rs,true,mat);const last=rs[rs.length-1],c=last.reduce((a,q)=>[a[0]+q[0]/last.length,a[1]+q[1]/last.length,a[2]+q[2]/last.length],[0,0,0]);fan(last,c,mat);return rs};
 const ws=[F*.36,F/2,kx,(kx+semi)/2,semi*.86,semi],thx=x=>x<=kx?.15-.03*(x-F/2)/(kx-F/2):.12-.025*(x-kx)/(semi-kx);
 for(const sg of[-1,1]){surf(ws.map(x=>({le:[sg*x,LE(x),zw(x)],te:[sg*x,TE(x),zw(x)],th:thx(x),cam:.025})),[0,0,1],1);
  if(md.wh){const x=semi,h=md.wh*(tip==='bw'?1.1:1),lx=sg*(x+h*.24),ly=LE(x)+h*.62;surf([{le:[sg*x,LE(x)+tc*.05,zw(x)],te:[sg*x,LE(x)+tc*.95,zw(x)],th:.1},{le:[lx,ly,zw(x)+h],te:[lx,ly+tc*.42,zw(x)+h],th:.08}],[sg,0,0],9);
   if(tip==='sc'||tip==='fe'){const d=h*.42;surf([{le:[sg*x,LE(x)+tc*.1,zw(x)],te:[sg*x,LE(x)+tc*.8,zw(x)],th:.1},{le:[sg*(x+d*.15),LE(x)+d*.25,zw(x)-d],te:[sg*(x+d*.15),LE(x)+d*.25+tc*.3,zw(x)-d],th:.08}],[sg,0,0],9)}}
  // horizontal stabiliser
  const yst=n+.82*L,t2=Math.tan((sw+5)*Math.PI/180),rcs=.105*L,[,zt]=prof(yst+rcs*.4),x0=F*.1,x1=hs/2,sd=Math.tan(6*Math.PI/180);
  surf([{le:[sg*x0,yst,zt],te:[sg*x0,yst+rcs,zt],th:.11,cam:0},{le:[sg*x1,yst+(x1-x0)*t2,zt+(x1-x0)*sd],te:[sg*x1,yst+(x1-x0)*t2+.036*L,zt+(x1-x0)*sd],th:.09,cam:0}],[0,0,1],5)}
 // engines under the wing: lathe nacelle, dark intake, exhaust cone, pylon
 const EN=[];for(const [x,yf,ew_,el_] of md.ens){const ax=Math.abs(x),ch=TE(ax)-LE(ax),zl=zw(ax)-ch*.06,ze=Math.max(ew_*.5+(big?.55:.45),zl-ew_*.5-(big?.25:.12)),U=[0,.04,.12,.3,.55,.8,1],RF=[.43,.49,.5,.5,.47,.4,.33],NE=16,rs=[];
  for(let i=0;i<U.length;i++){const r=[],rr=RF[i]*ew_,y=yf+U[i]*el_;for(let j=0;j<NE;j++){const th=j/NE*Math.PI*2;r.push([x+rr*Math.sin(th),y,ze+rr*Math.cos(th)])}rs.push(r)}grid(rs,true,2);
  fan(rs[0],[x,yf+ew_*.3,ze],3);const ex=[rs[U.length-1],rs[U.length-1].map(q=>[x+(q[0]-x)*.85,q[1]+.05,ze+(q[2]-ze)*.85]),rs[U.length-1].map(q=>[x+(q[0]-x)*.2,yf+el_+ew_*.55,ze+(q[2]-ze)*.2])];grid(ex,true,8);
  box(x-ew_*.07,x+ew_*.07,yf+el_*.3,Math.min(yf+el_*1.08,LE(ax)+ch*.5),ze+ew_*.3,zl+.2,1);EN.push([x,yf,ze,ew_,el_])}
 // fin
 const fy=[.27*L,.47*L,.5*L,.4*L],zr=top(.37*L)-.15;surf([{le:[0,fy[0],zr-.8],te:[0,fy[1],zr-.8],th:.12,cam:0},{le:[0,fy[3],zr+fh],te:[0,fy[2],zr+fh],th:.09,cam:0}],[1,0,0],4);
 // landing gear (material 6 is skipped when the gear is up)
 const T0=T.length;{const yn=n+.11*L,[r1,zc1]=prof(yn);box(-.12,.12,yn-.12,yn+.12,.45,zc1-r1*HH*.7,6);box(-.42,.42,yn-.42,yn+.42,0,.85,6);
  const ym=y0+rc*.72,xm=F*(big?.62:.52),wl=big?1.5:.55,wh=big?1.2:1.1;for(const sg of[-1,1]){box(sg*xm-.14,sg*xm+.14,ym-.14,ym+.14,.5,zw(xm)-.2,6);box(sg*xm-.55,sg*xm+.55,ym-wl,ym+wl,0,wh,6);if(big&&L>68){box(sg*F*.28-.5,sg*F*.28+.5,ym+2.2-wl,ym+2.2+wl,0,wh,6)}}}
 // smooth vertex normals within each part (parts share no vertices)
 const NV=P.length/3,N=new Float32Array(NV*3);for(let i=0;i<T.length;i+=4){const a=T[i]*3,b=T[i+1]*3,c=T[i+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const q of[a,b,c]){N[q]+=nx;N[q+1]+=ny;N[q+2]+=nz}}
 for(let i=0;i<NV;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;N[i*3]/=l;N[i*3+1]/=l;N[i*3+2]/=l}
 return P3M[k]={P:new Float32Array(P),N,T:new Int32Array(T),T0,L,F,R,HH,zc0,n,nl,ts,y0,rc,fy,zr,fh,semi,zw,prof,hmp,a38,big,EN,LE,TE,wz:zw(semi),top:top(0)}}
// fin artwork as a texture per side: starboard and port, with the logo flipped so text reads the right way
function p3fin(k,ms,lv,p,at,acc,finC){const key=k+'|'+(p.al||'')+'|'+(p.liv?1:0);let t=P3X.get(key);if(t)return t;const L=ms.L,fh=ms.fh,ppm=Math.max(8,Math.min(40,260/Math.max(.23*L,fh))),y0=.27*L,zt=ms.zr+fh,w=Math.ceil(.24*L*ppm),h=Math.ceil((fh+1)*ppm);
 const Q=[[ (ms.fy[0]-y0)*ppm,(zt-ms.zr)*ppm],[(ms.fy[1]-y0)*ppm,(zt-ms.zr)*ppm],[(ms.fy[2]-y0)*ppm,0],[(ms.fy[3]-y0)*ppm,0]],out=[];
 for(const fl of[-1,1]){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=finC;g.fillRect(0,0,w,h);
  if(at==='aar')finAAR(g,Q,1.2);
  else if(FINSTRIPES[at]){const cols=FINSTRIPES[at];cols.forEach((cl,i)=>{const v0=at==='aar'?.1+i*.085:.15+i*.18,v1=v0+(at==='aar'?.085:.18),a=finPoint(Q,-.3,v0),b=finPoint(Q,1.3,v0),c2=finPoint(Q,1.3,v1),d=finPoint(Q,-.3,v1);g.fillStyle=cl;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c2);g.lineTo(...d);g.fill()})}
  else{const cc=finPoint(Q,.5,.48),f=LG[(at==='dot'&&LG[(p.al||'').toLowerCase()])?(p.al||'').toLowerCase():at]||LG.dot;g.setTransform(ppm,0,0,-ppm,cc[0],cc[1]);try{f(g,fh*.28,fh*.95,L*.2,fl,p,acc)}catch(e){}g.setTransform(1,0,0,1,0,0)}
  out.push(g.getImageData(0,0,w,h).data)}
 t={w,h,ppm,y0,zt,d:out};P3X.set(key,t);return t}
let P3WM=null;function p3word(){if(P3WM)return P3WM;const c=document.createElement('canvas'),g=c.getContext('2d');g.font='700 64px Arial,Helvetica,sans-serif';const w=Math.ceil(g.measureText('KOREAN').width)+4;c.width=w;c.height=60;g.font='700 64px Arial,Helvetica,sans-serif';g.fillStyle='#000';g.textBaseline='alphabetic';g.fillText('KOREAN',2,56);return P3WM={w,h:60,d:g.getImageData(0,0,w,60).data,r:w/60}}
const hex3=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
// render one sprite: heading h (radians), ppm screen px per metre, returns a canvas and the model origin inside it
function p3render(k,lv,gear,h,ppm,dpr){const ms=p3mesh(k),ca=Math.cos(h),sa=Math.sin(h),SS=ppm*ms.L<60?3:2,f=dpr*SS;
 const m0=CB*ppm,m1=-KC*SB*ppm,m2=SB*ppm,m3=KC*CB*ppm,A11=(m0*ca+m2*sa)*f,A21=(m1*ca+m3*sa)*f,A12=(-m0*sa+m2*ca)*f,A22=(-m1*sa+m3*ca)*f,A23=-HB*ppm*f;
 let cxv=A12*A23,cyv=-A11*A23,czv=A11*A22-A12*A21;const cl=Math.hypot(cxv,cyv,czv)*(czv<0?-1:1);cxv/=cl;cyv/=cl;czv/=cl;
 const lh=.6,Lx=(LIT[0]*ca+LIT[1]*sa)*lh,Ly=(-LIT[0]*sa+LIT[1]*ca)*lh,Lz=.8,hx0=Lx+cxv,hy0=Ly+cyv,hz0=Lz+czv,hl=Math.hypot(hx0,hy0,hz0),Hx=hx0/hl,Hy=hy0/hl,Hz=hz0/hl;
 const P=ms.P,NV=P.length/3,X=new Float32Array(NV),Y=new Float32Array(NV),D=new Float32Array(NV);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 const nT=gear?ms.T.length:ms.T0;
 for(let i=0;i<NV;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];X[i]=A11*x+A12*y;Y[i]=A21*x+A22*y+A23*z;D[i]=cxv*x+cyv*y+czv*z;if(X[i]<x0)x0=X[i];if(X[i]>x1)x1=X[i];if(Y[i]<y0)y0=Y[i];if(Y[i]>y1)y1=Y[i]}
 const pad=SS*2,ox=Math.floor(x0/SS)*SS-pad,oy=Math.floor(y0/SS)*SS-pad,W=Math.ceil((x1-ox+pad)/SS)*SS,H=Math.ceil((y1-oy+pad)/SS)*SS,NP=W*H;
 const zb=new Float32Array(NP).fill(-1e9),tri=new Int32Array(NP).fill(-1),B1=new Float32Array(NP),B2=new Float32Array(NP),T=ms.T;
 for(let t=0;t<nT;t+=4){const a=T[t],b=T[t+1],c=T[t+2],ax=X[a]-ox,ay=Y[a]-oy,bx=X[b]-ox,by=Y[b]-oy,cx=X[c]-ox,cy=Y[c]-oy,ar=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(Math.abs(ar)<1e-6)continue;
  const ia=1/ar,minx=Math.max(0,Math.floor(Math.min(ax,bx,cx))),maxx=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx))),miny=Math.max(0,Math.floor(Math.min(ay,by,cy))),maxy=Math.min(H-1,Math.ceil(Math.max(ay,by,cy))),da=D[a],db=D[b],dc=D[c];
  for(let py=miny;py<=maxy;py++){const yy=py+.5;for(let px=minx;px<=maxx;px++){const xx=px+.5,w1=((xx-ax)*(cy-ay)-(yy-ay)*(cx-ax))*ia,w2=((bx-ax)*(yy-ay)-(by-ay)*(xx-ax))*ia,w0=1-w1-w2;if(w0<-1e-4||w1<-1e-4||w2<-1e-4)continue;
   const d=w0*da+w1*db+w2*dc,i=py*W+px;if(d>zb[i]){zb[i]=d;tri[i]=t;B1[i]=w1;B2[i]=w2}}}}
 // shade each covered sample once
 const N=ms.N,body=hex3(lv.body),bel=lv.bel?hex3(lv.bel):null,fin=p3fin(k,ms,lv,lv.p,lv.at,lv.acc,lv.finC),eng=hex3(lv.engC),wcol=hex3(lv.finC),WM=lv.kal&&lv.p.liv?p3word():null,px_m=ppm*dpr*SS;
 const MAT=[null,[186,192,197],eng,[28,32,36],null,[196,200,204],[44,46,50],null,[112,117,122],wcol],SP=[[.42,70],[.5,40],[.4,50],[0,1],[.3,50],[.35,40],[.1,10],[0,1],[.3,30],[.35,50]];
 const col=new Float32Array(NP*3),{R,HH,zc0,n,nl,ts,F,L}=ms,wy0=n+F*1.75,wy1=ts+(L/2-ts)*.3,yA=n+.13*L,wmH=F*.4,wmL=wmH*5.2,wP=.53*Math.max(1,Math.ceil(2.6*SS/px_m/.53)),wH=Math.min(.36,Math.max(.17,.62*SS/px_m)),gOff=!ms.a38&&ms.hmp(n+F*1.7)>0?F*.6:0;
 for(let i=0;i<NP;i++){const t=tri[i];if(t<0)continue;const a=T[t]*3,b=T[t+1]*3,c=T[t+2]*3,mat=T[t+3],w1=B1[i],w2=B2[i],w0=1-w1-w2;
  let nx=N[a]*w0+N[b]*w1+N[c]*w2,ny=N[a+1]*w0+N[b+1]*w1+N[c+1]*w2,nz=N[a+2]*w0+N[b+2]*w1+N[c+2]*w2;const nl_=Math.hypot(nx,ny,nz)||1;nx/=nl_;ny/=nl_;nz/=nl_;if(nx*cxv+ny*cyv+nz*czv<0){nx=-nx;ny=-ny;nz=-nz}
  const x=P[a]*w0+P[b]*w1+P[c]*w2,y=P[a+1]*w0+P[b+1]*w1+P[c+1]*w2,z=P[a+2]*w0+P[b+2]*w1+P[c+2]*w2;let r,g,bb,glass=0;
  if(mat===0){[r,g,bb]=body;const zc=ms.prof(y)[1];if(bel){const k2=Math.max(0,Math.min(1,(zc-R*HH*.08-z)/(R*.12)+.5));r+=(bel[0]-r)*k2;g+=(bel[1]-g)*k2;bb+=(bel[2]-bb)*k2}
   const ang=Math.atan2(Math.abs(x),z-zc);
   // cockpit glass: one visor band across the nose that sweeps back down the sides, with pane posts and a light front half
   const ga=Math.min(ang,1.18)/1.18,gy0=n+gOff+F*(.33+.2*ga),gy1=n+gOff+F*(.62+.3*ga);
   if(ang<1.18&&z>zc&&y>gy0&&y<gy1){const gu=(y-gy0)/(gy1-gy0),post=Math.abs(x)<.07||Math.abs(ang-.52)<.035||Math.abs(ang-.9)<.03,e=Math.min(1,gu/.12,(1-gu)/.12,(1.18-ang)/.07)*(post?.25:1),gc=gu>.14&&gu<.34?[150,188,210]:[24,36,56];r+=(gc[0]-r)*e;g+=(gc[1]-g)*e;bb+=(gc[2]-bb)*e;glass=e>.5?1:0}
   else if(!lv.cg&&Math.abs(nx)>.45&&y>wy0&&y<wy1){const zw_=zc+R*HH*.2,dz=Math.abs(z-zw_),decks=ms.a38?[zw_,zc+R*HH*.72]:ms.hmp(y)>R*.3?[zw_,zc+R*HH+ms.hmp(y)*.55]:[zw_];
    for(const zq of decks){const dz2=Math.abs(z-zq);if(dz2<wH){if(wP>3.2){const e=.45*(1-dz2/wH);r+=(30-r)*e;g+=(42-g)*e;bb+=(60-bb)*e}else{const ph=((y-wy0)/wP)%1;if(ph<.46){r=30;g=42;bb=60;glass=1}}}}}
   if(WM&&Math.abs(nx)>.3&&y>yA&&y<yA+wmL){const zm=zc+R*HH*.52;if(z>zm-wmH/2&&z<zm+wmH/2){const u0=(y-yA)/wmL,u=x<0?u0:1-u0,v=(zm+wmH/2-z)/wmH,ix=Math.floor(u*WM.w),iy=Math.floor(v*WM.h),al=WM.d[(iy*WM.w+ix)*4+3]/255;if(al>0){r+=(8-r)*al;g+=(26-g)*al;bb+=(104-bb)*al}}}}
  else if(mat===4){const tx=fin,ix=Math.floor((y-tx.y0)*tx.ppm),iy=Math.floor((tx.zt-z)*tx.ppm);if(ix>=0&&iy>=0&&ix<tx.w&&iy<tx.h){const d=tx.d[x<0?1:0],o=(iy*tx.w+ix)*4;r=d[o];g=d[o+1];bb=d[o+2]}else[r,g,bb]=wcol}
  else if(mat===1){[r,g,bb]=MAT[1];const ax=Math.abs(x);if(ax>F*.55){const le=ms.LE(ax),cs=(y-le)/(ms.TE(ax)-le);if(cs>.78&&cs<1.05){r*=.9;g*=.91;bb*=.92}else if(cs<.07){r*=1.03;g*=1.03;bb*=1.03}}if(nz<0){r*=.82;g*=.84;bb*=.86}}
  else[r,g,bb]=MAT[mat];
  // cartoon shading: light, mid and shadow tones (the shadow is a little cooler), plus a hard highlight on glossy parts
  const dif=Math.max(0,nx*Lx+ny*Ly+nz*Lz),hem=.5+.5*nz,sp=SP[mat],v=.38+.2*hem+.56*dif,hi=sp[0]>.3&&!glass&&nx*Hx+ny*Hy+nz*Hz>(mat===0?.972:.985);
  // the Asiana tail art keeps its bright colours: no shadow tone on the fin
  const tone=v>.84?1.04:v>.62||(mat===4&&lv.at==='aar')?.86:.64,cool=tone<.7?1:0;
  col[i*3]=Math.min(255,r*tone*(cool?.93:1)+(hi?46:0));col[i*3+1]=Math.min(255,g*tone*(cool?.96:1)+(hi?46:0));col[i*3+2]=Math.min(255,bb*tone*(cool?1.05:1)+(hi?46:0))}
 // ink lines: on the far side wherever another part (or a depth step of over 1.4 m) passes in front, and around the outline
 const Lpx=ppm*ms.L,rad=Math.max(1,Math.round((Lpx>260?1.5:1)*SS/2)),inkA=Math.max(.3,Math.min(.82,(Lpx-10)/90)),INK=[30,33,40],ink=new Uint8Array(NP),zT=1.4+3*rad/(ppm*f);
 // the outline round the whole aircraft is a full pixel on sprites big enough to carry it, so it stands clear of pavement of a similar tone
 if(Lpx>16){const OFF=[-rad,rad,-rad*W,rad*W],all=Lpx>44,ro=all?Math.max(rad,SS):rad,ow=ro*W;for(let py=ro;py<H-ro;py++)for(let px=ro,i=py*W+ro;px<W-ro;px++,i++){const t=tri[i];
  if(t<0){if(tri[i-rad]>=0||tri[i+rad]>=0||tri[i+OFF[2]]>=0||tri[i+OFF[3]]>=0||(ro>rad&&(tri[i-ro]>=0||tri[i+ro]>=0||tri[i-ow]>=0||tri[i+ow]>=0)))ink[i]=2;continue}const m=T[t+3],d=zb[i];
  for(let q=0;q<4;q++){const j=i+OFF[q],tj=tri[j];if(tj<0)continue;const mj=T[tj+3];if(zb[j]>d+(mj!==m?0:zT)&&(all||mj===4||m===4||mj===1&&m===0||mj===0&&m===1)){ink[i]=1;break}}}}
 for(let i=0;i<NP;i++){if(!ink[i])continue;if(ink[i]===2){tri[i]=0;col[i*3]=INK[0];col[i*3+1]=INK[1];col[i*3+2]=INK[2];ink[i]=3}else{const a=inkA*.85;col[i*3]+=(INK[0]-col[i*3])*a;col[i*3+1]+=(INK[1]-col[i*3+1])*a;col[i*3+2]+=(INK[2]-col[i*3+2])*a}}
 // box-filter down to the sprite, alpha = coverage (outline samples count by their strength)
 const w=W/SS,hh=H/SS,cv=document.createElement('canvas');cv.width=w;cv.height=hh;const g=cv.getContext('2d'),im=g.createImageData(w,hh),o=im.data,ss2=SS*SS;
 for(let Y0=0;Y0<hh;Y0++)for(let X0=0;X0<w;X0++){let n_=0,r=0,gg=0,b=0;for(let j=0;j<SS;j++)for(let q=0;q<SS;q++){const i=(Y0*SS+j)*W+X0*SS+q;if(tri[i]>=0){const wq=ink[i]===3?inkA:1;n_+=wq;r+=col[i*3]*wq;gg+=col[i*3+1]*wq;b+=col[i*3+2]*wq}}if(n_){const k2=(Y0*w+X0)*4;o[k2]=r/n_;o[k2+1]=gg/n_;o[k2+2]=b/n_;o[k2+3]=255*n_/ss2}}
 g.putImageData(im,0,0);return{c:cv,ox:-ox/SS,oy:-oy/SS,w,h:hh,dpr,pb:ppm}}
// cached sprite for a plane: heading and scale snap to buckets; a frame spends at most ~24 ms making new ones
function p3sprite(p,k,lv,gear,h,ppm){const sz=ppm*MODEL[k].L,st=sz<70?6:sz<220?3:2,hd=(Math.round(((h*180/Math.PI)%360+360)%360/st)*st)%360,pb=Math.pow(2,Math.round(Math.log2(ppm)*4)/4),key=k+'|'+lv.key+'|'+(gear?1:0)+'|'+hd+'|'+pb.toFixed(5)+'|'+DPR;
 let s=P3C.get(key);if(s){P3C.delete(key);P3C.set(key,s);return s}if(P3T>Q.p3)return null;const t=performance.now();s=p3render(k,lv,gear,hd*Math.PI/180,pb,DPR);P3T+=performance.now()-t;P3C.set(key,s);if(P3C.size>500)P3C.delete(P3C.keys().next().value);return s}
