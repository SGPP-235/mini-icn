// like base2 but with init flags: node base3.js flagsJSON quality time views
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const logs=[];p.on('console',m=>{const t=m.text();if(t.startsWith('DBG sect'))logs.push(t)});
const F=JSON.parse(process.argv[2]);await p.addInitScript(F=>{Object.assign(window,F);Object.defineProperty(window,'__bn',{get(){return 0},set(v){}})},F);
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(4000);await p.selectOption('#selQ',process.argv[3]);await p.selectOption('#selT',process.argv[4]);await p.waitForTimeout(1500);
for(const v of process.argv[5].split(';')){const R=[];for(let r=0;r<4;r++){logs.length=0;const q=v.split(',');q[0]=+q[0]+r*3;await p.evaluate(v=>document.body.dataset.go=v,q.join(','));await p.waitForTimeout(2200);const L=logs[logs.length-1];if(L)R.push(L.split(' ').slice(4).map(Number))}
 const best=R.sort((a,b)=>a.reduce((x,y)=>x+y,0)-b.reduce((x,y)=>x+y,0))[0];console.log(v,best&&best.join(' '))}await b.close()})();
