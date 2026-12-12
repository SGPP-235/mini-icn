const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(2500);
console.log(JSON.stringify(await p.evaluate(()=>window.__ONLYREM(10))));console.log(JSON.stringify(await p.evaluate(()=>window.__ARRREM(8))));await p.selectOption('#spd','4').catch(()=>{});
const tr={},dur=+process.argv[2]||60;let off=0,n=0;for(let t=0;t<dur;t+=.25){for(const q of await p.evaluate(()=>window.__MV())){if(q[5]>0)continue;(tr[q[1]]=tr[q[1]]||[]).push([q[2],q[3],q[7],q[4]]);if(q[6]!=='park'){n++;if(!q[10])off++}}await p.waitForTimeout(250)}
fs.writeFileSync('/tmp/p4/rem_tr.json',JSON.stringify(tr));console.log('samples',n,'off',off,'errors',errs.slice(0,4));await b.close()})();
