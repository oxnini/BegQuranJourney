#!/usr/bin/env python3
"""Rewrite the audio list in sw.js: every lesson/rules clip with a fingerprint of its contents, and one fingerprint for the verse audio.
Phones download only what changed. Run it after adding or changing any mp3.   --check: exit 1 if sw.js is out of date."""
import glob, hashlib, json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
os.chdir(ROOT)
fp = lambda p: hashlib.sha1(open(p, 'rb').read()).hexdigest()[:7]
clips = {os.path.basename(p)[:-4]: fp(p) for p in sorted(glob.glob('audio/*.mp3'))}
verses = hashlib.sha1(''.join(fp(p) for p in sorted(glob.glob('audio/q/*.mp3'))).encode()).hexdigest()[:7]
src = open('sw.js', encoding='utf-8').read()
block = f"/*AUDIO*/\nconst AUDIO={json.dumps(clips, separators=(',', ':'))}, VERSES='{verses}';\n/*END*/"
new = re.sub(r'/\*AUDIO\*/.*?/\*END\*/', lambda m: block, src, flags=re.S)
if '--check' in sys.argv:
    if new != src:
        sys.exit('FAIL sw.js audio list is out of date: run python3 tools/build_sw.py')
    print('PASS sw.js audio list')
elif new != src:
    open('sw.js', 'w', encoding='utf-8').write(new)
    print(f'sw.js: {len(clips)} clips, verses {verses}')
else:
    print('sw.js already up to date')
