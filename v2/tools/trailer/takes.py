#!/usr/bin/env python3
"""Films every take that cut.py uses, from the built pages, into $TAKES (some 60,000 pictures, 8 GB).

  node v2/tools/build.js; node v2/tools/build_night.js; node v2/tools/build_hunt.js
  TAKES=/tmp/trailer/takes python3 v2/tools/trailer/takes.py [name ...]        without names: all of them
The same page and the same seeds give the same frames. After a change of the rules a take can come out different: look at it (cut.py stills) before the cut is made again."""
import json, os, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__)); TOOLS = os.path.dirname(HERE); V2 = os.path.dirname(TOOLS)
TAKES = os.environ.get('TAKES', '/tmp/trailer/takes'); os.makedirs(TAKES, exist_ok=True)
CRUEL = os.environ.get('CRUEL', '/mnt/project-files/cruel-rival/2.0/soot/cruel-full-fight-2.mp4')    # the Cruel comes from the film of its whole fight, with its sound

SIX = ['S>F', 'F>G', 'G>S', 'S>F', 'F>G', 'G>S', 'S>F']
ROOMS = {                                                              # blows (yours>his, move), what is done to him at the end, his health for that
    'bell': (SIX, 'break', 6), 'stage': (SIX, 'letup', 6), 'leak': (SIX, 'betray', 6), 'feast': (SIX, 'letup', 6), 'moon': (SIX, 'betray', 6), 'kiln': (SIX, 'break', 6), 'wake': (SIX, 'break', 6), 'draught': (SIX, 'betray', 6),
    'penance': (['S>F millstone', 'F>G withoutit', 'S>F downhill'], 'letup', 2), 'sundial': (['S>F mirror', 'G>S turnpage', 'F>G windup'], 'break', 2), 'bridge': (['G>S shutter', 'G>F hefell', 'S>F moorings'], 'betray', 2),
    'organ': (['F>G canon', 'G>F bighand', 'S>F cutlight'], 'break', 2), 'cloister': (['G>S lee', 'S>G theknock', 'S>F ironrun'], 'letup', 2), 'quarry': (['S>F trapeze', 'F>S three', 'F>G letgo'], 'break', 2),
    'sleeper': (['G>S bride', 'S>G lullaby', 'S>F shout'], 'letup', 2), 'auction': (['S>F chaincut', 'S>G lamppost', 'F>G emptycloth'], 'letup', 2), 'ice': (['F>G top', 'G>F ih_snowman', 'S>F slab'], 'betray', 2),
    'fever': (['S>F', 'F>S stork', 'F>G'], 'letup', 2), 'hoist': (['G>S pendulum', 'F>S undertow', 'F>G underneath'], 'betray', 2), 'scales': (['G>S swing', 'G>F coin', 'S>F himself'], 'betray', 2),
    'bones': (['F>G swing', 'G>F highbar', 'S>F lance'], 'break', 2), 'oath': (['S>F act:vow2', 'S>G', 'G>F', 'G>S'], 'letup', 3)}
NIGHT = {r: dict(room=r, lab=True, hud=False, hp=[20, 20], blows=b, deed=d, low=low, think=26, ponder=60, after=9, intro=False) for r, (b, d, low) in ROOMS.items()}
for d in ('break', 'letup', 'betray'): NIGHT['d_' + d] = dict(room='draught', lab=True, hud=False, hp=[20, 20], blows=['S>F'], low=0, deed=d, think=26, ponder=70, after=12)
NIGHT['front'] = dict(title=400, doors=560, blows=['S>F', 'G>S', 'F>G'], lab=True, think=80, card=70, max=2300, seed=5)
NIGHT['nave0'] = dict(room='nave', lab=True, hud=False, think=26, blows=['S>F', 'G>S', 'F>G', 'S>F', 'G>S', 'F>G'], max=1300)
NIGHT['mask'] = dict(scene=['nmask', {}], after=20, blows=[], keys=[[470, 'x'], [472, 'Enter']])
NIGHT['liar'] = dict(room='liar', intro=True, lab=True, hud=False, hp=[20, 20], think=26, ponder=90, card=40, deed='betray', after=10,
                     blows=['F>S bowcut', 'S>F heels', 'F>G decoy', 'S>G sail', 'G>S pull', 'F>S c3_street', 'S>F c3_allofyou', 'G>S c3_sash', 'F>S c4_pendulum', 'S>S hood', 'F>G c4_top', 'S>G d_door', 'S>F d_surf', 'G>F d_tap', 'G>S d_thumb', 'S>F d_mark', 'S>G shears', 'F>S pluck', 'F>G overshoulder'])
DUEL = {'duel1': ['S>F climb 5 26:20', 'G>S lee 5 26:20', 'F>S skyfall 5 20:20'], 'duel2': ['S>F - 5 26:20', 'G>S - 5 26:20', 'F>G glint 5 20:20'], 'duel3': ['F>G balance 5 26:20', 'F>S offtheedge 5 20:20', 'F>G sky 9 20:4']}
HUNT = [(1, 15, '5-90'), (2, 9, '30-48,128-170'), (3, 7, '2-12,37-60,75-95'), (4, 5, '34-50,57-72', 'skill=0.8'), (5, 6, '15-40,60-101')]      # part, seed, seconds. Each goes on from the one before it


def run(name, *cmd):
    p = subprocess.run(['node', *cmd], capture_output=True, text=True); print(name, (p.stdout + p.stderr)[-200:].strip(), flush=True)
    if p.returncode: raise SystemExit(name + ' failed')


def clean_page():
    """the page without the small sign of the menu in its corner"""
    s, a = open(os.path.join(V2, 'night.html')).read(), 'var c = corner(), l, i, q'
    if s.count(a) != 1: raise SystemExit('the menu is drawn in another way now: see clean_page')
    out = os.path.join(TAKES, 'clean.html'); open(out, 'w').write(s.replace(a, 'if (!M.open) return; ' + a)); return out


def night(n):
    out = os.path.join(TAKES, n); shutil.rmtree(out, ignore_errors=True)
    run(n, os.path.join(TOOLS, 'night/script.js'), json.dumps(dict(out=out, page=os.path.join(TAKES, 'clean.html'), view='360x640', cap=1, **NIGHT[n])))


def duel(n):
    out = os.path.join(TAKES, n); shutil.rmtree(out, ignore_errors=True)
    run(n, os.path.join(TOOLS, 'film_duel_soot.js'), json.dumps(dict(stage=int(n[4]), hud=False, view='360x640', think=25, after=7, cap=1, out=out, blows=DUEL[n])))


def hunt(_):
    for k, seed, shots, *more in HUNT:
        out = os.path.join(TAKES, 'hu%d' % k); shutil.rmtree(out, ignore_errors=True)
        run('hu%d' % k, os.path.join(TOOLS, 'record_thehunt.js'), 'part=%d' % k, 'seed=%d' % seed, 'out=' + out, 'shots=' + shots, *more, *(['from=' + os.path.join(TAKES, 'hu%d' % (k - 1))] if k > 1 else []))


def cruel(_):
    out = os.path.join(TAKES, 'cruel'); os.makedirs(out, exist_ok=True); shutil.copy(CRUEL, os.path.join(TAKES, 'cruel.mp4'))
    for start, sec, first in ((0, 12, 0), (100, 10, 6000)):            # seconds of the film, and the number of the first picture
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(start), '-t', str(sec), '-i', CRUEL, '-vf', 'scale=360:640:flags=area', '-q:v', '2', '-start_number', str(first), os.path.join(out, 'f%05d.jpg')], check=True)


JOBS = {**{n: night for n in NIGHT}, **{n: duel for n in DUEL}, 'hunt': hunt, 'cruel': cruel}
if __name__ == '__main__':
    clean_page(); names = sys.argv[1:] or list(JOBS)
    with ThreadPoolExecutor(3) as e: list(e.map(lambda n: JOBS[n](n), names))
