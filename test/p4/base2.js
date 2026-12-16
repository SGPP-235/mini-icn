// usage: node base2.js quality time "x,y,s;..."  -> base-layer redraw ms for each view (sum of its sections)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const logs=[];p.on('console',m=>{const t=m.text();if(t.startsWith('DBG sect'))logs.push(t)});
await p.addInitScript(()=>{Object.defineProperty(window,'__bn',{get(){return 0},set(v){}})});
await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(4000);await p.selectOption('#selQ',process.argv[2]);await p.selectOption('#selT',process.argv[3]);await p.waitForTimeout(1500);
for(const v of process.argv[4].split(';')){const best=[];for(let r=0;r<4;r++){logs.length=0;const q=v.split(',');q[0]=+q[0]+r*3;await p.evaluate(v=>document.body.dataset.go=v,q.join(','));await p.waitForTimeout(2200);const L=logs[logs.length-1];if(!L)continue;const a=L.split(' ').slice(4).map(Number);a.forEach((x,i)=>best[i]=Math.min(best[i]??1e9,x))}
 console.log(v.padEnd(18),'total',best.reduce((a,b)=>a+b,0),'| land',best[2],'bld',best[6],'lights',best[9],'|',best.join(' '))}
await b.close()})();
