// usage: node shot.js "x,y,s" time out.png "<js to eval before>" [quality] [wait]
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(4000);await p.selectOption('#selQ',process.argv[6]||'high');await p.selectOption('#selT',process.argv[3]);
if(process.argv[5]){const r=await p.evaluate(s=>window.__EV(s),process.argv[5]);console.log(JSON.stringify(r))}
await p.evaluate(v=>document.body.dataset.go=v,process.argv[2]);await p.waitForTimeout(+process.argv[7]||4000);await p.screenshot({path:process.argv[4],clip:{x:0,y:46,width:968,height:804}});console.log(errs.slice(0,5));await b.close()})();
