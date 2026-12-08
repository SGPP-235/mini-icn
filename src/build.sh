#!/bin/sh
# Rebuild index.html from the sources: the page is plain HTML with one inline script made of three parts.
cd "$(dirname "$0")" && cat head3.html s1.js s2.js s3.js > ../index.html
