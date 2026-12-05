#!/usr/bin/env python3
"""Cut one short Husary clip per Rules-card example, the way the Lesson 17 table (RASM) was cut.

usage: python3 tools/cut_rule_audio.py [--first N] S:A:W [S:A:W ...]
  S:A:W = sura:aya:word (word counted from 1, as quran.com numbers it).
  Writes audio/ruleNN.mp3 (NN from --first, default 1) and prints one RULEA row per clip:
  [word start, run end, 'S:A', 1 if he stops on the word (it ends the verse), phrase start, run end]  (seconds in the file)
  The word button plays word start → run end; the verse button plays phrase start (a word before) → run end.

Source: Sheikh al-Husary, al-Mu'allim (quran.com recitation 12, files on everyayah), with quran.com's word timings.
Nothing is cut off mid-reading: a clip starts with the word (or a word before it) and runs on through the following
words until he pauses (a gap over 400 ms, or the verse end), so a word read on is heard joining the next one and every
clip ends where he really stops. Each ending then rings out for TAIL seconds (his own room sound, then silence), so a
stop sounds like a stop. Start points move to the quietest moment within 120 ms. Mono 22.05 kHz, 48 kbps.
"""
import json, os, subprocess, sys, tempfile
import numpy as np

SR = 22050
PAD = 0.12
GAP = 0.6
PAUSE = 0.4   # a gap this long between words is a pause
TAIL = 0.5    # quiet after his voice stops
RUN = 6       # at most this many words after the example word
SNAP = 0.12
CACHE = os.path.join(tempfile.gettempdir(), 'husary-muallim-cache')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio')


def curl(url, dest=None):
    args = ['curl', '-sSfL', url] + (['-o', dest] if dest else [])
    r = subprocess.run(args, capture_output=True, check=True)
    return r.stdout


def verse(sa):
    os.makedirs(CACHE, exist_ok=True)
    s, a = sa.split(':')
    j = json.loads(curl(f'https://api.quran.com/api/v4/recitations/12/by_ayah/{sa}?fields=segments'))
    segs = j['audio_files'][0]['segments']
    mp3 = os.path.join(CACHE, f'{int(s):03d}{int(a):03d}.mp3')
    if not os.path.exists(mp3):
        curl(f'https://everyayah.com/data/Husary_Muallim_128kbps/{int(s):03d}{int(a):03d}.mp3', mp3)
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return segs, np.frombuffer(pcm, dtype=np.float32)


def energy(x, t0, t1):
    a, b = max(0, int(t0 * SR)), min(len(x), int(t1 * SR))
    return float(np.sqrt(np.mean(x[a:b] ** 2))) if b > a else 0.0


def quietest(x, t, lo=None, hi=None):
    """the quietest 10 ms window within SNAP of t (kept inside lo..hi)"""
    lo = max(0.0, t - SNAP) if lo is None else max(lo, t - SNAP)
    hi = min(len(x) / SR, t + SNAP) if hi is None else min(hi, t + SNAP)
    best, bt = None, t
    for c in np.arange(lo, hi, 0.005):
        e = energy(x, c - 0.005, c + 0.005)
        if best is None or e < best:
            best, bt = e, c
    return float(bt)


def voice_end(x, t):
    """where his voice actually stops after t: the first 150 ms run below a quiet threshold (at most 1.5 s on)"""
    floor = max(0.004, 0.08 * energy(x, t - 0.4, t))
    end = min(len(x) / SR, t + 1.5)
    c = t
    while c < end:
        if energy(x, c, c + 0.15) < floor:
            return c
        c += 0.01
    return end


def words(sa):
    """the verse's words as quran.com prints them, sukoon drawn ۡ as on this site"""
    j = json.loads(curl(f'https://api.quran.com/api/v4/verses/by_key/{sa}?words=true&word_fields=text_uthmani'))
    return {x['position'] - 1: x['text_uthmani'].replace('\u0652', '\u06e1') for x in j['verse']['words'] if x['char_type_name'] == 'word'}


def cut(spec, n):
    s, a, w = spec.split(':')
    sa, w = f'{s}:{a}', int(w) - 1
    segs, x = verse(sa)
    byw = {g[0]: g for g in segs}
    last_w = max(byw)
    ws = byw[w][2] / 1000
    # run on through the next words until he pauses (or the verse ends)
    k = w
    while k < last_w and k - w < RUN and byw[k + 1][2] / 1000 - byw[k][3] / 1000 < PAUSE:
        k += 1
    dur = len(x) / SR
    end = voice_end(x, byw[k][3] / 1000)
    prev = byw.get(w - 1)
    ps = prev[2] / 1000 if prev and ws - prev[3] / 1000 <= GAP else ws
    ps = quietest(x, ps, hi=ws)
    ws = quietest(x, ws, lo=ps)
    c0 = max(0.0, ps - PAD)
    real_end = min(dur, end + TAIL)          # his room sound after the stop, as far as the file goes
    clip = x[int(c0 * SR):int(real_end * SR)].copy()
    fade = int(0.25 * SR)                    # let the room sound die away rather than stop dead
    clip[-fade:] *= np.linspace(1, 0, min(fade, len(clip)))[-len(clip[-fade:]):]
    lead = ps - c0
    if lead < PAD:  # the verse starts on this phrase: add silence so every clip has the same lead-in
        clip = np.concatenate([np.zeros(int((PAD - lead) * SR), dtype=np.float32), clip])
        c0 -= PAD - lead
    if real_end < end + TAIL:
        clip = np.concatenate([clip, np.zeros(int((end + TAIL - real_end) * SR), dtype=np.float32)])
    out = os.path.join(OUT, f'rule{n:02d}.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-b:a', '48k', out], input=clip.astype(np.float32).tobytes(), check=True)
    r = lambda t: round(t - c0, 2)
    wt = words(sa)
    heard = ' '.join(wt[i] for i in range(w + 1, k + 1))
    return f"[{r(ws)},{r(end + TAIL)},'{sa}',{1 if w == last_w else 0},{r(ps)},{r(end + TAIL)}]", heard


def main():
    args = sys.argv[1:]
    first = 1
    if args[:1] == ['--first']:
        first, args = int(args[1]), args[2:]
    rows = [cut(spec, first + i) for i, spec in enumerate(args)]
    for spec, (row, heard) in zip(args, rows):
        print(f'{row},  // {spec}' + (f'  then: {heard}' if heard else ''))


if __name__ == '__main__':
    main()
