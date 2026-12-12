const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:600}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(4500);
const items=JSON.parse(process.argv[4]||'[["KAL","B77W",215,1],["AAR","A359",300,1],["JJA","B738",140,1],["KAL","B748",40,0],["UAE","A388",250,1],["TWB","A333",100,0]]');
const out=process.argv[2]||'/tmp/p3/sheet.png';
const url=await p.evaluate(([items,ppms])=>window.__sheet(items,ppms,1),[items,JSON.parse(process.argv[3]||'[0.5,1,2,4]')]);
require('fs').writeFileSync(out,Buffer.from(url.split(',')[1],'base64'));console.log(errs);await b.close()})();
