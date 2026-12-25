# a bed of night wind under the game's sounds, silence before the last blow, and a limiter: python3 mix.py in.wav out.wav hush_start hush_end (seconds)
import sys, wave, numpy as np
w = wave.open(sys.argv[1]); r = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2).astype(np.float32) / 32768; n = len(a); h0, h1 = map(float, sys.argv[3:5]); g = np.random.default_rng(7)
f = np.fft.rfftfreq(n, 1 / r); shape = np.where(f < 60, 0, 1 / (1 + (f / 420) ** 2)); t = np.arange(n) / r; swell = 0.55 + 0.3 * np.sin(t * 0.9) + 0.15 * np.sin(t * 2.3 + 1)
for c in (0, 1):
    x = np.fft.irfft(np.fft.rfft(g.standard_normal(n)) * shape, n); x /= x.std(); a[:, c] += x * swell * 0.013 * np.clip(np.abs(t - (h0 + h1) / 2) - (h1 - h0) / 2, 0, 0.25) * 4
a *= np.clip((n / r - t) / 0.8, 0, 1)[:, None]; a *= 1.35
b = 256; m = np.abs(a).max(1); m = np.pad(m, (0, -n % b)).reshape(-1, b).max(1); m = np.maximum(m, np.maximum(np.roll(m, -1), np.roll(m, 1))); gain = np.minimum(1, 0.84 / np.maximum(m, 1e-6))
for i in range(1, len(gain)): gain[i] = min(gain[i], gain[i - 1] + 0.04)
a = np.clip(a * np.interp(np.arange(n), np.arange(len(gain)) * b + b / 2, gain)[:, None], -0.86, 0.86); o = wave.open(sys.argv[2], 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(r); o.writeframes((a * 32767).astype('<i2').tobytes()); o.close()
