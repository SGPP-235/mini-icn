// usage: node motion.js <sim|seqdir> seconds  -- checks reversals, sharp direction changes, heading jumps, off-pavement
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
const src=process.argv[2],dur=+process.argv[3]||120;let seq=null,si=0,t0=Date.now();
if(src!=='sim'){seq=fs.readdirSync(src).filter(f=>/^s\d+\.json$/.test(f)).sort((a,b)=>parseInt(a.slice(1))-parseInt(b.slice(1))).map(f=>JSON.parse(fs.readFileSync(src+'/'+f,'utf8')))}
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>{const u=r.request().url();if(seq&&u.includes('raw.githubusercontent.com')){const k=Math.min(seq.length-1,Math.floor((Date.now()-t0)/25000)),J=seq[k];return r.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'text/plain'},body:JSON.stringify({...J,now:Date.now()-5000,fidsAt:Date.now()})})}return r.abort()});
await p.goto('http://127.0.0.1:8766/index.html');t0=Date.now();if(seq)await p.waitForFunction(()=>/실시간/.test(document.getElementById('stTxt').textContent),null,{timeout:30000});await p.waitForTimeout(1500);
if(!seq)await p.selectOption('#spd','4').catch(()=>{});
const last=new Map(),st={n:0,rev:0,sharp:0,hjA:0,hjG:0,off:0,jumpA:0,jumpG:0};const ex={rev:[],sharp:[],hjA:[],hjG:[],off:[],jumpA:[],jumpG:[]};const DT=.25;
for(let t=0;t<dur;t+=DT){const T=Date.now();const L=await p.evaluate(()=>window.__MV());const now=Date.now(),dt=(now-(last.T||now))/1000;
 for(const q of L){const [id,cs,x,y,trk,alt,ph,rv,path,wt,pv]=q,o=last.get(id);last.set(id,{x,y,trk,alt,ph,rv,dx:o?x-o.x:0,dy:o?y-o.y:0});if(!o||dt<=0)continue;st.n++;
  const dx=x-o.x,dy=y-o.y,d=Math.hypot(dx,dy),air=alt>0,h=trk*Math.PI/180,fw=dx*Math.sin(h)+dy*Math.cos(h);
  if(!air&&ph!=='park'&&!pv){st.off++;ex.off.length<5&&ex.off.push([cs,t,x,y])}
  if(d>(air?400:30)*dt*4/1+ (air?300:20)){air?st.jumpA++:st.jumpG++;(air?ex.jumpA:ex.jumpG).length<5&&(air?ex.jumpA:ex.jumpG).push([cs,t,Math.round(d),ph])}
  if(!air&&d>.3&&!rv&&!o.rv&&fw<-.2*d){st.rev++;ex.rev.length<8&&ex.rev.push([cs,t,x,y,ph,path])}
  const od=Math.hypot(o.dx,o.dy);if(d>.3&&od>.3){const c=(dx*o.dx+dy*o.dy)/(d*od);if(c<-.5&&!(rv!==o.rv)){st.sharp++;ex.sharp.length<8&&ex.sharp.push([cs,t,x,y,ph,rv,path])}}
  const dh=Math.abs(((trk-o.trk+540)%360)-180)/dt;if(air&&dh>12){st.hjA++;ex.hjA.length<8&&ex.hjA.push([cs,t,Math.round(dh),ph,path])}if(!air&&o.alt===0&&dh>90&&d>.2){st.hjG++;ex.hjG.length<8&&ex.hjG.push([cs,t,Math.round(dh),ph,path])}}
 last.T=now;const w=DT*1000-(Date.now()-T);if(w>0)await p.waitForTimeout(w)}
console.log(JSON.stringify(st));for(const k in ex)if(ex[k].length)console.log(k,JSON.stringify(ex[k]));console.log('errors',errs.slice(0,5));await b.close()})();
