// usage: node cpul.js "x,y,s" time quality fn -> hottest source lines inside one function (line numbers of the built page)
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(4000);
await p.selectOption('#selQ',process.argv[4]||'mid');if(process.argv[3])await p.selectOption('#selT',process.argv[3]);await p.evaluate(v=>document.body.dataset.go=v,process.argv[2]);await p.waitForTimeout(5000);
const c=await p.context().newCDPSession(p);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:300});await c.send('Profiler.start');await p.waitForTimeout(6000);
const {profile}=await c.send('Profiler.stop');const src=fs.readFileSync('/tmp/look5/index.html','utf8').split('\n');const L=new Map();
for(const n of profile.nodes)if(n.callFrame.functionName===process.argv[5])for(const t of n.positionTicks||[])L.set(t.line,(L.get(t.line)||0)+t.ticks);
const tot=[...L.values()].reduce((a,b)=>a+b,0);console.log('ticks',tot);for(const [ln,t] of [...L].sort((a,b)=>b[1]-a[1]).slice(0,8))console.log(String(t).padStart(6),ln,(src[ln-1]||'').slice(0,150));await b.close()})();
