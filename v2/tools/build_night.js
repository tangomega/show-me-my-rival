// SHOW ME MY RIVAL 2.0 - build of the fortress's first piece: writes v2/night.html, one page without network. node v2/tools/build_night.js [--out <path>] [--with <file.js>]...  (a file that is not in the page yet)
// Only what this piece plays goes in (list below); v2/tools/build.js stays the build of the whole 2.0.
'use strict';
const fs = require('fs');
const path = require('path');
const v2 = path.resolve(__dirname, '..'), src = path.join(v2, 'src'), old = path.resolve(v2, '..', 'src');
const MARK = '/*__CODE__*/';
const HEADER = '<!--\n  SHOW ME MY RIVAL 2.0\n  Developed by tangoSHELL \u00b7 2026\n-->\n';
const SIZE_LIMIT = 9000000;

let outArg = null; const extra = [];
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) { if (argv[i] === '--out' && argv[i + 1]) outArg = argv[++i]; else if (argv[i] === '--with' && argv[i + 1]) extra.push(path.resolve(argv[++i])); else { console.error('build: unknown argument ' + argv[i]); process.exit(1); } }

function ls(dir, test) { return fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.js') && (!test || test(f))).sort().map(f => path.join(dir, f)) : []; }
const oldAudio = ls(path.join(old, 'audio')).sort((a, b) => (path.basename(a) === 'audio.js' ? -1 : path.basename(b) === 'audio.js' ? 1 : a < b ? -1 : 1));
// The hunt's beatings and the stage they and all fights here are played on: the first game's files, unchanged (v2/show/).
const SHOW_ART = ['art/sprites.js',                                                       // rig7.js wraps its R.Art.anim / fighter / frameImg
  'art/pal7.js', 'gfx/lens7.js', 'art/look7.js', 'art/paint7.js', 'art/place7_8.js', 'art/place7_8b.js',      // the hunt's place and its light
  'art/rig7.js', 'art/poses7.js', 'art/body7_ash.js', 'art/body7_1.js', 'art/body7_r1.js', 'art/body7_8.js',  // the rig; you (ash7); G.fall (k1); the six dead (r1); him, k8 and k8b
  'art/fx7.js', 'art/hit7.js', 'art/hit7b.js'];
const SHOW_SCENES = ['scenes/_stage7.js', 'scenes/scene7_beat.js', 'scenes/scene7_fall.js', 'scenes/scene7_fall2.js', 'scenes/scene7_hands.js', 'scenes/scene7_hands2.js'];
const lst = (d, n) => n.map(f => path.join(d, f));
// Of the first game: the Nave as it stands in fights 1 to 6 (its place, its light, its shoves) and your own body in black (k4). Of 2.0: the Kiln, the bosses' music.
const files = [].concat(
  lst(old, ['core/rng.js', 'art/palette.js', 'art/pix.js', 'art/font.js', 'art/fx.js']), lst(path.join(v2, 'show'), SHOW_ART),
  lst(old, ['art/light6.js', 'art/rooms_a.js', 'art/body7_4.js']), oldAudio, [path.join(v2, 'show', 'core/engine.js')], lst(path.join(v2, 'show'), SHOW_SCENES), lst(old, ['scenes/_moves_a.js']),
  lst(src, ['core/save.js', 'art/draw.js', 'art/mask.js', 'art/body7_smith.js', 'art/place7_kiln.js', 'art/grit7.js', 'art/place7_grit.js', 'art/place7_grit_nave.js', 'art/place7_grit_kit.js']), ls(path.join(src, 'audio')),
  lst(src, ['beats/classic.js', 'beats/kiln_his.js', 'beats/kiln_set.js', 'beats/kiln_yours.js', 'fights/hunt.beat.js']),
  ls(path.join(src, 'night'), f => f.endsWith('.rule.js')),
  ls(path.join(src, 'rooms')), extra,                                       // the other rooms of the fortress: _fort.js first, then <room>.rule.js (its goal) and <room>_*.js
  ls(path.join(src, 'night'), f => !f.endsWith('.rule.js') && f !== 'night_main.js'), lst(src, ['night/night_main.js']));

const parts = [];
for (const file of files) {
  if (!fs.existsSync(file)) { console.error('build: missing ' + file); process.exit(1); }
  let code = fs.readFileSync(file, 'utf8').replace(/^\ufeff/, '').replace(/\r\n?/g, '\n').replace(/<\/(script)/gi, '<\\/$1');
  parts.push('// ---- ' + path.relative(path.resolve(v2, '..'), file) + ' ----\n' + code.replace(/\s+$/, '') + '\n');
}
const shell = fs.readFileSync(path.join(src, 'shell.html'), 'utf8').replace(/\r\n?/g, '\n').replace('SHOW ME MY RIVAL 2.0</title>', 'Show Me My Rival: the fortress</title>');
if (shell.split(MARK).length !== 2) { console.error('build: v2/src/shell.html must contain exactly one ' + MARK); process.exit(1); }
const out = HEADER + shell.replace(MARK, () => parts.join(';\n'));
const outPath = outArg ? path.resolve(process.cwd(), outArg) : path.join(v2, 'night.html');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, out, 'utf8');
const bytes = Buffer.byteLength(out, 'utf8');
console.log('built ' + path.relative(process.cwd(), outPath) + ': ' + parts.length + ' files, ' + (bytes / 1024).toFixed(1) + ' KB of ' + (SIZE_LIMIT / 1000) + ' KB allowed');
if (bytes > SIZE_LIMIT) { console.error('build: the page is over its size limit'); process.exit(1); }
if (/\bhttps?:\/\/(?!www\.w3\.org)/.test(out.replace(/<!--[\s\S]*?-->/g, ''))) console.warn('  warning: the page names a web address; it must make no network requests');
