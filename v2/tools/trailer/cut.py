#!/usr/bin/env python3
"""The cut of the trailer. All of it is in this file: which take, from which frame, how long, which words, which music.

  python3 cut.py stills   out.jpg      a numbered sheet of the whole cut, one picture every half second (or: stills out.jpg 600-900 6)
  python3 cut.py sound                 renders the tracks and mixes them
  python3 cut.py film     out.mp4      draws and encodes the picture and joins the sound
Takes are folders of f00000.jpg (360 x 640, 60 a second) with a log of their sound calls, see README.md. TAKES, WORK and PAGE come from the environment."""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
TAKES, WORK = os.environ.get('TAKES', '/tmp/trailer/takes'), os.environ.get('WORK', '/tmp/trailer/work')
PAGE = os.environ.get('PAGE', os.path.join(HERE, '../../night.html'))
W, H, FPS = 360, 640, 60
os.makedirs(WORK, exist_ok=True)

SHOTS, WORDS, MUSIC, EXTRA, TITLES = [], [], [], [], {}
now = 0


def shot(take, a, n, speed=1.0, mute=False, **o):
    """n frames of the film from frame a of a take. take None is black."""
    global now
    SHOTS.append(dict(t=now, n=int(n), take=take, a=a, speed=speed, mute=mute, **o))
    now += int(n)


def words(name, lines, at, n, y=262, back=True, wipe=10, **o):
    TITLES[name] = dict(lines=lines, y=y, back=back, **o)
    WORDS.append((at, n, name, wipe))


GAIN = {'title': 0.42, 'hunt2': 2.1, 'duel': 1.5, 'liar': 1.35, 'hunt5': 1.35}      # the cues are not equally loud: this makes the first blow louder than the quiet before it
LEVEL = []


def music(at, *a):
    MUSIC.append((at, *a))
    if a[0] == 'music' and a[1]: LEVEL.append((at / FPS, GAIN[a[1]]))


def sfx(at, name, **o): EXTRA.append((at, 'sfx', name, o))


# ------------------------------------------------------------------ A. he is already inside
music(0, 'music', 'title', 0.4)
shot(None, 0, 14)
words('inside', [['HE IS ALREADY', 19], ['INSIDE.', 30, 'white']], now + 44, 96, y=226)
shot('front', 8, 150, 0.55)
shot('front', 91, 128, 0.78)
words('rooms', [['TWENTY-THREE', 21], ['ROOMS.', 30, 'white']], now - 72, 72, y=226)
words('doors', [['TWO DOORS.', 24], ['YOU TAKE ONE.', 22, 'white']], now + 6, 68, y=128, back=False)
shot(None, 0, 74)
shot('front', 938, 156)
shot('front', 1158, 44)
shot('front', 1896, 114)
DROP = now                                                             # his feint, your strike: the first blow is the first beat

# ------------------------------------------------------------------ B. the rooms, on the beat. The Hunt's own band plays 132 a minute here and in the hunt
music(DROP - 50, 'music', None, 0.5)
music(DROP - 3, 'H.on'); music(DROP - 3, 'H.state', dict(stage=2, danger=1, k=0.6)); music(DROP - 3, 'music', 'hunt2', 0.02)
BEAT = 60 * 60 / 132.0                                                 # frames in a beat, not a whole number: each cut goes to the nearest frame
seen, at = [], 0.0


def room(take, hit, beats, lead=0, count=True):
    """a room for some beats; its blow lands `lead` frames after the cut"""
    global at
    at += beats; n = round(DROP + at * BEAT) - now
    if count:
        seen.append(take); k = str(len(seen))
        WORDS.append((now, n, 'n' + k, 0)); TITLES['n' + k] = dict(lines=[[k, 24, 'white']], y=14, x=166, align='right', back=True)
    shot(take, hit - lead, n)


words('strike', [['STRIKE.', 34, 'white']], now, round(4 * BEAT), y=266, wipe=5)
room('front', 2010, 2); room('kiln', 1218, 2, 3)
words('guard', [['GUARD.', 34, 'white']], now, round(4 * BEAT), y=266, wipe=5)
room('sundial', 270, 2, 27); room('nave0', 279, 2, 27)
words('feint', [['FEINT.', 34, 'white']], now, round(4 * BEAT), y=266, wipe=5)
room('stage', 236, 2, 27); room('feast', 302, 2, 4)
for r, hit, lead in (('bell', 1350, 27), ('moon', 600, 18), ('wake', 973, 38), ('organ', 479, 0), ('leak', 1368, 27), ('hoist', 264, 27), ('bridge', 414, 0), ('oath', 520, 27)):
    room(r, hit, 2, lead)
for r, hit, lead in (('ice', 469, 3), ('quarry', 394, 3), ('penance', 342, 0), ('fever', 293, 3), ('scales', 499, 4), ('sleeper', 573, 0), ('cloister', 233, 0), ('bones', 1650, 0)):
    room(r, hit, 1, lead)
room('draught', 120, 1, 2)
for r, hit in (('kiln', 484), ('organ', 297), ('bell', 436), ('sundial', 96), ('leak', 496), ('moon', 301)):
    room(r, hit, 0.5, 2, False)
BREAK = now
assert len(seen) == 23 and len(set(seen)) == 23, seen

# ------------------------------------------------------------------ C. then his life is in your hand
music(BREAK, 'music', None, 0.02)
shot(None, 0, 50)
words('yours', [['THEN HIS LIFE', 20], ['IS YOURS.', 30, 'white']], now + 34, 106, y=232)
shot('d_break', 424, 140, mute=True)
shot('d_break', 601, 66)
THREE = now
words('break', [['BREAK HIM.', 32, 'red']], now, 74, y=262, wipe=4)
shot('d_break', 770, 74)
words('letup', [['LET HIM UP.', 32, 'gold']], now, 74, y=262, wipe=4)
shot('d_letup', 777, 40); shot('d_letup', 958, 34)
words('betray', [['BETRAY HIM.', 32, 'violet']], now, 84, y=262, wipe=4)
shot('d_betray', 926, 84)
sfx(THREE, 'big_bell', pitch=0.7); sfx(THREE, 'final_blow', pitch=0.6, vol=0.7)
sfx(THREE + 74, 'big_bell', pitch=0.8); sfx(THREE + 74, 'final_blow', pitch=0.65, vol=0.7)
sfx(THREE + 148, 'big_bell', pitch=0.6); sfx(THREE + 148, 'final_blow', pitch=0.5, vol=0.7)

# ------------------------------------------------------------------ D. what you do decides
words('do', [['WHAT YOU DO', 24], ['DECIDES', 24, 'white']], now + 8, 72, y=126, back=False)
shot(None, 0, 84)
words('who', [['WHO WAITS', 24, 'white'], ['BEHIND THE', 20], ['LAST DOOR.', 26, 'white']], now, 92, y=106, back=False)
sfx(now, 'big_bell', pitch=0.55, vol=0.6)
shot(None, 0, 96)

# ------------------------------------------------------------------ E. the four who wait
music(now - 40, 'music', 'duel', 0.3)
words('duel', [['THE DUEL', 32, 'white']], now + 4, 90, y=262)
shot('duel1', 166, 76)
shot('duel1', 462, 86, 1.0); shot('duel1', 548, 26)
shot('duel1', 1192, 40)
shot('duel2', 498, 40); shot('duel2', 581, 30)
shot('duel3', 98, 118)
music(now, 'music', 'liar', 0.05)
words('liar', [['THE LIAR', 32, 'white']], now + 2, 84, y=262)
shot('liar', 148, 100)
shot('liar', 2264, 66)
shot('liar', 2932, 62)
shot('liar', 5522, 46)
shot('liar', 6752, 62)
music(now, 'music', None, 0.02)
CRUEL = now
words('cruel', [['THE CRUEL', 32, 'white']], now + 14, 96, y=262)
shot('cruel', 196, 110, clip='cruel.mp4'); shot('cruel', 428, 72, clip='cruel.mp4')
shot('cruel', 6086, 140, clip='cruel.mp4'); shot('cruel', 6366, 78, clip='cruel.mp4')
words('hunt', [['THE HUNT', 32, 'white']], now + 2, 84, y=262)
shot('hu5', 2060, 88)
HUNT = now
music(HUNT - 3, 'H.state', dict(stage=5, danger=1, k=1)); music(HUNT - 3, 'music', 'hunt5', 0.02)
at = 0.0


def beats(take, a, n, **o):
    global at
    at += n; shot(take, a, round(HUNT + at * BEAT) - now, **o)


for s in (('hu5', 2148, 1), ('hu1', 3742, 2), ('hu3', 2416, 2), ('hu3', 2562, 2), ('hu3', 2637, 2), ('hu3', 2728, 1), ('hu3', 2900, 2), ('hu3', 3084, 2), ('hu4', 3717, 1), ('hu4', 3739, 2),
          ('hu3', 4934, 1), ('hu3', 5352, 1), ('hu3', 5398, 2), ('hu5', 3994, 1), ('hu5', 4386, 2)):
    beats(*s)
for s in (('kiln', 1220), ('d_letup', 778), ('duel2', 888), ('d_betray', 930), ('organ', 481), ('cruel', 6200), ('bones', 1652), ('sundial', 272), ('d_break', 775), ('liar', 2318), ('wake', 974), ('sleeper', 575)):
    beats(*s, 0.5, clip='' if s[0] == 'cruel' else None)
END = now
music(END, 'music', None, 0.02)
shot('hu5', 4984, 28); shot('hu5', 5012, 96, 1.0)

# ------------------------------------------------------------------ F. the mask
words('wear', [['SOMEONE HAS', 22], ['TO WEAR IT.', 24, 'white']], now + 26, 84, y=128, back=False)
shot(None, 0, 116)
shot('mask', 350, 90)
shot('mask', 446, 34)
sfx(now, 'whoosh_f', pitch=0.5); sfx(now + 25, 'final_blow', pitch=0.45, vol=0.8)
shot('mask', 533, 25)
shot(None, 0, 40)

# ------------------------------------------------------------------ G. the name
music(now - 10, 'music', 'title', 0.2)
shot('front', 184, 70)
shot('front', 254, 46, keep=(252, 540))                                # the lower rows stay as they were before the buttons came
sfx(now, 'final_blow', pitch=0.6); sfx(now, 'big_bell', pitch=0.6)
words('name', [['SHOW ME', 54, 'white'], ['MY RIVAL', 54, 'white']], now, 150, y=112, back=False, wipe=0)
words('shell', [['TANGOSHELL', 12]], now + 40, 110, y=232, back=False)
shot(None, 0, 150)
shot(None, 0, 30, fade=True)
TOTAL = now


# ------------------------------------------------------------------ picture
def take_dir(t): return os.path.join(TAKES, t)


_cache = {}


def load(take, k):
    key = (take, k)
    if key not in _cache:
        if len(_cache) > 40: _cache.clear()
        _cache[key] = np.asarray(Image.open(os.path.join(take_dir(take), 'f%05d.jpg' % k)).convert('RGB'))
    return _cache[key]


_t = {}


def title(name, v):
    if (name, v) not in _t:
        _t[name, v] = np.asarray(Image.open(os.path.join(WORK, 'titles', '%s_%d.png' % (name, v))).convert('RGBA').resize((W, H), Image.NEAREST))
    return _t[name, v]


def frame(i):
    s = next(s for s in reversed(SHOTS) if s['t'] <= i); j = i - s['t']
    if s['take'] is None:
        im = np.zeros((H, W, 3), np.uint8); im[:] = (5, 6, 10)
        if s.get('fade'):
            p = frame(s['t'] - 1); im = (p.astype(np.uint16) * max(0, 24 - j) // 24).astype(np.uint8)
    else:
        im = load(s['take'], s['a'] + int(j * s['speed'])).copy()
        if s.get('keep'): k, y = s['keep']; im[y:] = load(s['take'], k)[y:]
    for a, n, name, wipe in WORDS:
        if a <= i < a + n:
            t = title(name, (i * 7 // 60) % 3); al = t[..., 3] > 127
            if wipe and i - a < wipe: al = al.copy(); al[:, int(W * (i - a + 1) / (wipe + 1)):] = False
            im[al] = t[..., :3][al]
    return im


def titles():
    f = os.path.join(WORK, 'titles.json'); s = json.dumps(TITLES)
    if os.path.exists(f) and open(f).read() == s: return
    open(f, 'w').write(s); subprocess.run(['node', os.path.join(HERE, 'titles.js'), PAGE, f, os.path.join(WORK, 'titles')], check=True)


def stills(out, span=None, step='30'):
    titles(); a, b = map(int, (span or '0-%d' % TOTAL).split('-')); fr = list(range(a, min(b, TOTAL), int(step))); c, w, h = 16, 120, 226
    sheet = Image.new('RGB', (c * w, (len(fr) + c - 1) // c * h)); d = ImageDraw.Draw(sheet)
    for k, i in enumerate(fr):
        x, y = k % c * w, k // c * h; sheet.paste(Image.fromarray(frame(i)).resize((w - 2, 211), Image.BOX), (x, y)); d.text((x + 2, y + 212), '%d  %.1f' % (i, i / FPS), fill=(255, 220, 0))
    sheet.save(out, quality=85)


# ------------------------------------------------------------------ sound
def calls(take):
    f = os.path.join(TAKES, take, 'log.json')
    if os.path.exists(f): return [(e[0], *e[1:]) for e in json.load(open(f))['au'] if e[1] == 'sfx']
    f = os.path.join(TAKES, take + '.json')
    if os.path.exists(f): return [(e[0] * FPS, *e[1:]) for e in json.load(open(f))['au'] if e[1] == 'sfx']
    return []


def sound():
    sec = TOTAL / FPS + 0.5; rooms, hunt = list(EXTRA), [(0, 'H.on')]
    for s in SHOTS:
        if not s['take'] or s['mute']: continue
        for e in calls(s['take']):
            q = (e[0] - s['a']) / s['speed']
            if -1.5 <= q < s['n'] - 2: (hunt if s['take'].startswith('hu') else rooms).append((s['t'] + max(0, q), *e[1:]))
    rooms.append((0, 'place', 1)); hunt.append((0, 'place', 8)); jobs = []
    for name, ev in (('music', MUSIC), ('rooms', rooms), ('hunt', hunt)):
        ev = sorted(ev, key=lambda e: e[0]); json.dump(dict(sec=sec, script=[[round(e[0] / FPS, 4), *e[1:]] for e in ev]), open(os.path.join(WORK, name + '.json'), 'w'))
        jobs.append(subprocess.Popen(['node', os.path.join(HERE, 'sound.js'), os.path.join(WORK, name + '.json'), os.path.join(WORK, name + '.wav')]))
    if any([j.wait() for j in jobs]): sys.exit('sound failed')
    inp, fl, mix = [], [], []
    env = '0'
    for t, g in LEVEL: env = 'if(gte(t,%.3f),%s,%s)' % (t, g, env)
    vol = dict(music=env, rooms=0.85, hunt=0.85)
    for i, n in enumerate(('music', 'rooms', 'hunt')): inp += ['-i', os.path.join(WORK, n + '.wav')]; fl.append("[%d]volume='%s':eval=frame[s%d]" % (i, vol[n], i)); mix.append('[s%d]' % i)
    for s in SHOTS:                                                    # takes that are films bring their own sound
        if not s.get('clip'): continue
        i = len(mix); a = s['a'] / FPS if s['a'] < 6000 else 100 + (s['a'] - 6000) / FPS; d = s['n'] / FPS
        inp += ['-ss', '%.4f' % a, '-t', '%.4f' % d, '-i', os.path.join(TAKES, s['clip'])]
        fl.append('[%d:a]aresample=44100,afade=t=in:d=0.02,afade=t=out:st=%.3f:d=0.06,volume=1.15,adelay=%d:all=1[s%d]' % (i, d - 0.06, s['t'] * 1000 // FPS, i)); mix.append('[s%d]' % i)
    fl.append(''.join(mix) + 'amix=inputs=%d:normalize=0:duration=first,volume=-2.5dB,alimiter=limit=0.58:attack=2:release=60:level=false:latency=1,afade=t=out:st=%.2f:d=0.9[o]' % (len(mix), TOTAL / FPS - 0.9))
    subprocess.run(['ffmpeg', '-y', '-v', 'error', *inp, '-filter_complex', ';'.join(fl), '-map', '[o]', '-t', '%.4f' % (TOTAL / FPS), '-ar', '48000', '-c:a', 'pcm_s24le', os.path.join(WORK, 'mix.wav')], check=True)


def film(out):
    titles(); p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', str(FPS), '-i', '-', '-i', os.path.join(WORK, 'mix.wav'), '-vf', 'scale=1080:1920:flags=neighbor:out_color_matrix=bt709:out_range=tv',
                                   '-c:v', 'libx264', '-preset', os.environ.get('PRESET', 'fast'), '-crf', os.environ.get('CRF', '22'), '-maxrate', '9M', '-bufsize', '18M', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                                   '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for i in range(TOTAL): p.stdin.write(frame(i).tobytes())
    p.stdin.close(); sys.exit(p.wait())


if __name__ == '__main__':
    print('%d frames, %.1f s. drop %.2f, three %.2f, hunt %.2f, end %.2f' % (TOTAL, TOTAL / FPS, DROP / FPS, THREE / FPS, HUNT / FPS, END / FPS))
    if len(sys.argv) > 1: dict(stills=stills, sound=sound, film=film)[sys.argv[1]](*sys.argv[2:])
