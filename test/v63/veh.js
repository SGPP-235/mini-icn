// vehicles on the two bridges: lanes, counts, height above the deck, sideways distance from the carriageway centre, jumps
(()=>{const out={};
 for(const b of M.bridges){const k=b.kind,L=VL.filter(l=>l.dk&&l.dk.br===k);out[k]={lanes:L.length,hidden:L.filter(l=>l.tun).length,len:Math.round(L.reduce((a,l)=>a+l.len,0))}}
 const near=(b,x,y)=>{let bd=1e9,bi=0;for(let i=0;i<b.n;i++){const d=Math.hypot(x-b.P[i*2],y-b.P[i*2+1]);if(d<bd){bd=d;bi=i}}const lo=Math.max(0,bi-1),hi=Math.min(b.n-1,bi+1);let best=null;
  for(let i=lo;i<hi;i++){const ax=b.P[i*2],ay=b.P[i*2+1],vx=b.P[i*2+2]-ax,vy=b.P[i*2+3]-ay,L2=vx*vx+vy*vy,t=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/L2)),d=Math.hypot(x-ax-vx*t,y-ay-vy*t);if(!best||d<best[0])best=[d,b.S[i]+Math.sqrt(L2)*t-b.s0]}return best};
 Q.veh=1;const prev=new Map();let maxdz=0,maxoff=0,maxjump=0,cross=0,n=0,wrong=[];
 for(let step=0;step<6000;step++){stepVeh(.1);if(step%5)continue;
  for(const c of VEH){if(c.out!=null)continue;const br=c.l.dk&&c.l.dk.br,p=vpos(c),pv=prev.get(c);
   if(pv){const j=Math.hypot(p[0]-pv[0],p[1]-pv[1]);if((br||pv[3])&&j>30)maxjump=Math.max(maxjump,j);if(!!br!==!!pv[3])cross++}
   prev.set(c,[p[0],p[1],p[4],br]);if(!br||c.l.tun)continue;n++;
   const b=M.bridges.find(q=>q.kind===br),e=near(b,p[0],p[1]),q=brAt(b,e[1]),dz=Math.abs(p[4]-q[4]),off=Math.abs(e[0]-q[5]);
   if(dz>maxdz)maxdz=dz;if(off>5.4&&q[4]>3){maxoff=Math.max(maxoff,off);if(wrong.length<5)wrong.push([br,Math.round(e[1]),+e[0].toFixed(1),+q[5].toFixed(1)])}}}
 out.samples=n;out.maxHeightDiff=+maxdz.toFixed(2);out.offCarriageway=+maxoff.toFixed(1);out.maxJump=+maxjump.toFixed(1);out.crossings=cross;out.wrong=wrong;
 out.now={ib:VEH.filter(c=>c.l.dk&&c.l.dk.br==='ib').length,yj:VEH.filter(c=>c.l.dk&&c.l.dk.br==='yj'&&!c.l.tun).length};return out})()
