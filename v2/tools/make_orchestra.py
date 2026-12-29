# SHOW ME MY RIVAL 2.0 - cuts the recorded orchestra of the night's music and writes v2/src/audio/orchestra.js.
# The recordings are not in this repository (1.7 GB): VSCO 2 Community Edition, CC0 1.0, https://github.com/sgossner/VSCO-2-CE. See v2/SAMPLES.md.
# Usage: python3 -I v2/tools/make_orchestra.py <VSCO-2-CE folder>      needs numpy, scipy, ffmpeg with libmp3lame
# A held tone is cut to its start and a loop: the last quarter of the loop is blended into what came before it, and a little of the loop's start follows its end,
# so that the seam is not heard however many samples a browser puts before an MP3. Every tone is brought to the exact pitch of its key and to one loudness.
import sys, os, re, glob, json, base64, subprocess
import numpy as np
from scipy import signal
V = sys.argv[1].rstrip('/') + '/'; SR = 44100; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'audio', 'orchestra.js')
NN = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11); USED = set()
def dec(f, sec):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-t', str(sec + 1), '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    x = np.frombuffer(r, np.float32).astype(float); p = np.abs(x).max(); a = max(0, int(np.argmax(np.abs(x) > p * .02)) - 90); USED.add(f[len(V):]); return x[a:a + int(sec * SR)]
def pitch(x, key):                      # the true pitch near a key: weighted mean of the first partials
    a = int(.25 * SR) if len(x) > SR * .8 else int(.03 * SR); s = x[a:a + 32768]; s = s * np.hanning(len(s)); n = 1 << 18; S = np.abs(np.fft.rfft(s, n)); d = SR / n; b = 440 * 2 ** ((key - 69) / 12); w = t = 0
    for h in range(1, 7):
        if b * h > 6000: break
        k = np.arange(int(b * h * .965 / d), int(b * h * 1.035 / d)); q = k[np.argmax(S[k])]; w += S[q] * h; t += S[q] * q * d
    return 69 + 12 * np.log2(t / w / 440)
def pick(folder, key, pat, octave):     # the recording whose key is nearest; octave: what this library's file names count from
    best = None
    for f in sorted(glob.glob(V + folder + '/*.wav')):
        if not re.search(pat, os.path.basename(f)): continue
        m = re.search(r'_([A-G])([#b]?)(\d)(?=[_.])', os.path.basename(f)); k = NN[m[1]] + (m[2] == '#') - (m[2] == 'b') + 12 * (int(m[3]) + octave)
        if best is None or abs(k - key) < abs(best[0] - key): best = (k, f)
    return best
def tone(folder, key, sec, pat='', octave=2):
    k, f = pick(folder, key, pat, octave); x = dec(f, sec * 2 ** ((key - k) / 12) + 1); r = 2 ** ((key - pitch(x, k)) / 12); t = np.arange(int(sec * SR)) * r; t = t[t < len(x) - 2]; i = t.astype(int); return x[i] * (1 - t + i) + x[i + 1] * (t - i)
def mixed(parts, sec):
    n = int(sec * SR); y = np.zeros(n)
    for g, x in parts: x = x / (np.sqrt((x[int(.1 * SR):int(1.2 * SR)] ** 2).mean()) + 1e-9); y[:min(n, len(x))] += g * x[:n]
    return y
def held(x, start, loop):               # -> sound, loop start, loop end (seconds). Its slow swells are halved first: they would come round and round
    e = np.sqrt(np.maximum(0, signal.filtfilt(np.ones(4410) / 4410, 1, x ** 2))); m = e[int(start * SR)]; i = int(.25 * SR); g = np.clip(m / (e + m * .05), .4, 2.2) ** .7; g[:i] = np.interp(np.arange(i), [0, i * .5, i], [1, 1, g[i]]); x = x * g
    a, b, c = int(start * SR), int((start + loop) * SR), int(loop * .3 * SR); y = x[:b].copy(); f = np.linspace(0, np.pi / 2, c)
    y[b - c:b] = x[b - c:b] * np.cos(f) + x[a - c:a] * np.sin(f); y = np.concatenate([y, x[a:a + int(.09 * SR)]]); return level(y), start, start + loop
def level(y, r=.12): y = y / (np.sqrt((y[int(.1 * SR):] ** 2).mean()) + 1e-9) * r; return y * min(1, .95 / np.abs(y).max())
def hit(f, sec, fade=.3):
    x = dec(V + f, sec)[:int(sec * SR)]; n = int(fade * SR); x[-n:] *= np.linspace(1, 0, n) ** 2; return x / np.abs(x).max() * .92, 0, 0
def short(x, fade=.12): n = int(fade * SR); x = x.copy(); x[-n:] *= np.linspace(1, 0, n) ** 2; return x / np.abs(x).max() * .8, 0, 0
VN, VA, VC, CB = 'Strings/Violin Section/susVib', 'Strings/Viola Section/susvib', 'Strings/Cello Section/susvib', 'Strings/Solo Contrabass/SusVib'
SN, SA, SC = 'Strings/Violin Section/Spic', 'Strings/Viola Section/spic', 'Strings/Cello Section/spic'
S = 4.2; o = {}
def put(name, key, z, kb=40, rate=24000): o.setdefault(name, {})[key] = (z, kb, rate)
for k in (38, 45): put('low', k, held(mixed([(1, tone(VC, k, S, 'v3')), (.6, tone(CB, k, S, 'v3'))], S), .75, 1.7), 32, 16000)
for k in (50, 57): put('str', k, held(mixed([(1, tone(VC, k, S, 'v3')), (.8, tone(VA, k, S, 'v2'))], S), .7, 1.25))
for k in (62, 67, 72, 77): put('str', k, held(mixed([(1, tone(VN, k, S, 'v2')), (.7, tone(VA, k, S, 'v2'))], S), .65, 1.2))
for k in (46, 53, 60): put('hn', k, held(mixed([(1, tone('Brass/F Horn/sus', k, 3.6, 'v3'))], 3.6), .5, 1.1), 32)
for k in (41, 50): put('tb', k, held(mixed([(1, tone('Brass/Tenor Trombone/sus', k, 3, 'v3')), (.6, tone('Brass/Tuba/sus', k, 3, 'v3'))], 3), .5, 1.0), 32)
for k in (67, 74): put('tp', k, held(mixed([(1, tone('Brass/Trumpet/sus', k, 3.6, 'v3'))], 3.6), .45, 1.0), 40)
for k in (64, 69, 76): put('vn', k, held(mixed([(1, tone('Strings/Solo Violin/Arco Vib', k, S, '_p', 1))], S), .7, 1.4), 40)
for k in (69, 76): put('fl', k, held(mixed([(1, tone('Woodwinds/Flute/susNV', k, S, 'v3'))], S), .6, 1.2), 32)
for k in (43, 50): put('sp', k, short(mixed([(1, tone(SC, k, .5, 'v2')), (.5, tone(SC, k, .5, 'v2.*2.wav'))], .42)), 40)
put('sp', 57, short(mixed([(1, tone(SC, 57, .5, 'v2')), (.8, tone(SA, 57, .5, 'v2'))], .4)), 40)
for k in (64, 71): put('sp', k, short(mixed([(1, tone(SN, k, .5, 'v2')), (.8, tone(SA, k, .5, 'v2'))], .36)), 40)
for k in (50, 62, 74): put('hp', k, short(tone('Strings/Harp', k, 1.6, 'mf', 1), .5), 40)
P = 'VSCO 1 Percussion/'
put('gi', 0, hit(P + 'drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav', 1.3, .6), 40)
put('gi', 1, hit(P + 'drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_f_1.wav', .9, .5), 40)
put('bd', 0, hit(P + 'drums/bass/bdrum_fff_1.wav', 1.0, .5), 32, 16000)
put('sk', 0, hit(P + 'drums/other/ethnic/giant/sticks/EthnicLargeSticks_hit_f_1.wav', .4, .2)); put('sk', 1, hit(P + 'drums/other/ethnic/giant/sticks/EthnicLargeSticks_hit_mf_1.wav', .35, .2))
put('ti', 0, hit('Percussion/Timpani/Timpani3_Hit_v4_rr1_Sum.wav', 1.1, .6), 32, 16000)
put('cl', 0, hit(P + 'varMetal/Cymbals/clash/crash_hit_fff_loose.wav', 1.4, 1.0), 48, 32000)
put('go', 0, hit(P + 'varMetal/Gong/gong_hit_mp.wav', 2.2, 1.6), 32)
def mp3(x, kb, rate): return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', str(rate), '-c:a', 'libmp3lame', '-b:a', str(kb) + 'k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stdout
out = {}; sec = 0
for n, z in o.items():
    for k, ((x, a, b), kb, rate) in z.items(): m = mp3(x, kb, rate); assert m; sec += len(x) / SR; out.setdefault(n, []).append([k, round(a, 4), round(b, 4), base64.b64encode(m).decode()])
    print(n.ljust(4), len(z), 'tones', sum(len(q[3]) for q in out[n]), 'characters')
js = ('// SHOW ME MY RIVAL 2.0 - the recorded orchestra of the night\'s music (audio/night_score.js). Written by v2/tools/make_orchestra.py; do not edit by hand.\n// Source and licence (CC0): v2/SAMPLES.md. name: [[key, loop start, loop end (seconds; 0, 0: struck, no loop), mono MP3 in base64], ...]\n'
      '(function (R) {\n  if (!R.Audio) return;\n  R.Audio._orchestra = {\n' + ',\n'.join('    ' + n + ': ' + json.dumps(z) for n, z in out.items()) + '\n  };\n})(globalThis.RIVAL = globalThis.RIVAL || {});\n')
open(OUT, 'w').write(js); print('wrote', len(js), 'bytes,', round(sec, 1), 's of sound'); print('\n'.join(sorted(USED)))
