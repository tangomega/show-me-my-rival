"""Puts a night filmed by play.js together. Rule cards and pages stand long enough to be read once; what is over that is cut out of picture and sound alike.
    python3 cut.py plan run.json cut.json                     the shorter night: which pictures stay, and every sound call at its new time (sound.js cut.json out.wav)
    python3 cut.py film cut.json out.wav out.mp4 part1.mkv part2.mkv ...    CRF=24"""
import json, os, subprocess, sys
mode = sys.argv[1]
READ = {'card': 0.5, 'hcar': 0.6}      # how much of a card's time stays, by the first letters of its name
if mode == 'plan':
    d = json.load(open(sys.argv[2])); gone = []
    for k, name, n in d['holds']:
        q = READ.get(name[:4])
        if q and n > 270: keep = max(230, round(n * q)); gone.append((k + keep - 30, k + n - 30))      # the last half second stays, with the finger in it
    def new(k): return k - sum(max(0, min(k, b) - a) for a, b in gone)
    d['gone'] = gone; d['au'] = [[new(e[0])] + e[1:] for e in d['au']]; d['scenes'] = [[new(s[0])] + s[1:] for s in d['scenes']]; d['k0'] = d['k']; d['k'] = new(d['k'])
    json.dump(d, open(sys.argv[3], 'w')); print(len(gone), 'cards shortened by', round(sum(b - a for a, b in gone) / 60, 1), 's;', round(d['k'] / 3600, 2), 'min')
else:
    d = json.load(open(sys.argv[2])); wav, out, parts = sys.argv[3], sys.argv[4], sys.argv[5:]; sec = d['k'] / 60
    lst = out + '.txt'; open(lst, 'w').write(''.join("file '%s'\n" % os.path.abspath(p) for p in parts))
    # picture n of the film is tick n + 1 of the run
    sel = '*'.join("not(between(n,%d,%d))" % (a, b - 1) for a, b in d['gone']) or '1'
    vf = "select='%s',setpts=N/60/TB,scale=720:1280:flags=neighbor,fade=t=in:d=0.4,fade=t=out:st=%.2f:d=1.4,format=yuv420p" % (sel, sec - 1.5)
    # AAC lifts peaks over the limit, more so at low rates: at 320k this ends at -2 dBFS, at 160k and a limit of 0.8 it clipped at +2.6
    af = 'volume=%s,alimiter=limit=0.6:level=0,afade=t=out:st=%.2f:d=1.4,aresample=48000' % (os.environ.get('GAIN', '0.9'), sec - 1.5)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-r', '60', '-i', lst, '-i', wav, '-vf', vf, '-af', af, '-r', '60', '-t', '%.3f' % sec, '-c:v', 'libx264', '-preset', os.environ.get('PRESET', 'medium'), '-crf', os.environ.get('CRF', '24'), '-tune', 'animation',
                    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', out], check=True); os.remove(lst)
