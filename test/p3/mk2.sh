#!/bin/bash
cp ${SRCD:-/home/user/mini-icn/src}/{head3.html,s1.js,s2.js,s3.js} /tmp/b10/ && cd /tmp/b10 && ./mk.sh >/dev/null 2>&1 && python3 - <<'PY'
p='/tmp/look5/index.html';s=open(p).read();i=s.rindex('}\n</script>');s=s[:i]+open('/tmp/p3/harness.js').read()+s[i:];open(p,'w').write(s)
PY
curl -s -o /dev/null http://127.0.0.1:8765/ || (cd /tmp/look5 && nohup python3 -m http.server 8765 >/dev/null 2>&1 &)
sleep 1
