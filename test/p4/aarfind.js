const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(4000);await p.selectOption('#selT','13').catch(()=>{});
const P=await p.evaluate(()=>window.__P().filter(q=>/^AAR/.test(q.cs)&&q.ph==='park'));console.log(P.length,JSON.stringify(P.slice(0,4).map(q=>[q.cs,q.t,Math.round(q.x),Math.round(q.y)])));
let k=0;for(const q of P.slice(0,3)){await p.evaluate(v=>document.body.dataset.go=v,q.x+','+q.y+',2.2');await p.waitForTimeout(3500);await p.screenshot({path:'/tmp/aar/map'+(k++)+'.png'})}
console.log(errs);await b.close()})();
