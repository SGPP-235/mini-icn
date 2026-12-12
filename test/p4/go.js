// usage: node go.js "x,y,s;x,y,s" time outprefix
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(4000);
if(process.argv[3])await p.selectOption('#selT',process.argv[3]);
const V=process.argv[2].split(';');let i=0;for(const v of V){await p.evaluate(v=>document.body.dataset.go=v,v);await p.waitForTimeout(2500);await p.screenshot({path:`${process.argv[4]||'/tmp/p4/g'}${i++}.png`})}
console.log(errs.slice(0,5));await b.close()})();
