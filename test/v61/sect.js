// usage: node sect.js quality time "x,y,s;..." -> time per section of the base picture (after python3 mkprof2.py; page served on 8766)
const {chromium}=require('playwright');const names=require('/tmp/prof/names.json');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8766/index.html');await p.waitForTimeout(5000);await p.selectOption('#selQ',process.argv[2]||'mid');await p.selectOption('#selT',process.argv[3]||'13');await p.waitForTimeout(2500);
for(const v of (process.argv[4]||'420,-520,0.169').split(';')){await p.evaluate(v=>document.body.dataset.go=v,v);await p.waitForTimeout(3500);await p.evaluate(()=>{window.__SL=[];window.__EV('dirty=true')});await p.waitForTimeout(2500);
const r=await p.evaluate(()=>window.__SL);const agg=new Map();let tot=0,mx=0;for(const [i,d] of r){agg.set(i,(agg.get(i)||0)+d);tot+=d;mx=Math.max(mx,d)}
console.log('==',v,'total',tot.toFixed(0),'ms, steps',r.length,'longest',mx.toFixed(0));for(const [i,d] of [...agg].sort((a,b)=>b[1]-a[1]).slice(0,+process.argv[5]||12))console.log(d.toFixed(0).padStart(6),i<0?'(start: setup, sea, land)':names[i])}
console.log(errs.slice(0,3));await b.close()})();
