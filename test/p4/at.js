const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(4000);
console.log(JSON.stringify(await p.evaluate(([x,y])=>window.__AT(x,y),[+process.argv[2],+process.argv[3]])));await b.close()})();
