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
  if(FINSTRIPES[at]){const cols=FINSTRIPES[at];cols.forEach((cl,i)=>{const v0=at==='aar'?.1+i*.085:.15+i*.18,v1=v0+(at==='aar'?.085:.18),a=finPoint(Q,-.3,v0),b=finPoint(Q,1.3,v0),c2=finPoint(Q,1.3,v1),d=finPoint(Q,-.3,v1);g.fillStyle=cl;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c2);g.lineTo(...d);g.fill()})}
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
 const col=new Float32Array(NP*3),{R,HH,zc0,n,nl,ts,F,L}=ms,wy0=n+F*1.75,wy1=ts+(L/2-ts)*.3,yA=n+.13*L,wmH=F*.34,wmL=wmH*(WM?WM.r:4)*.82;
 for(let i=0;i<NP;i++){const t=tri[i];if(t<0)continue;const a=T[t]*3,b=T[t+1]*3,c=T[t+2]*3,mat=T[t+3],w1=B1[i],w2=B2[i],w0=1-w1-w2;
  let nx=N[a]*w0+N[b]*w1+N[c]*w2,ny=N[a+1]*w0+N[b+1]*w1+N[c+1]*w2,nz=N[a+2]*w0+N[b+2]*w1+N[c+2]*w2;const nl_=Math.hypot(nx,ny,nz)||1;nx/=nl_;ny/=nl_;nz/=nl_;if(nx*cxv+ny*cyv+nz*czv<0){nx=-nx;ny=-ny;nz=-nz}
  const x=P[a]*w0+P[b]*w1+P[c]*w2,y=P[a+1]*w0+P[b+1]*w1+P[c+1]*w2,z=P[a+2]*w0+P[b+2]*w1+P[c+2]*w2;let r,g,bb;
  if(mat===0){[r,g,bb]=body;const zc=ms.prof(y)[1];if(bel){const k2=Math.max(0,Math.min(1,(zc-R*HH*.08-z)/(R*.12)+.5));r+=(bel[0]-r)*k2;g+=(bel[1]-g)*k2;bb+=(bel[2]-bb)*k2}
   const ang=Math.atan2(Math.abs(x),z-zc);
   if(y>n+F*.5&&y<n+F*.8&&ang>.5+(y-n-F*.5)/F*.5&&ang<1.12&&z>zc){const e=Math.min(1,(y-n-F*.5)/(F*.05),(n+F*.8-y)/(F*.05),(ang-.5-(y-n-F*.5)/F*.5)/.06,(1.12-ang)/.06)*(Math.abs(x)<.06?.4:1);r+=(34-r)*e;g+=(46-g)*e;bb+=(60-bb)*e}
   else if(Math.abs(nx)>.45&&y>wy0&&y<wy1){const zw_=zc+R*HH*.2,dz=Math.abs(z-zw_),decks=ms.a38?[zw_,zc+R*HH*.72]:ms.hmp(y)>R*.3?[zw_,zc+R*HH+ms.hmp(y)*.55]:[zw_];
    for(const zq of decks){const dz2=Math.abs(z-zq);if(dz2<.2){if(px_m<9){const e=.3*(1-dz2/.2);r+=(40-r)*e;g+=(52-g)*e;bb+=(64-bb)*e}else{const ph=((y-wy0)/.53)%1;if(ph<.42&&dz2<.17){r=40;g=52;bb=64}}}}}
   if(WM&&Math.abs(nx)>.3&&y>yA&&y<yA+wmL){const zm=zc+R*HH*.52;if(z>zm-wmH/2&&z<zm+wmH/2){const u0=(y-yA)/wmL,u=x<0?u0:1-u0,v=(zm+wmH/2-z)/wmH,ix=Math.floor(u*WM.w),iy=Math.floor(v*WM.h),al=WM.d[(iy*WM.w+ix)*4+3]/255;if(al>0){r+=(20-r)*al;g+=(48-g)*al;bb+=(107-bb)*al}}}}
  else if(mat===4){const tx=fin,ix=Math.floor((y-tx.y0)*tx.ppm),iy=Math.floor((tx.zt-z)*tx.ppm);if(ix>=0&&iy>=0&&ix<tx.w&&iy<tx.h){const d=tx.d[x<0?1:0],o=(iy*tx.w+ix)*4;r=d[o];g=d[o+1];bb=d[o+2]}else[r,g,bb]=wcol}
  else if(mat===1){[r,g,bb]=MAT[1];const ax=Math.abs(x);if(ax>F*.55){const le=ms.LE(ax),cs=(y-le)/(ms.TE(ax)-le);if(cs>.78&&cs<1.05){r*=.9;g*=.91;bb*=.92}else if(cs<.07){r*=1.03;g*=1.03;bb*=1.03}}if(nz<0){r*=.82;g*=.84;bb*=.86}}
  else[r,g,bb]=MAT[mat];
  const dif=Math.max(0,nx*Lx+ny*Ly+nz*Lz),hem=.5+.5*nz,sp=SP[mat],spc=sp[0]?sp[0]*Math.pow(Math.max(0,nx*Hx+ny*Hy+nz*Hz),sp[1]):0,amb=.38+.2*hem;
  col[i*3]=r*(amb+.56*dif)+255*spc;col[i*3+1]=g*(amb+.56*dif)+255*spc;col[i*3+2]=bb*(amb+.58*dif)+255*spc}
 // box-filter down to the sprite, alpha = coverage; then a faint dark rim like the rest of the map
 const w=W/SS,hh=H/SS,cv=document.createElement('canvas');cv.width=w;cv.height=hh;const g=cv.getContext('2d'),im=g.createImageData(w,hh),o=im.data,ss2=SS*SS;
 for(let Y0=0;Y0<hh;Y0++)for(let X0=0;X0<w;X0++){let n_=0,r=0,gg=0,b=0;for(let j=0;j<SS;j++)for(let q=0;q<SS;q++){const i=(Y0*SS+j)*W+X0*SS+q;if(tri[i]>=0){n_++;r+=col[i*3];gg+=col[i*3+1];b+=col[i*3+2]}}if(n_){const k2=(Y0*w+X0)*4;o[k2]=r/n_;o[k2+1]=gg/n_;o[k2+2]=b/n_;o[k2+3]=255*n_/ss2}}
 if(ppm*ms.L>40){const a=new Uint8Array(w*hh);for(let i=0;i<w*hh;i++)a[i]=o[i*4+3];for(let Y0=1;Y0<hh-1;Y0++)for(let X0=1;X0<w-1;X0++){const i=Y0*w+X0;if(a[i]>200)continue;const m=Math.max(a[i-1],a[i+1],a[i-w],a[i+w]);if(m>200){const add=(m-a[i])*.3,k2=i*4,tot=a[i]+add;o[k2]=(o[k2]*a[i]+26*add)/tot;o[k2+1]=(o[k2+1]*a[i]+30*add)/tot;o[k2+2]=(o[k2+2]*a[i]+34*add)/tot;o[k2+3]=tot}}}
 g.putImageData(im,0,0);return{c:cv,ox:-ox/SS,oy:-oy/SS,w,h:hh,dpr,pb:ppm}}
// cached sprite for a plane: heading and scale snap to buckets; a frame spends at most ~24 ms making new ones
function p3sprite(p,k,lv,gear,h,ppm){const sz=ppm*MODEL[k].L,st=sz<70?6:sz<220?3:2,hd=(Math.round(((h*180/Math.PI)%360+360)%360/st)*st)%360,pb=Math.pow(2,Math.round(Math.log2(ppm)*4)/4),key=k+'|'+lv.key+'|'+(gear?1:0)+'|'+hd+'|'+pb.toFixed(5)+'|'+DPR;
 let s=P3C.get(key);if(s){P3C.delete(key);P3C.set(key,s);return s}if(P3T>24)return null;const t=performance.now();s=p3render(k,lv,gear,hd*Math.PI/180,pb,DPR);P3T+=performance.now()-t;P3C.set(key,s);if(P3C.size>500)P3C.delete(P3C.keys().next().value);return s}
