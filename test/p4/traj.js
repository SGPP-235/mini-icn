// node traj.js out.json seconds : records every aircraft's track in the simulation (speed x4)
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(1500);await p.selectOption('#spd','4').catch(()=>{});
const tr={},rw=await p.evaluate(()=>window.__RW());for(let t=0;t<+process.argv[3];t+=.5){for(const q of await p.evaluate(()=>window.__MV())){(tr[q[0]]=tr[q[0]]||[]).push([q[2],q[3],q[5],q[7]])}await p.waitForTimeout(500)}
fs.writeFileSync(process.argv[2],JSON.stringify({tr,rw}));await b.close()})();
