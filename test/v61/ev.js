// usage: node ev.js "<js expr evaluated in page scope>" [wait ms] [port]
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:'+(process.argv[4]||8765)+'/index.html');await p.waitForTimeout(+process.argv[3]||5000);
const r=await p.evaluate(s=>window.__EV(s),process.argv[2]);console.log(typeof r==='string'?r:JSON.stringify(r));if(errs.length)console.log(errs.slice(0,3));await b.close()})();
