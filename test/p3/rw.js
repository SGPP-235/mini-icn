const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(4000);
require('fs').writeFileSync('/tmp/rw/rw.json',JSON.stringify(await p.evaluate(()=>window.__RW())));await b.close()})();
