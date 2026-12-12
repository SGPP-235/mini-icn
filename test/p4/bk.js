const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(4000);
for(const k of process.argv.slice(2))console.log(k,JSON.stringify(await p.evaluate(k=>window.__BK(k),k)));await b.close()})();
