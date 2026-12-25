// SHOW ME MY RIVAL 2.0 - cuts the recorded drum and guitar sounds of the hunt's music and writes v2/src/audio/samples.js.
// The recordings themselves are not in this repository (1.1 GB). Sources and licences: v2/SAMPLES.md.
// Usage: node v2/tools/make_samples.js <unpacked karoryfer.big-rusty-drums> <unpacked karoryfer.black-and-green-guitars>
// Needs ffmpeg with libmp3lame. Every sound becomes a short mono MP3 at 32 kHz, held as base64.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const [drums, guitars] = process.argv.slice(2);
if (!drums || !guitars) { console.error('usage: node v2/tools/make_samples.js <big-rusty-drums> <black-and-green-guitars>'); process.exit(1); }
const D = f => path.join(drums, 'Samples', f), G = f => path.join(guitars, 'Samples', f);
// name: [file, seconds kept, seconds of fade at the end, kbit/s, filters]
const EQ = (f, g, w) => 'equalizer=f=' + f + ':t=q:w=' + (w || 1) + ':g=' + g;
// several microphones of one stroke are mixed: [[file, gain], ...]
const LIST = {
  kick:  [[[[D('kick_24/kick/kick/k_vl14_rr1.flac'), 1], [D('kick_24/kick/oh/k_vl14_rr1.flac'), 0.3]], 0.30, 0.10, 80, ['highpass=f=35', EQ(60, 3), EQ(350, -7), EQ(3500, 9), EQ(7000, 4)]]],
  snare: [1, 2].map(i => [[[D('snare_14/center/top/sn_center_vl10_rr' + i + '.flac'), 1], [D('snare_14/center/btm/sn_center_vl10_rr' + i + '.flac'), 0.7], [D('snare_14/center/oh/sn_center_vl10_rr' + i + '.flac'), 0.4]], 0.45, 0.16, 80, ['highpass=f=110', EQ(200, 3), EQ(5000, 4)]]),
  tom:   [[[[D('tom_18/center/cl/t18_vl8_rr1.flac'), 1], [D('tom_18/center/oh/t18_vl8_rr1.flac'), 0.3]], 0.50, 0.20, 72, ['highpass=f=55', EQ(3000, 5)]]],
  hat:   [1, 2].map(i => [[[D('hihat_14/cl/cl/ht_cl_vl6_rr' + i + '.flac'), 1], [D('hihat_14/cl/oh/ht_cl_vl6_rr' + i + '.flac'), 0.4]], 0.16, 0.05, 80, ['highpass=f=500']]),
  china: [[[[D('china_18/cn/oh/cn_vl5_rr1.flac'), 1], [D('china_18/cn/cl/cn_vl5_rr1.flac'), 0.5]], 1.30, 0.55, 72, ['highpass=f=400']]],
  crash: [[[[D('crash_17/cr/oh/cr_vl5_rr1.flac'), 1], [D('crash_17/cr/cl/cr_vl5_rr1.flac'), 0.5]], 2.20, 1.00, 64, ['highpass=f=300']]],
  // the guitars are kept clean, at the pitch they were played (the low E, 82.4 Hz); the game tunes them down and puts them through its own amplifier
  gm:    ['green', 'black'].flatMap(g => [1, 2, 3].map(i => [[[G(g + '/stac/staccato_e3_rr' + i + '.wav'), 0.6]], 0.17, 0.02, 96, []])),
  gr:    ['green', 'black'].map(g => [[[G(g + '/ord/twang_e3_f_rr1.wav'), 0.6]], 1.60, 0.12, 80, []])
};
const out = {}; let total = 0;
for (const name of Object.keys(LIST)) {
  out[name] = LIST[name].map(([file, sec, fade, kb, fx]) => {
    const args = ['-v', 'error']; let fc = '';
    file.forEach(([f, g], i) => { if (!fs.existsSync(f)) { console.error('missing ' + f); process.exit(1); } args.push('-i', f); fc += '[' + i + ':a]aformat=sample_fmts=fltp:channel_layouts=mono,volume=' + g + '[m' + i + '];'; });
    fc += file.map((x, i) => '[m' + i + ']').join('') + 'amix=inputs=' + file.length + ':normalize=0,' +
      ['silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.002'].concat(fx, ['atrim=duration=' + sec, 'afade=t=out:st=' + (sec - fade).toFixed(3) + ':d=' + fade, 'alimiter=limit=0.95']).join(',');
    const r = cp.spawnSync('ffmpeg', args.concat(['-filter_complex', fc, '-ar', '32000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', kb + 'k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-']), { maxBuffer: 1 << 26 });
    if (r.status !== 0 || !r.stdout.length) { console.error('ffmpeg failed on ' + file[0][0] + '\n' + r.stderr); process.exit(1); }
    total += r.stdout.length; return r.stdout.toString('base64');
  });
  console.log(name.padEnd(6) + out[name].length + ' x, ' + out[name].reduce((a, b) => a + b.length, 0) + ' characters');
}
const js = '// SHOW ME MY RIVAL 2.0 - recorded drums and guitar for the hunt\'s music (audio/hunt_music.js). Written by v2/tools/make_samples.js; do not edit by hand.\n' +
  '// Sources and licences (all CC0): v2/SAMPLES.md. Mono MP3, 32 kHz, base64. gm: the low E with the palm on the strings, gr: the low E let ring, both clean.\n' +
  '(function (R) {\n  if (!R.Audio) return;\n  R.Audio._samples = ' + JSON.stringify(out).replace(/"(\w+)":/g, '\n    $1: ').replace(/\}$/, '\n  }') + ';\n})(globalThis.RIVAL = globalThis.RIVAL || {});\n';
fs.writeFileSync(path.join(__dirname, '..', 'src', 'audio', 'samples.js'), js);
console.log('wrote v2/src/audio/samples.js: ' + js.length + ' bytes (' + total + ' bytes of MP3)');
