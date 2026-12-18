#!/bin/bash
# Recreates the scratch folders the test scripts expect (/tmp/b10, /tmp/look5, /tmp/p3, /tmp/p4, /tmp/seq2, /tmp/v61 to /tmp/v66, /tmp/prof).
# Run from anywhere: bash test/setup.sh
set -e
T="$(cd "$(dirname "$0")" && pwd)"; R="$(dirname "$T")"
mkdir -p /tmp/b10 /tmp/look5 /tmp/p3 /tmp/p4 /tmp/seq2 /tmp/v61 /tmp/v62 /tmp/v63 /tmp/v65 /tmp/v66 /tmp/prof
cp "$T"/b10/* /tmp/b10/ && chmod +x /tmp/b10/mk.sh
cp "$T"/p3/* /tmp/p3/ && chmod +x /tmp/p3/mk2.sh
cp "$T"/p4/* /tmp/p4/
cp "$T"/seq2/* /tmp/seq2/
cp "$T"/v61/* /tmp/v61/
cp "$T"/v62/* /tmp/v62/
cp "$T"/v63/* /tmp/v63/
cp "$T"/v65/* /tmp/v65/
cp "$T"/v66/* /tmp/v66/
cp "$R"/map.json "$R"/hill.png "$R"/sea.png /tmp/look5/
# the scripts were written with the repository at /home/user/mini-icn
if [ "$R" != /home/user/mini-icn ]; then
  grep -rl "/home/user/mini-icn" /tmp/p3 /tmp/p4 /tmp/v61 /tmp/v62 /tmp/v63 /tmp/v65 /tmp/v66 | xargs -r sed -i "s#/home/user/mini-icn#$R#g"
fi
echo "ready: bash /tmp/p3/mk2.sh builds the debug page and serves it on http://127.0.0.1:8765"
