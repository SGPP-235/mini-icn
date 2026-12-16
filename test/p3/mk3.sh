#!/bin/bash
# debug build with the dropped draw-order rules exposed as window.__DROP
cp ${SRCD:-/home/user/mini-icn/src}/{head3.html,s1.js,s2.js,s3.js} /tmp/b10/ && python3 - <<'PY'
p='/tmp/b10/s1.js';s=open(p).read()
s=s.replace("if(mi===st.length-1){del(b,c);continue}del(st[mi][0],st[mi+1][0]);","if(mi===st.length-1){(window.__DROP=window.__DROP||[]).push([b,c,mw,st.slice(i0).map(e=>e[0])]);del(b,c);continue}(window.__DROP=window.__DROP||[]).push([st[mi][0],st[mi+1][0],mw,st.slice(i0).map(e=>e[0]).concat([c])]);del(st[mi][0],st[mi+1][0]);",1)
open(p,'w').write(s)
PY
cd /tmp/b10 && ./mk.sh >/dev/null 2>&1 && python3 - <<'PY'
p='/tmp/look5/index.html';s=open(p).read();i=s.rindex('}\n</script>');s=s[:i]+open('/tmp/p3/harness.js').read()+s[i:];open(p,'w').write(s)
PY
