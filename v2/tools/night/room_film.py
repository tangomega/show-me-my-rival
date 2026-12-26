#!/usr/bin/env python3
# A film with the game's own sound, cut from scripted fights in the real page.   python3 v2/tools/night/room_film.py <job.json>
# job: { "out": "/tmp/film/x", "mp4": "/tmp/film/x.mp4", "takes": [ { "name": "ice", "job": {job of script.js}, "cut": [...] } ] }
# cut (in order): ["enter", seconds]  the end of the entrance      ["card", s]  the first card      ["blow", n, before, after]  blow n (from 0) with seconds before and after      ["deed", before, after]      ["from", a, b]  seconds of the take
import json, os, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); J = json.load(open(sys.argv[1])); O = J['out']; os.makedirs(O, exist_ok=True)
page = O + '/night.html'; subprocess.run(['node', HERE + '/../build_night.js', '--out', page], check=True, stdout=subprocess.DEVNULL)
def take(t):
    d = O + '/' + t['name']
    if t.get('keep') and os.path.exists(d + '/log.json'): return t['name'] + ' kept'
    shutil.rmtree(d, ignore_errors=True); j = dict({'view': '360x640', 'cap': 1, 'think': 34, 'card': 150}, **t['job']); j.update(out=d, page=page)
    r = subprocess.run(['node', HERE + '/script.js', json.dumps(j)], capture_output=True, text=True); return t['name'] + ' ' + r.stdout[-700:] + r.stderr[-400:]
with ThreadPoolExecutor(3) as e:
    for r in e.map(take, J['takes']): print(r)
fr = []; au = []; marks = []
for t in J['takes']:
    d = O + '/' + t['name']; L = json.load(open(d + '/log.json')); blows = [q for q in L['log'] if isinstance(q[1], str) and len(q) > 2]; deed = [q[0] for q in L['log'] if str(q[1]).startswith('deed')]; end = L['k']; first = blows[0][0] if blows else end; cards = first - J.get('cardFrames', 150) - 40
    def seg(a, b, last=[0]):
        a = max(1, int(a)); b = min(end - 1, int(b)); n = len(fr); m = None
        for e in L['au']:
            if e[1] == 'music' and e[0] <= a: m = e
            if a < e[0] <= b: au.append([n + e[0] - a] + e[1:])
        if m: au.append([n] + m[1:])
        fr.extend((d, k) for k in range(a, b))
    marks.append((t['name'], round(len(fr) / 60, 1)))
    for c in t['cut']:
        if c[0] == 'from': seg(c[1] * 60, c[2] * 60)
        elif c[0] == 'enter': seg(cards - c[1] * 60, cards)
        elif c[0] == 'card': seg(cards + 10, cards + 10 + c[1] * 60)
        elif c[0] == 'blow': q = blows[c[1]]; seg(q[0] - c[2] * 60, (q[3] if len(q) > 3 else q[0] + 200) + c[3] * 60)
        elif c[0] == 'deed': seg(deed[0] - c[1] * 60, deed[0] + c[2] * 60)
S = O + '/seq'; shutil.rmtree(S, ignore_errors=True); os.makedirs(S); miss = 0
for i, (d, k) in enumerate(fr):
    f = '%s/f%05d.jpg' % (d, k)
    if not os.path.exists(f): miss += 1
    os.symlink(f, '%s/%05d.jpg' % (S, i))
# the same music twice running goes on instead of starting again
au.sort(key=lambda e: e[0]); q = []; cur = None
for e in au:
    if e[1] == 'music':
        if e[2:] == cur: continue
        cur = e[2:]
    q.append(e)
json.dump({'n': len(fr), 'audio': q}, open(O + '/plan.json', 'w')); print(len(fr) / 60, 's', marks, 'missing', miss)
subprocess.run(['node', HERE + '/film_audio.js', 'film'], cwd=O, check=True)
n = len(fr) / 60; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '60', '-i', S + '/%05d.jpg', '-i', O + '/wav/film.wav', '-frames:v', str(len(fr)), '-filter_complex', '[0:v]scale=720:1280:flags=neighbor[v];[1:a]volume=-4dB,alimiter=limit=0.5:attack=2:release=60:level=false:latency=1,atrim=0:%f,afade=t=out:st=%f:d=1[a]' % (n, n - 1), '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', str(J.get('crf', 21)), '-pix_fmt', 'yuv420p', '-r', '60', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', J['mp4']], check=True)
print(os.path.getsize(J['mp4']) // 1000000, 'MB', J['mp4'])
