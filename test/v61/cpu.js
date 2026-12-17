// usage: node cpu.js "x,y,s" time quality [secs] [port]  -> top self-time functions while idle
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());
await p.goto('http://127.0.0.1:'+(process.argv[6]||8765)+'/index.html');await p.waitForTimeout(4000);
await p.selectOption('#selQ',process.argv[4]||'mid');if(process.argv[3])await p.selectOption('#selT',process.argv[3]);
await p.evaluate(v=>document.body.dataset.go=v,process.argv[2]);await p.waitForTimeout(4000);
const c=await p.context().newCDPSession(p);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:500});await c.send('Profiler.start');
const secs=+process.argv[5]||5;const fr=await p.evaluate(s=>new Promise(r=>{let n=0;const t0=performance.now();const f=()=>{n++;if(performance.now()-t0<s*1000)requestAnimationFrame(f);else r(n/s)};requestAnimationFrame(f)}),secs);
const {profile}=await c.send('Profiler.stop');const self=new Map();const dt=profile.timeDeltas,ids=profile.samples,byId=new Map(profile.nodes.map(n=>[n.id,n]));let tot=0;
for(let i=0;i<ids.length;i++){const n=byId.get(ids[i]),k=n.callFrame.functionName||('(anon:'+n.callFrame.lineNumber+')');self.set(k,(self.get(k)||0)+dt[i]);tot+=dt[i]}
const top=[...self].sort((a,b)=>b[1]-a[1]).slice(0,+process.argv[7]||22);console.log('fps',fr.toFixed(1),'errs',errs.slice(0,3));for(const [k,v] of top)console.log((v/1000/secs).toFixed(1).padStart(7),'ms/s',k);await b.close()})();
