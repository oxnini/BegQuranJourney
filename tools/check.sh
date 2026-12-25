#!/bin/bash
# Runs the page's own checks (?check) in headless Chrome and prints PASS/FAIL lines.
# Exits 1 if any check fails or the run didn't finish. Set CHECK_URL to test over http (e.g. python3 -m http.server).
cd "$(dirname "$0")/.."
URL="${CHECK_URL:-file://$PWD/nooraniyah-companion.html?check}"
OUT=$("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu \
  --autoplay-policy=no-user-gesture-required --virtual-time-budget=${CHECK_BUDGET:-15000} --dump-dom "$URL" 2>/dev/null \
  | python3 -c 'import sys,re,html; m=re.search(r"<pre id=\"checks\">(.*?)</pre>",sys.stdin.read(),re.S); print(html.unescape(m.group(1)) if m else "")')
echo "$OUT"
if [ -z "$OUT" ] || ! grep -q '^DONE' <<<"$OUT"; then echo "No DONE line: the checks didn't finish"; exit 1; fi
if grep -q '^FAIL' <<<"$OUT"; then exit 1; fi
python3 tools/build_sw.py --check
