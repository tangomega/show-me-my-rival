// SHOW ME MY RIVAL 2.0 - build: writes v2/index.html, a page of its own beside the first game (index.html in the
// repo root is not touched and nothing of 2.0 goes into it). Zero dependencies. Usage: node v2/tools/build.js [--out <path>]
// What goes in, in this order:
//   1. from the first game's src/: core/rng.js, art/palette.js, art/pix.js, art/font.js, art/fx.js, audio/*.js
//      (audio.js first), and v2/show/core/engine.js (a newer engine of the first game, with E.under, which the hunt's beatings need). They are used as they are, under the same global RIVAL.
//      and, for the hunt, the lists SHOW_ART and SHOW_SCENES below (the first game's beatings, unchanged).
//   2. from v2/src/: core/ (save.js, config.js, bus.js, rule.js, mind.js, then the rest), then every *.rule.js of
//      fights/, book/, karma/ and record/, then art/, audio/, beats/, karma/, book/, record/, fights/ (the rest), scenes/, each alphabetical,
//      then main.js. A new file in one of these folders is picked up without touching this script.
'use strict';
const fs = require('fs');
const path = require('path');
const v2 = path.resolve(__dirname, '..'), src = path.join(v2, 'src'), old = path.resolve(v2, '..', 'src');
const MARK = '/*__CODE__*/';
const HEADER = '<!--\n  SHOW ME MY RIVAL 2.0\n  Developed by tangoSHELL \u00b7 2026\n-->\n';
const SIZE_LIMIT = 5000000;

let outArg = null, noShow = false;
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) { if (argv[i] === '--out' && argv[i + 1]) outArg = argv[++i]; else if (argv[i] === '--no-show') noShow = true; else { console.error('build: unknown argument ' + argv[i]); process.exit(1); } }

function ls(dir, test) { return fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.js') && (!test || test(f))).sort().map(f => path.join(dir, f)) : []; }
const oldAudio = ls(path.join(old, 'audio')).sort((a, b) => (path.basename(a) === 'audio.js' ? -1 : path.basename(b) === 'audio.js' ? 1 : a < b ? -1 : 1));
const CORE = ['save.js', 'config.js', 'bus.js', 'rule.js', 'mind.js'];
// ---- THE HUNT'S SHOW: the first game's beatings, the pin and his finishing blows, copied UNCHANGED from the first game's newest branch into v2/show/ ----
// (played by v2/src/fights/hunt.beat.js, R.HuntShow). SHOW_ART goes in before the engine, SHOW_SCENES after it, in the
// order of the first game's own build. It is the smallest set that paints every picture of them as the first game does:
// frame for frame the same as with all 71 files of tools/film_beat7.js. Leave a file out and R.HuntShow.ready() is false
// (the stand-in of hunt1.js plays) or a picture is missing. --no-show builds the page without them.
const SHOW_ART = ['art/sprites.js',                                                       // rig7.js wraps its R.Art.anim / fighter / frameImg
  'art/pal7.js', 'gfx/lens7.js', 'art/look7.js', 'art/paint7.js', 'art/place7_8.js', 'art/place7_8b.js',      // the hunt's place and its light
  'art/rig7.js', 'art/poses7.js', 'art/body7_ash.js', 'art/body7_1.js', 'art/body7_r1.js', 'art/body7_8.js',  // the rig; you (ash7); G.fall (k1); the six dead (r1); him, k8 and k8b
  'art/fx7.js', 'art/hit7.js', 'art/hit7b.js'];
const SHOW_SCENES = ['scenes/_stage7.js', 'scenes/scene7_beat.js', 'scenes/scene7_fall.js', 'scenes/scene7_fall2.js', 'scenes/scene7_hands.js', 'scenes/scene7_hands2.js'];
const show = !noShow;
const files = [].concat(
  ['core/rng.js', 'art/palette.js', 'art/pix.js', 'art/font.js', 'art/fx.js'].map(f => path.join(old, f)), show ? SHOW_ART.map(f => path.join(v2, 'show', f)) : [], oldAudio, [path.join(v2, 'show', 'core/engine.js')],
  show ? SHOW_SCENES.map(f => path.join(v2, 'show', f)) : [],
  CORE.map(f => path.join(src, 'core', f)), ls(path.join(src, 'core'), f => !CORE.includes(f)),
  ['fights', 'book', 'karma', 'record'].reduce((a, d) => a.concat(ls(path.join(src, d), f => f.endsWith('.rule.js'))), []),
  ls(path.join(src, 'art'), f => f !== 'place7_grit_kit.js' && f !== 'place7_grit_color.js'), [path.join(src, 'art/place7_grit_kit.js'), path.join(src, 'art/place7_grit_color.js')],      // the kit for places needs the colours of the Nave's file
  ls(path.join(src, 'audio')), ls(path.join(src, 'beats')), [path.join(src, 'night/a_soot.js')], ls(path.join(src, 'rooms'), f => /^(_fort\.js|liar_|duel_|cruel_)/.test(f)), ls(path.join(src, 'karma'), f => !f.endsWith('.rule.js')), ls(path.join(src, 'book'), f => !f.endsWith('.rule.js')), ls(path.join(src, 'record'), f => !f.endsWith('.rule.js')),
  ls(path.join(src, 'fights'), f => !f.endsWith('.rule.js')), ls(path.join(src, 'scenes')), [path.join(src, 'main.js')]);

const parts = [];
for (const file of files) {
  if (!fs.existsSync(file)) { console.error('build: missing ' + file); process.exit(1); }
  let code = fs.readFileSync(file, 'utf8').replace(/^\ufeff/, '').replace(/\r\n?/g, '\n').replace(/<\/(script)/gi, '<\\/$1');
  parts.push('// ---- ' + path.relative(path.resolve(v2, '..'), file) + ' ----\n' + code.replace(/\s+$/, '') + '\n');
}
const shell = fs.readFileSync(path.join(src, 'shell.html'), 'utf8').replace(/\r\n?/g, '\n');
if (shell.split(MARK).length !== 2) { console.error('build: v2/src/shell.html must contain exactly one ' + MARK); process.exit(1); }
const out = HEADER + shell.replace(MARK, () => parts.join(';\n'));
const outPath = outArg ? path.resolve(process.cwd(), outArg) : path.join(v2, 'index.html');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, out, 'utf8');
const bytes = Buffer.byteLength(out, 'utf8');
console.log('built ' + path.relative(process.cwd(), outPath) + ': ' + parts.length + ' files, ' + (bytes / 1024).toFixed(1) + ' KB of ' + (SIZE_LIMIT / 1000) + ' KB allowed');
if (bytes > SIZE_LIMIT) { console.error('build: the page is over its size limit'); process.exit(1); }
if (/\bhttps?:\/\/(?!www\.w3\.org)/.test(out.replace(/<!--[\s\S]*?-->/g, ''))) console.warn('  warning: the page names a web address; it must make no network requests');
