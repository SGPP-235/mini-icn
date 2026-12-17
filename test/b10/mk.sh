#!/bin/bash
# assemble preview build with debug hooks
cd /tmp/b10 && cat head3.html s1.js s2.js s3.js > /tmp/look5/index.html && python3 - <<'PY'
s=open('/tmp/look5/index.html').read()
s=s.replace("prep(JSON.parse(new TextDecoder().decode(buf)));initVehicles()}","prep(JSON.parse(new TextDecoder().decode(buf)));initVehicles();console.error('DBG veh',VEH.length,VL.length,PARK.length,M.curb.length,JSON.stringify(M.tc),JSON.stringify(M.t2c),JSON.stringify(M.bridges.map(b=>b.c)))}",1)
d=open('/tmp/b10/dbg.js').read();i=s.rindex('}\n</script>');s=s[:i]+d+s[i:]
s=s.replace("tick(dt);render();requestAnimationFrame(frame)}","tick(dt);const __t0=performance.now();render();window.__rt=(window.__rt||0)+performance.now()-__t0;window.__fn=(window.__fn||0)+1;if(now-(window.__ft||0)>5000){if(window.__ft)console.error('DBG perf fps',(window.__fn/5).toFixed(1),'render ms',(window.__rt/window.__fn).toFixed(1),'s',view.s.toFixed(3));window.__ft=now;window.__fn=0;window.__rt=0}requestAnimationFrame(frame)}",1)
# base redraw (v61: drawn a few ms per frame by the generator renderBaseG): script time and number of frames per finished base
a="if(r.done)BG=null}"
assert a in s
s=s.replace(a,"window.__bt=(window.__bt||0)+performance.now()-t0;window.__bf=(window.__bf||0)+1;if(r.done){if((window.__bn=(window.__bn||0)+1)<40)console.error('DBG sect s',bv.s.toFixed(2),Math.round(window.__bt),window.__bf);window.__bt=0;window.__bf=0}"+a,1)
open('/tmp/look5/index.html','w').write(s)
PY
