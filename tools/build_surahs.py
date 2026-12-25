#!/usr/bin/env python3
"""Build the Surahs tab: surah-data.js and audio/q/SSSAAA.mp3 (one file per verse).

usage: python3 tools/build_surahs.py            text, meanings, word timings and audio for every surah in SURAHS
       python3 tools/build_surahs.py --text     surah-data.js only, reusing the timings already in it
       python3 tools/build_surahs.py --verify   check the Arabic only, write nothing

Text      quran.com Uthmani text (Hafs), written the way this site writes the Madani print: sukoon as ۡ, staggered
          tanween as ࣰ ࣱ ࣲ, and tanween before ب as one vowel with a small meem. Every verse must match two other
          sources letter by letter and mark by mark before anything is written: the King Fahd Complex text
          (quran.com's text_qpc_hafs) and Tanzil's Uthmani text (alquran.cloud).
Meaning   Saheeh International, word for word as quran.com gives it, footnote numbers removed. Word meanings: quran.com.
Reading   Sheikh Mahmoud Khalil al-Husary, al-Mushaf al-Mu'allim (everyayah.com), with quran.com's word timings.
          The long silence at the end of each file is trimmed, silences inside a verse are kept to HOLD seconds, anything
          said after the verse is dropped (114:6 ends with "sadaqa Allahu l-'azim"), and each surah is set to one loudness.
"""
import json, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np

SURAHS = [1] + list(range(78, 115))
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CACHE = os.environ.get('SURAH_CACHE') or os.path.join(tempfile.gettempdir(), 'surah-build-cache')
SR = 22050
LEAD, TAIL = 0.10, 0.45     # quiet kept before and after his voice
LONG, HOLD = 1.0, 0.7       # a silence inside a verse longer than LONG is cut to HOLD
SNAP = 0.12                 # word starts move to the quietest moment this close by
LEVEL = 0.15                # loudness of his voice (95th percentile of 20 ms RMS)
API = 'https://api.quran.com/api/v4'


def get(url, name):
    p = os.path.join(CACHE, name)
    if not os.path.exists(p) or not os.path.getsize(p):
        subprocess.run(['curl', '-sSfL', '--retry', '2', '-m', '60', url, '-o', p + '.part'], check=True)
        os.replace(p + '.part', p)
    return p


def load(url, name):
    with open(get(url, name), encoding='utf-8') as f:
        return json.load(f)


# ---------- text ----------
SIGNS = '\u06d6\u06d7\u06d8\u06d9\u06da\u06db\u06dc\u06de\u06e9'
BASMALA = 'بسمٱللهٱلرحمنٱلرحيم'


def display(t):
    """quran.com's Uthmani encoding -> the marks this site draws"""
    t = t.replace('\u0652', '\u06e1')
    for a, b in (('\u064b\u06ed', '\u08f0'), ('\u064c\u06ed', '\u08f1'), ('\u064d\u06e2', '\u08f2'),               # staggered
                 ('\u064b\u06e2', '\u064e\u06e2'), ('\u064c\u06e2', '\u064f\u06e2'), ('\u064d\u06ed', '\u0650\u06ed')):  # before ب
        t = t.replace(a, b)
    return t


def bare(t, kfc=False):
    """one spelling for comparing sources: no spaces, stop signs or carriers; same marks, in one order"""
    t = re.sub('[\\s\u0640\ufeff\u200c\u200d\u200f\u06e4' + SIGNS + ']', '', t)
    t = t.replace('\u0657', '\u08f0').replace('\u065e', '\u08f1').replace('\u0656', '\u08f2')
    t = t.replace('أٓ', '\u064e\u0654ا').replace('ي\u0655', 'ي\u0654') if kfc else t   # its way of writing ـَٔا, and a hamza under a final yaa (80:37)
    t = t.replace('\u0652', '\u06df') if kfc else t         # and uses the plain sukoon sign for the round zero
    t = t.replace('ي', 'ى').replace('ئ', 'ى\u0654').replace('ؤ', 'و\u0654').replace('أ', 'ا\u0654').replace('إ', 'ا\u0655').replace('آ', 'ا\u0653')
    t = t.replace('\u0621', '\u0654')
    # marks after one letter in a fixed order
    return re.sub('[\u064b-\u065f\u0670\u06e1-\u06ed\u08f0-\u08f2]+', lambda m: ''.join(sorted(m.group())), t)


def letters(t):
    return re.sub('[^\u0621-\u064a\u0671]', '', t).replace('ـ', '').replace('ى', 'ي')


def words_of(v):
    """the verse's words, each stop sign kept with the word before it. quran.com's word list carries the staggered
    tanween but has a slip or two in its hamzas (80:25 اَنَّا), so a word whose letters differ is taken from its verse text."""
    line = []
    for w in v['text_uthmani'].split():
        if line and all(c in SIGNS for c in w):
            line[-1] += ' ' + w
        elif w not in ('\u06de', '\u06e9'):      # hizb and sajda signs on their own are page furniture
            line.append(w)
    out = [w['text_uthmani'].strip() for w in v['words'] if w['char_type_name'] == 'word']
    if len(out) == len(line):
        out = [a if letters(a) == letters(b) else b for a, b in zip(out, line)]
    return [re.sub('\\s*[\u06de\u06e9]\\s*', '', display(w)) for w in out]


def text(s):
    q = load(f'{API}/verses/by_chapter/{s}?words=true&word_fields=text_uthmani,transliteration,translation&fields=text_uthmani&translations=20,57&audio=12&per_page=50', f'q{s}.json')['verses']
    k = load(f'{API}/verses/by_chapter/{s}?words=true&word_fields=text_qpc_hafs,text_uthmani&fields=text_qpc_hafs&per_page=50', f'h{s}.json')['verses']
    t = load(f'https://api.alquran.cloud/v1/surah/{s}/editions/quran-uthmani,en.sahih,en.transliteration', f't{s}.json')['data'][0]
    out, bad = [], []
    for v, kv, tv in zip(q, k, t['ayahs']):
        key = v['verse_key']
        ws = words_of(v)
        glo = [w for w in v['words'] if w['char_type_name'] == 'word']
        if len(ws) != len(glo):
            bad.append(f'{key}: {len(ws)} words, {len(glo)} meanings')
            continue
        mine = bare(''.join(ws))
        kfc = bare(''.join(w['text_qpc_hafs'] for w in kv['words'] if w['char_type_name'] == 'word'), True)
        if mine != kfc:
            bad.append(f'{key}: King Fahd text differs\n   {mine}\n   {kfc}')
        tz = tv['text']
        if v['verse_number'] == 1 and s != 1 and letters(tz).startswith(letters(BASMALA)):
            tz = ' '.join(tz.split()[4:])
        if bare(display(tz)) != mine:
            bad.append(f'{key}: Tanzil differs\n   {mine}\n   {bare(display(tz))}')
        en = next(x['text'] for x in v['translations'] if x['resource_id'] == 20)
        en = re.sub(r'<sup.*?</sup>', '', en)
        assert '<' not in en, key
        out.append({'key': key, 'w': [[w, g['translation']['text'].strip()] for w, g in zip(ws, glo)], 't': en.strip(),
                    'seg': v['audio']['segments']})
    if not (len(q) == len(k) == len(t['ayahs'])):
        bad.append(f'{s}: verse counts differ')
    return t['name'], out, bad


# ---------- audio ----------
def pcm(key):
    s, a = map(int, key.split(':'))
    mp3 = get(f'https://everyayah.com/data/Husary_Muallim_128kbps/{s:03d}{a:03d}.mp3', f'{s:03d}{a:03d}.mp3')
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def rms(x, step):
    n = int(SR * step)
    m = len(x) // n
    return np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1))


def regions(x, gap=0.25):
    """stretches of speech, in seconds; shorter gaps than `gap` don't count"""
    e = rms(x, .02)
    idx = np.where(e > np.percentile(e, 95) * .05)[0]
    if not len(idx):
        return []
    cuts = np.where(np.diff(idx) > gap / .02)[0]
    st, en = np.r_[idx[0], idx[cuts + 1]], np.r_[idx[cuts], idx[-1]]
    return [(a * .02, b * .02 + .02) for a, b in zip(st, en) if (b - a) * .02 > .08]


def quietest(e5, t, lo, hi):
    a, b = int(max(lo, t - SNAP) / .005), int(min(hi, t + SNAP) / .005)
    if b <= a + 1:
        return t
    w = np.convolve(e5[a:b + 1], np.ones(3) / 3, 'same')
    w[0] = w[-1] = np.inf
    return (a + int(np.argmin(w))) * .005


def verse_audio(v):
    """-> samples, word [start, end] and breath points, all on the trimmed timeline"""
    x, seg = pcm(v['key']), [(g[2] / 1000, g[3] / 1000) for g in v['seg']]
    reg, note = regions(x), []
    on, last = reg[0][0], seg[-1][1]
    # his voice for this verse ends with the stretch that holds the last word; clicks or words after a pause are not the verse
    k = max(i for i, r in enumerate(reg) if r[0] < last - .15)
    note += [f"{v['key']}: dropped speech at {r[0]:.1f}-{r[1]:.1f}s, after the verse" for r in reg[k + 1:] if r[1] - r[0] > .3 and r[0] - reg[k][1] > .6]
    if k + 1 < len(reg) and reg[k + 1][0] - reg[k][1] <= .6:
        k += 1                      # the same word, carried over a tiny gap (107:3)
    reg = reg[:k + 1]
    off = reg[-1][1]
    # word starts, moved to the quietest moment nearby, in order; the first is where he starts
    e5, st = rms(x, .005), []
    for i, (a, b) in enumerate(seg):
        st.append(on if i == 0 else quietest(e5, min(a, off - .1), st[-1] + .08, off))
    en = []
    for i, (a, b) in enumerate(seg):
        nx = st[i + 1] if i + 1 < len(st) else off
        # a real pause before the next word (over 0.6 s; a held ṭ or d is shorter): the word ends where his voice does
        stop = [r[1] for r, q in zip(reg, reg[1:]) if q[0] - r[1] > .6 and st[i] < r[1] < nx - .3]
        en.append(stop[0] + .08 if stop else nx)
    # keep [on-LEAD, off+TAIL], and shorten long silences
    c0 = max(0., on - LEAD)
    parts, shift, t, moves, breaths = [], [], c0, [(c0, c0)], []
    for (a, b), (c, d) in zip(reg, reg[1:]):
        if c - b > LONG:
            cut0, cut1 = b + HOLD / 2, c - HOLD / 2
            parts.append(x[int(t * SR):int(cut0 * SR)])
            moves.append((cut1, moves[-1][1] + (cut1 - cut0)))
            breaths.append(cut1)
            t = cut1
    end = min(len(x) / SR, off + TAIL)
    parts.append(x[int(t * SR):int(end * SR)])
    f = int(.012 * SR)
    for i, p in enumerate(parts):
        p = parts[i] = p.copy()
        if i:
            p[:f] *= np.linspace(0, 1, f)
        if i < len(parts) - 1:
            p[-f:] *= np.linspace(1, 0, f)
    fade = min(int(.3 * SR), len(parts[-1]))
    parts[-1][-fade:] *= np.linspace(1, 0, fade)
    at = lambda s: round(max(0., s - next(m for c, m in reversed(moves) if s >= c - 1e-6)), 2)
    return np.concatenate(parts), [[at(max(a, c0)), at(b)] for a, b in zip(st, en)], [at(b) for b in breaths], note


def encode(x, gain, path):
    y = np.clip(x * gain, -.98, .98).astype(np.float32)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '48k', '-map_metadata', '-1', path],
                   input=y.tobytes(), check=True)
    return float(np.abs(x).max() * gain)


# ---------- put it together ----------
def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else ''
    os.makedirs(CACHE, exist_ok=True)
    ch = {c['id']: c for c in load(f'{API}/chapters?language=en', 'chapters.json')['chapters']}
    with ThreadPoolExecutor(6) as ex:
        T = dict(zip(SURAHS, ex.map(text, SURAHS)))
    bad = [b for s in SURAHS for b in T[s][2]]
    n = sum(len(T[s][1]) for s in SURAHS)
    if bad:
        print('\n'.join(bad))
        sys.exit(f'{len(bad)} of {n} verses do not match in all three sources: nothing written')
    print(f'{n} verses in {len(SURAHS)} surahs: Arabic matches in all three sources')
    if mode == '--verify':
        return
    data, out = {}, os.path.join(ROOT, 'surah-data.js')
    old = {}
    if mode == '--text':
        src = open(out, encoding='utf-8').read()
        old = json.loads(src[src.index('{'):src.rindex('}') + 1])
    os.makedirs(os.path.join(ROOT, 'audio', 'q'), exist_ok=True)
    size = secs = 0
    for s in SURAHS:
        name, vs, _ = T[s]
        rows = []
        if mode != '--text':
            with ThreadPoolExecutor(8) as ex:
                A = list(ex.map(verse_audio, vs))
                level = float(np.median([np.percentile(rms(a[0], .02), 95) for a in A]))
                gain = LEVEL / level
                pk = list(ex.map(lambda p: encode(p[1][0], gain, os.path.join(ROOT, 'audio', 'q', f"{s:03d}{p[0] + 1:03d}.mp3")), enumerate(A)))
            for a in A:
                for m in a[3]:
                    print(' ', m)
            if max(pk) > 1.0:
                print(f'  {s}: peaks reach {max(pk):.2f} at gain {gain:.2f}')
        for i, v in enumerate(vs):
            if mode == '--text':
                o = old[str(s)]['v'][i]
                tm, br, dur = [w[2:4] for w in o['w']], o.get('b', []), o['d']
            else:
                tm, br, dur = A[i][1], A[i][2], round(len(A[i][0]) / SR, 2)
                size += os.path.getsize(os.path.join(ROOT, 'audio', 'q', f'{s:03d}{i + 1:03d}.mp3'))
                secs += dur
            r = {'w': [[w, g, *t] for (w, g), t in zip(v['w'], tm)], 't': v['t'], 'd': dur}
            if br:
                r['b'] = br
            rows.append(r)
        c = ch[s]
        data[s] = {'n': c['name_simple'], 'ar': name.replace('سُورَةُ ', '').replace('\u0652', '\u06e1').strip(), 'en': c['translated_name']['name'],
                   'at': {'makkah': 'Makkah', 'madinah': 'Madinah'}[c['revelation_place']], 'v': rows}
    head = ('// Written by tools/build_surahs.py: do not edit by hand.\n'
            '// Each word: [Arabic, meaning, start, end] (seconds in the verse file). d: length. b: where he breathes inside the verse.\n')
    body = ',\n'.join(f'"{s}":' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) for s, d in data.items())
    with open(out, 'w', encoding='utf-8') as f:
        f.write(head + 'window.SURAHS={' + body + '};\n')
    print(f'surah-data.js {os.path.getsize(out) // 1024} KB' + (f'; audio {size / 1e6:.1f} MB, {secs / 60:.0f} min' if size else ''))


if __name__ == '__main__':
    main()
