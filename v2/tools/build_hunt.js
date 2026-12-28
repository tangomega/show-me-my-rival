// SHOW ME MY RIVAL 2.0 - build of the whole Hunt: writes v2/hunt.html, one page without network. node v2/tools/build_hunt.js [--out <path>]
// --watch writes v2/watch-hunt.html: the Hunt read from his body (src/thehunt/hunt_watch*.js)
// Only what this piece plays goes in (list below); v2/tools/build.js stays the build of the whole 2.0.
'use strict';
const fs = require('fs');
const path = require('path');
const v2 = path.resolve(__dirname, '..'), src = path.join(v2, 'src'), old = path.resolve(v2, '..', 'src');
const MARK = '/*__CODE__*/';
const HEADER = '<!--\n  SHOW ME MY RIVAL 2.0\n  Developed by tangoSHELL \u00b7 2026\n-->\n';
const SIZE_LIMIT = 5000000;

let outArg = null, watch = false;
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) { if (argv[i] === '--out' && argv[i + 1]) outArg = argv[++i]; else if (argv[i] === '--watch') watch = true; else { console.error('build: unknown argument ' + argv[i]); process.exit(1); } }

function ls(dir, test) { return fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.js') && (!test || test(f))).sort().map(f => path.join(dir, f)) : []; }
const oldAudio = ls(path.join(old, 'audio')).sort((a, b) => (path.basename(a) === 'audio.js' ? -1 : path.basename(b) === 'audio.js' ? 1 : a < b ? -1 : 1));
// The hunt's beatings and the stage they and all fights here are played on: the first game's files, unchanged (v2/show/).
const SHOW_ART = ['art/sprites.js',                                                       // rig7.js wraps its R.Art.anim / fighter / frameImg
  'art/pal7.js', 'gfx/lens7.js', 'art/look7.js', 'art/paint7.js', 'art/place7_8.js', 'art/place7_8b.js',      // the hunt's place and its light
  'art/rig7.js', 'art/poses7.js', 'art/body7_ash.js', 'art/body7_1.js', 'art/body7_r1.js', 'art/body7_8.js',  // the rig; you (ash7); G.fall (k1); the six dead (r1); him, k8 and k8b
  'art/fx7.js', 'art/hit7.js', 'art/hit7b.js'];
const SHOW_SCENES = ['scenes/_stage7.js', 'scenes/scene7_beat.js', 'scenes/scene7_fall.js', 'scenes/scene7_fall2.js', 'scenes/scene7_hands.js', 'scenes/scene7_hands2.js'];
const lst = (d, n) => n.map(f => path.join(d, f));
// Then the bosses' music and the Hunt's own files: the rule, the words, what is played on the stage (any new file in v2/src/thehunt goes in by itself), the fight, the start.
const files = [].concat(
  lst(old, ['core/rng.js', 'art/palette.js', 'art/pix.js', 'art/font.js', 'art/fx.js']), lst(path.join(v2, 'show'), SHOW_ART),
  oldAudio, [path.join(v2, 'show', 'core/engine.js')], lst(path.join(v2, 'show'), SHOW_SCENES), lst(path.join(v2, 'show'), ['scenes/scene7_huntend.js']),
  lst(src, ['core/save.js', 'art/draw.js', 'art/mask.js', 'art/under.js']), ls(path.join(src, 'audio')), lst(src, ['art/grit7.js', 'art/place7_grit_nave.js', 'night/a_soot.js', 'watch/watch.rule.js', 'watch/watch_body.js', 'watch/watch_ui.js', 'watch/signs.js', 'watch/watch_duel.js', 'beats/classic.js', 'fights/hunt.beat.js']),
  lst(src, ['thehunt/hunt.rule.js', 'thehunt/hunt_stages.js', 'thehunt/hunt_ui.js', 'thehunt/hunt_moves.js']),
  ls(path.join(src, 'thehunt'), f => !/^hunt(\.rule|_stages|_ui|_moves|_fight|_main)\.js$/.test(f)), lst(src, ['thehunt/hunt_fight.js', 'thehunt/hunt_main.js']));

const parts = [];
for (const file of files) {
  if (!fs.existsSync(file)) { console.error('build: missing ' + file); process.exit(1); }
  let code = fs.readFileSync(file, 'utf8').replace(/^\ufeff/, '').replace(/\r\n?/g, '\n').replace(/<\/(script)/gi, '<\\/$1');
  parts.push('// ---- ' + path.relative(path.resolve(v2, '..'), file) + ' ----\n' + code.replace(/\s+$/, '') + '\n');
}
if (watch) parts.splice(parts.length - 1, 0, "RIVAL.HuntWatch.use(); RIVAL.Save.KEY = 'rival2.watchhunt.v1';\n");
const shell = fs.readFileSync(path.join(src, 'shell.html'), 'utf8').replace(/\r\n?/g, '\n').replace('SHOW ME MY RIVAL 2.0</title>', 'Show Me My Rival: the Hunt</title>\n<meta name="claude:search" content="A playable pixel-art boss fight for phone and computer, tall screen. You throw Strike, Guard or Feint against a hunter with swords in his back, through five stages: a road, a city, bare hands, the dark, and a last stage where the hunt turns. Black, bone and red, with heavy music and long animated beatings.">');
if (shell.split(MARK).length !== 2) { console.error('build: v2/src/shell.html must contain exactly one ' + MARK); process.exit(1); }
const out = HEADER + shell.replace(MARK, () => parts.join(';\n'));
const outPath = outArg ? path.resolve(process.cwd(), outArg) : path.join(v2, watch ? 'watch-hunt.html' : 'hunt.html');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, out, 'utf8');
const bytes = Buffer.byteLength(out, 'utf8');
console.log('built ' + path.relative(process.cwd(), outPath) + ': ' + parts.length + ' files, ' + (bytes / 1024).toFixed(1) + ' KB of ' + (SIZE_LIMIT / 1000) + ' KB allowed');
if (bytes > SIZE_LIMIT) { console.error('build: the page is over its size limit'); process.exit(1); }
if (/\bhttps?:\/\/(?!www\.w3\.org)/.test(out.replace(/<!--[\s\S]*?-->/g, ''))) console.warn('  warning: the page names a web address; it must make no network requests');
