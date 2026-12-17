// usage: node fpsx.js "x,y,s" time quality "name=expr;;name=expr" -> fps with each function replaced in turn
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());
await p.goto('http://127.0.0.1:'+(process.env.PORT||8765)+'/index.html');await p.waitForTimeout(4000);
await p.selectOption('#selQ',process.argv[4]||'mid');if(process.argv[3])await p.selectOption('#selT',process.argv[3]);
await p.evaluate(v=>document.body.dataset.go=v,process.argv[2]);await p.waitForTimeout(4000);
const fps=()=>p.evaluate(()=>new Promise(r=>{let n=0;const t0=performance.now();const f=()=>{n++;if(performance.now()-t0<3000)requestAnimationFrame(f);else r(n/3)};requestAnimationFrame(f)}));
console.log('base',(await fps()).toFixed(1));
for(const s of (process.argv[5]||'').split(';;').filter(Boolean)){const i=s.indexOf('='),nm=s.slice(0,i),ex=s.slice(i+1);await p.evaluate(([nm,ex])=>{window.__sv=window.__EV(nm);window.__EV(nm+'='+ex)},[nm,ex]);await p.waitForTimeout(300);console.log(nm.padEnd(12),(await fps()).toFixed(1));await p.evaluate(nm=>window.__EV(nm+'=window.__sv'),nm)}
console.log('base',(await fps()).toFixed(1),errs.slice(0,3));await b.close()})();
