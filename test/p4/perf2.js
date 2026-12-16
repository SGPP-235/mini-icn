// usage: node perf2.js quality time "x,y,s;..."  -> render ms per frame and base-layer ms for each view
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const logs=[];p.on('console',m=>{const t=m.text();if(t.startsWith('DBG perf')||t.startsWith('DBG sect'))logs.push(t)});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(4000);await p.selectOption('#selQ',process.argv[2]);await p.selectOption('#selT',process.argv[3]);
for(const v of process.argv[4].split(';')){await p.evaluate(v=>document.body.dataset.go=v,v);await p.waitForTimeout(2500);logs.length=0;await p.waitForTimeout(10500);
 const pf=logs.filter(t=>t.startsWith('DBG perf')).map(t=>+/render ms ([\d.]+)/.exec(t)[1]),sc=logs.filter(t=>t.startsWith('DBG sect')).map(t=>t.split(' ').slice(4).map(Number).reduce((a,b)=>a+b,0));
 console.log(v.padEnd(18),'render ms',pf.map(x=>x.toFixed(1)).join(' '),'| base ms',sc.slice(-3).join(' '))}
console.log(errs.slice(0,3));await b.close()})();
