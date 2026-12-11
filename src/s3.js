// ---- panel ----
function fmt(p){const d=Math.hypot(p.x,p.y)/1000;return{alt:p.ph==='park'||p.ph==='taxi'?'지상':Math.round(p.alt).toLocaleString('ko-KR')+' ft',d:d.toFixed(d<10?1:0)+' km'}}
function alName(p){return p.al?AL[p.al][0]:'항공사 미확인'}
const swc=p=>{if(!p.al)return'var(--mute)';const a=AL[p.al];return FINSTRIPES[a[4]]?FINSTRIPES[a[4]][0]:a[4]==='kal'?a[1]:a[2]==='#ffffff'?a[3]:a[2]};
function card(){const p=planes.get(sel),el=$('card');if(!p){el.innerHTML='<p class="empty">지도나 목록에서 항공기를 누르면 자세한 정보가 여기에 나옵니다.</p>';return}const f=fmt(p),ph=PH[p.ph];
 el.innerHTML=`<h2><span class="sw" style="background:${swc(p)}"></span><span class="mono">${esc(p.cs)}</span><span class="ph" style="color:${ph[1]}">${ph[0]}</span></h2>${p.org&&p.dst?`<p class="rt mono">${esc(p.org)} → ${esc(p.dst)}</p>`:''}<p class="al">${esc(alName(p))}${p.t?' · '+esc(p.t):''}${p.reg?' · '+esc(p.reg):''}</p>
 <div class="kv"><div>고도<b>${f.alt}</b></div><div>속도<b>${p.gs} kt</b></div><div>방위<b>${Math.round(p.trk||0)}°</b></div><div>공항까지<b>${f.d}</b></div><div>게이트<b>${esc(p.gate||(p.dest&&mode==='sim'?p.dest.id+' 예정':'–'))}</b></div><div>스쿽<b>${esc(p.sq||'–')}</b></div></div>${p.fd?`<p class="fd">${esc(fdLine(p.fd))}<br>주기장 <b>${esc(p.fd.st||'–')}</b>${p.fd.g&&p.fd.g!==p.fd.st?' · 탑승구 '+esc(p.fd.g):''}${p.fids?' · 운항정보 기준 위치':''}</p>`:''}`}
function sheetSum(all){const p=planes.get(sel),t=$('sheetTxt');if(p){const f=fmt(p);t.textContent=`${p.cs} · ${PH[p.ph][0]}${p.org&&p.dst?' · '+p.org+'→'+p.dst:''} · ${f.alt}`}else t.textContent=`항공편 ${all.filter(p=>p.ph!=='park').length}대 · 주기 ${all.filter(p=>p.ph==='park').length}대 · 눌러서 목록 보기`}
function panel(){const all=[...planes.values()];$('nAir').textContent=all.filter(p=>p.ph==='arr'||p.ph==='dep'||p.ph==='cru').length;$('nTaxi').textContent=all.filter(p=>p.ph==='taxi').length;$('nPark').textContent=all.filter(p=>p.ph==='park').length;
 {const h=kstHour(),[sr,ss]=sunTimes();$('clock').textContent=ft(h);$('dayTxt').textContent=($('selT').value==='auto'?'인천 ':'미리보기 · ')+dayName(h)+' · 일출 '+ft(sr)+' 일몰 '+ft(ss)}card();
 sheetSum(all);if(PHONE.matches&&!$('side').classList.contains('open'))return;
 const L=$('list');if(tab==='fl'){const ord={arr:0,dep:1,taxi:2,cru:3,park:4};const rows=all.filter(p=>p.ph!=='park').sort((a,b)=>ord[a.ph]-ord[b.ph]||Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y));
  L.innerHTML=rows.length?rows.map(p=>{const f=fmt(p),ph=PH[p.ph];return`<div class="row${p.id===sel?' on':''}" data-id="${esc(p.id)}"><span class="sw" style="background:${swc(p)}"></span><div><span class="cs">${esc(p.cs)}</span> <span class="ph" style="color:${ph[1]}">${ph[0]}</span>${p.org&&p.dst?` <span class="rt">${esc(p.org)}→${esc(p.dst)}</span>`:''}<small>${esc(alName(p))}${p.t?' · '+esc(p.t):''}</small></div><div class="num">${f.alt}<br>${f.d}</div></div>`}).join(''):'<p class="empty" style="padding:8px">움직이는 항공기가 없습니다.</p>'}
 else{const extra=all.filter(p=>p.ph==='park'&&!p.gate);L.innerHTML=AREAS.map(a=>{const gs=gates.filter(g=>g.area===a),n=gs.filter(g=>g.occ).length;return`<div class="grp">${a}<span>${n}/${gs.length} 사용 중</span></div><div class="gates">${gs.map(g=>{const p=g.occ&&planes.get(g.occ);return p?`<div class="g${p.id===sel?' on':''}" data-id="${esc(p.id)}"><b>${esc(g.id)}</b><i><span class="sw" style="width:10px;height:10px;background:${swc(p)}"></span>${esc(p.cs)}</i>${esc(p.t||'')}</div>`:(nx=>`<div class="g free" data-gate="${esc(g.id)}"><b>${esc(g.id)}</b><i>${nx?esc(nx.f+' '+kHM(nx.ts)):'비어 있음'}</i>${nx?(nx.io==='A'?'도착 예정':'출발 예정'):''}</div>`)(fdNext(g.id))}).join('')}</div>`}).join('')+(FDX.length?`<div class="grp">원격·기타 주기장 (운항정보)<span>${FDX.length}편</span></div><div class="gates">${FDX.map(e=>`<div class="g"><b>${esc(e.st)}</b><i>${esc(e.f)}</i>${esc((e.io==='A'?'도착 ':'출발 ')+kHM(e.ts))}</div>`).join('')}</div>`:'')+(extra.length?`<div class="grp">게이트 밖 주기 · 화물 구역<span>${extra.length}대</span></div><div class="gates">${extra.map(p=>`<div class="g${p.id===sel?' on':''}" data-id="${esc(p.id)}"><b>–</b><i>${esc(p.cs)}</i>${esc(p.t||'')}</div>`).join('')}</div>`:'')}}
// ---- interaction (oblique camera) ----
const zMin=()=>smin()*.95,zMax=6,clampS=v=>Math.min(zMax,Math.max(zMin(),v));
// keep the view centre inside the 20 km circle
function clampC(){const r=Math.hypot(view.tx,view.ty),lim=R0-1500;if(r>lim){view.tx*=lim/r;view.ty*=lim/r}}
function setView(k){const air=k==='air';if(air){view.tx=420;view.ty=-520;view.ts=clampS(Math.min(W,H/KC)/5600)}else{view.tx=0;view.ty=0;view.ts=clampS(smin()*1.04)}
 $('vAirport').setAttribute('aria-pressed',air);$('vArea').setAttribute('aria-pressed',!air)}
// world offset that brings an aircraft drawn at altitude to the centre of the screen
const liftOff=p=>{const a=(p.alt||0)*.3048*HF/KC;return[SB*a,CB*a]};
function focus(p,zoomIn){if(FS)return;const o=liftOff(p);view.tx=p.x+o[0];view.ty=p.y+o[1];if(zoomIn)view.ts=clampS(Math.max(view.ts,p.ph==='park'||p.ph==='taxi'?.9:p.ph==='cru'?.06:.3));clampC()}
$('vAirport').onclick=()=>{follow=false;setView('air')};$('vArea').onclick=()=>{follow=false;setView('area')};
$('spd').onclick=e=>{speed=speed===1?4:1;e.currentTarget.setAttribute('aria-pressed',speed===4)};
$('tFl').onclick=()=>{tab='fl';$('tFl').setAttribute('aria-pressed',true);$('tGt').setAttribute('aria-pressed',false);panel()};
$('tGt').onclick=()=>{tab='gt';$('tGt').setAttribute('aria-pressed',true);$('tFl').setAttribute('aria-pressed',false);panel()};
$('list').onclick=e=>{const r=e.target.closest('[data-id]');if(!r)return;sel=r.dataset.id;const p=planes.get(sel);if(p){focus(p,true);follow=p.ph!=='park'}if(PHONE.matches)sheet(false);panel()};
$('retry').onclick=()=>{sel=null;mode='retry';goLive();panel()};$('toSim').onclick=()=>{sel=null;startSim();panel()};
$('selW').onchange=()=>{parts=[];dirty=true;wxUI()};$('selT').onchange=()=>panel();
let moved=0,follow=false;const pts=new Map();
function panBy(dX,dY){if(FS)return;follow=false;const m=mat(view,W,H),det=m[0]*m[3]-m[1]*m[2],dpx=(m[3]*dX-m[2]*dY)/det,dpy=(-m[1]*dX+m[0]*dY)/det;view.x-=dpx;view.y+=dpy;view.tx=view.x;view.ty=view.y;clampC();view.x=view.tx;view.y=view.ty}
function zoom(f,mx,my){if(FS)return;lastMove=performance.now();if(follow){const p=planes.get(sel);if(p){const c=pj(mat(view,W,H),p.x,-p.y);mx=c[0];my=c[1]-(p.alt||0)*.3048*HF*view.s}}const m0=mat(view,W,H),P=unpj(m0,mx,my);view.s=clampS(view.s*f);const m1=mat(view,W,H),Q=unpj(m1,mx,my);view.x+=P[0]-Q[0];view.y-=P[1]-Q[1];view.tx=view.x;view.ty=view.y;view.ts=view.s;clampC();view.x=view.tx;view.y=view.ty}
fig.addEventListener('pointerdown',e=>{if(e.target!==cv)return;fig.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.offsetX,e.offsetY]);moved=0});
fig.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const prev=pts.get(e.pointerId);pts.set(e.pointerId,[e.offsetX,e.offsetY]);
 if(pts.size===2){const [a,b]=[...pts.values()],o=[...pts.entries()].find(([k])=>k!==e.pointerId)[1],d0=Math.hypot(prev[0]-o[0],prev[1]-o[1]),d1=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d0>0)zoom(d1/d0,(a[0]+b[0])/2,(a[1]+b[1])/2);moved=9;return}
 const dx=e.offsetX-prev[0],dy=e.offsetY-prev[1];moved+=Math.abs(dx)+Math.abs(dy);panBy(dx,dy)});
let tap0=0,tapX=0,tapY=0;fig.addEventListener('pointerup',e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);const touch=e.pointerType!=='mouse';if(moved<(touch?10:6)&&!pts.size){const now=performance.now();if(touch&&now-tap0<320&&Math.hypot(e.offsetX-tapX,e.offsetY-tapY)<36){tap0=0;zoom(1.9,e.offsetX,e.offsetY);return}tap0=now;tapX=e.offsetX;tapY=e.offsetY;let best=null,bd=1e9;for(const [p,X,Y,len] of hits){const d=Math.hypot(X-e.offsetX,Y-e.offsetY),lim=Math.max(touch?32:22,len*.6);if(d<lim&&d<bd){bd=d;best=p}}sel=best?best.id:null;panel()}});
fig.addEventListener('pointercancel',e=>pts.delete(e.pointerId));
fig.addEventListener('wheel',e=>{if(e.target!==cv)return;e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.offsetX,e.offsetY)},{passive:false});
{const jump=e=>{if(FS)return;const k=MS/mini.clientWidth,q=unpj(miniMat(),e.offsetX*k,e.offsetY*k);follow=false;view.tx=q[0];view.ty=-q[1];clampC()};mini.addEventListener('pointerdown',e=>{mini.setPointerCapture(e.pointerId);jump(e)});mini.addEventListener('pointermove',e=>{if(e.buttons)jump(e)})}
$('zIn').onclick=()=>{view.ts=clampS(view.ts*1.8)};$('zOut').onclick=()=>{view.ts=clampS(view.ts/1.8)};
// fullscreen: the map alone, fixed so the screen's shorter side spans 10 km around the airport (no pan or zoom; aircraft can still be picked)
let FS=false;const fsView=()=>{view.tx=420;view.ty=-520;view.ts=Math.min(W,H/KC)/10000};
function setFS(on){FS=on;follow=false;fig.classList.toggle('fsOn',on);const b=$('fsB');b.setAttribute('aria-pressed',on);b.textContent=on?'전체화면 끝':'전체화면';if(on)fsView();else setView('air')}
const fsPseudo=()=>{fig.classList.add('fsx');setFS(true)},fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
$('fsB').onclick=()=>{if(FS){if(fsEl())(document.exitFullscreen||document.webkitExitFullscreen).call(document);else{fig.classList.remove('fsx');setFS(false)}return}
 try{if(fig.requestFullscreen)fig.requestFullscreen().catch(fsPseudo);else if(fig.webkitRequestFullscreen)fig.webkitRequestFullscreen();else fsPseudo()}catch(e){fsPseudo()}};
for(const ev of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,()=>{const on=fsEl()===fig;if(on!==FS&&!fig.classList.contains('fsx'))setFS(on)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&fig.classList.contains('fsx')){fig.classList.remove('fsx');setFS(false)}});
// settings menu on phones, quality, bottom sheet
function qUI(){const o=$('selQ').options[0];o.textContent='화질: 자동'+(QM==='auto'?' ('+{high:'높음',mid:'보통',low:'낮음'}[QK]+')':'');$('selQ').value=QM}
function setQ(k){QK=k;Q=QL[k];resize();P3C.clear();qUI()}
$('selQ').onchange=e=>{QM=e.target.value;try{localStorage.setItem('miniicn.q',QM)}catch(err){}setQ(QM==='auto'?(WEAK?'mid':'high'):QM)};qUI();
{const oB=$('optB'),oM=$('opts'),set=o=>{oM.classList.toggle('open',o);oB.setAttribute('aria-expanded',o)};oB.onclick=()=>set(!oM.classList.contains('open'));
 document.addEventListener('pointerdown',e=>{if(oM.classList.contains('open')&&!e.target.closest('.ctl'))set(false)});
 $('infoB').onclick=()=>{set(false);document.querySelector('.foot').scrollIntoView({behavior:reduce?'auto':'smooth'})}}
function sheet(o){const a=$('side');a.classList.toggle('open',o);$('sheetH').setAttribute('aria-expanded',o)}
$('sheetH').onclick=()=>{sheet(!$('side').classList.contains('open'));panel()};
// the 글자 menu
{const mB=$('txtB'),mM=$('txtM'),boxes=[...mM.querySelectorAll('input[data-k]')],save=()=>{try{localStorage.setItem('miniicn.txt',JSON.stringify(TXT))}catch(e){}dirty=true},sync=()=>boxes.forEach(c=>c.checked=!!TXT[c.dataset.k]);sync();
 mB.onclick=()=>{const o=mM.hidden;mM.hidden=!o;mB.setAttribute('aria-expanded',o)};
 mM.addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;TXT[k]=e.target.checked?1:0;save()});
 mM.addEventListener('click',e=>{const a=e.target.dataset.all;if(a==null)return;for(const k in TXT)TXT[k]=+a;sync();save()});
 document.addEventListener('pointerdown',e=>{if(!mM.hidden&&!e.target.closest('.txtw')){mM.hidden=true;mB.setAttribute('aria-expanded',false)}})}
// ---- loop ----
let last=performance.now(),trailT=0,panelT=0;
let fW=0,fN=0,fSlow=0,fT0=0;
function frame(now){if(Q.fps<60&&now-last<28){requestAnimationFrame(frame);return}const dt=Math.min((now-last)/1000,.5);last=now;
 if(!fT0)fT0=now;if(now-fT0>6000&&!document.hidden){fW+=dt;fN++;if(fW>4){const slow=fW/fN>1/23;fSlow=slow?fSlow+1:0;fW=fN=0;if(fSlow>=2&&QM==='auto'&&QK!=='low'){fSlow=0;setQ(QK==='high'?'mid':'low')}}}
 const k=reduce?1:1-Math.exp(-dt*6);view.x+=(view.tx-view.x)*k;view.y+=(view.ty-view.y)*k;view.s*=Math.pow(view.ts/view.s,k);
 if(mode==='sim')simStep(dt*speed);
 if(follow){const p=planes.get(sel);if(p&&p.ph!=='park'){focus(p,false);view.x+=(view.tx-view.x)*.5;view.y+=(view.ty-view.y)*.5}else follow=false}
 else if(mode==='live'){const now=Date.now();for(const p of[...planes.values()]){if(p.path){adv(p,Math.max(p.gs,3)*KT*dt,dt);if(p.catch&&p.gh)ghostStep(p,p.gh,dt);continue}const Q=p.gh;if(!Q)continue;if(now-p.t0<(p.lim||20000)){ghostStep(p,Q,dt);chase(p,Q,dt)}else if(!p.cont){Object.assign(p,{gs:Q.gs,vr:Q.vr,ph:Q.ph,roll:Q.roll,landed:Q.landed});p.alt=Math.round(p.alt);cont(p)}}
  // no new data for a while: the simulation takes over from the last picture
  if(LAST.at&&now-LAST.at>(LAST.snap?7*60000:60000))liveToSim();if(Date.now()-lastFetch>8000){lastFetch=Date.now();poll().then(ok=>{if(!ok)status(false,'실시간 데이터 갱신 실패 · 다시 시도 중')})}}
 trailT+=dt*(mode==='sim'?speed:1);if(trailT>1.2){trailT=0;for(const p of planes.values()){if(p.ph==='park'){p.trail=[];continue}p.trail.push([p.x,p.y,p.alt||0]);while(p.trail.length>27)p.trail.shift()}}
 panelT+=dt;if(panelT>1){panelT=0;panel()}
 stepVeh(Math.min(dt*(mode==='sim'?speed:1),.5));tick(dt);render();requestAnimationFrame(frame)}
async function loadMap(){const r=await fetch('map.json');if(!r.ok)throw new Error('map '+r.status);const rd=r.body.getReader(),chunks=[];let n=0;for(;;){const {done,value}=await rd.read();if(done)break;chunks.push(value);n+=value.length;$('stTxt').textContent='정밀 지도 불러오는 중… '+(n/1048576).toFixed(1)+' MB'}
 const buf=new Uint8Array(n);let o=0;for(const c of chunks){buf.set(c,o);o+=c.length}$('stTxt').textContent='건물과 지형을 세우는 중…';await new Promise(r=>setTimeout(r,30));prep(JSON.parse(new TextDecoder().decode(buf)));initVehicles()}
const ro=new ResizeObserver(()=>{const first=!W;resize();if(first){setView('air');view.x=view.tx;view.y=view.ty;view.s=view.ts}else if(FS){fsView();view.x=view.tx;view.y=view.ty;view.s=view.ts}else view.ts=clampS(view.ts)});
ro.observe(fig);document.fonts?.ready.then(()=>{dirty=true});
getWx();setInterval(getWx,600000);
loadMap().then(()=>goLive()).then(()=>{panel();requestAnimationFrame(frame)}).catch(e=>{console.error(e);$('stTxt').textContent='지도 데이터를 불러오지 못했습니다. 새로 고침해 주세요.'});
}
</script>
</body>
</html>
