#!/bin/bash
# usage: preptime.sh srcdir  -> builds debug page with timing around the building draw-order block and prints it
cp ${1:-/home/user/mini-icn/src}/{head3.html,s1.js,s2.js,s3.js} /tmp/b10/ && python3 - <<'PY'
p='/tmp/b10/s1.js';s=open(p).read()
for mk in[' // draw order of buildings',' // draw order of ordinary buildings']:
    if mk in s:s=s.replace(mk,' const __P0=performance.now();'+mk,1);break
s=s.replace(' if(TOWER)M.bld.push(TOWER);M.bld.sort(',' console.error("DBG prep order ms",(performance.now()-__P0).toFixed(0),M.bld.filter(b=>b.kind==="clip").length);if(TOWER)M.bld.push(TOWER);M.bld.sort(',1)
open(p,'w').write(s)
PY
cd /tmp/b10 && ./mk.sh >/dev/null 2>&1 && python3 - <<'PY'
p='/tmp/look5/index.html';s=open(p).read();i=s.rindex('}\n</script>');s=s[:i]+open('/tmp/p3/harness.js').read()+s[i:];open(p,'w').write(s)
PY
