// SHOW ME MY RIVAL 2.0 - build of the fortress: writes v2/night.html, one page without network. node v2/tools/build_night.js [--out <path>] [--with <file.js>]...  (a file that is not in the page yet) [--watch]  (writes v2/watch-night.html: the rooms where he is read from his body, src/night/night_watch*.js) [--walk]  (writes v2/walk-night.html: the map alone)
// The rooms, the path through them and the four seventh fights go in (list below); v2/tools/build.js stays the build of the whole 2.0.
'use strict';
const fs = require('fs');
const path = require('path');
const v2 = path.resolve(__dirname, '..'), src = path.join(v2, 'src'), old = path.resolve(v2, '..', 'src');
const MARK = '/*__CODE__*/';
const HEADER = '<!--\n  SHOW ME MY RIVAL 2.0\n  Developed by tangoSHELL \u00b7 2026\n-->\n';
const SIZE_LIMIT = 9400000;      // a limit of our own: the recorded orchestra (348 KB) needed the room

let outArg = null, watch = false, duel = false, walk = false; const extra = [];
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) { if (argv[i] === '--out' && argv[i + 1]) outArg = argv[++i]; else if (argv[i] === '--watch') watch = true; else if (argv[i] === '--duel') watch = duel = true;      // --duel: the same page, but it opens with the Duel and nothing else (src/duelpage.js)
  else if (argv[i] === '--walk') walk = true; else if (argv[i] === '--with' && argv[i + 1]) extra.push(path.resolve(argv[++i])); else { console.error('build: unknown argument ' + argv[i]); process.exit(1); } }

function ls(dir, test) { return fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.js') && (!test || test(f))).sort().map(f => path.join(dir, f)) : []; }
const oldAudio = ls(path.join(old, 'audio')).sort((a, b) => (path.basename(a) === 'audio.js' ? -1 : path.basename(b) === 'audio.js' ? 1 : a < b ? -1 : 1));
// The hunt's beatings and the stage they and all fights here are played on: the first game's files, unchanged (v2/show/).
const SHOW_ART = ['art/sprites.js',                                                       // rig7.js wraps its R.Art.anim / fighter / frameImg
  'art/pal7.js', 'gfx/lens7.js', 'art/look7.js', 'art/paint7.js', 'art/place7_8.js', 'art/place7_8b.js',      // the hunt's place and its light
  'art/rig7.js', 'art/poses7.js', 'art/body7_ash.js', 'art/body7_1.js', 'art/body7_r1.js', 'art/body7_8.js',  // the rig; you (ash7); G.fall (k1); the six dead (r1); him, k8 and k8b
  'art/fx7.js', 'art/hit7.js', 'art/hit7b.js'];
const SHOW_SCENES = ['scenes/_stage7.js', 'scenes/scene7_beat.js', 'scenes/scene7_fall.js', 'scenes/scene7_fall2.js', 'scenes/scene7_hands.js', 'scenes/scene7_hands2.js'];
const ART = ['draw.js', 'mask.js', 'body7_smith.js', 'place7_kiln.js', 'grit7.js', 'place7_grit.js', 'place7_grit_nave.js', 'place7_grit_kit.js', 'place7_grit_color.js'], SEVENTH = /^(_seven|_liar_|liar|duel|cruel|seven_liar)/;
const lst = (d, n) => n.map(f => path.join(d, f));
// Of the first game: the Nave as it stands in fights 1 to 6 (its place, its light, its shoves) and your own body in black (k4). Of 2.0: the Kiln, the bosses' music.
const files = [].concat(
  lst(old, ['core/rng.js', 'art/palette.js', 'art/pix.js', 'art/font.js', 'art/fx.js']), lst(path.join(v2, 'show'), SHOW_ART),
  lst(old, ['art/light6.js', 'art/rooms_a.js', 'art/body7_4.js']), oldAudio, [path.join(v2, 'show', 'core/engine.js')], lst(path.join(v2, 'show'), SHOW_SCENES), lst(path.join(v2, 'show'), ['scenes/scene7_huntend.js']), lst(old, ['scenes/_moves_a.js']),
  lst(src, ['core/save.js', 'art/draw.js', 'art/mask.js', 'art/body7_smith.js', 'art/place7_kiln.js', 'art/grit7.js', 'art/place7_grit.js', 'art/place7_grit_nave.js', 'art/place7_grit_kit.js', 'art/place7_grit_color.js']),
  // behind the last door: the shared rule and scene of 2.0, and the Duel, the Liar and the Cruel with it (the Hunt has a rule of its own, below)
  lst(src, ['core/config.js', 'core/bus.js', 'core/rule.js', 'core/mind.js']), ls(path.join(src, 'fights'), f => f.endsWith('.rule.js') && SEVENTH.test(f)), ls(path.join(src, 'art'), f => !ART.includes(f)), ls(path.join(src, 'audio')),
  lst(src, ['beats/a_stage.js', 'beats/moves_fg.js', 'beats/moves_gs.js', 'beats/moves_sf.js', 'beats/moves_tie.js', 'beats/places7.js']), lst(src, ['beats/classic.js', 'beats/kiln_his.js', 'beats/kiln_set.js', 'beats/kiln_yours.js', 'fights/hunt.beat.js']),
  lst(src, ['read/read.rule.js', 'read/read_body.js', 'watch/watch.rule.js', 'watch/watch_body.js']), ls(path.join(src, 'night'), f => f.endsWith('.rule.js')), lst(src, ['night/a_soot.js', 'watch/watch_ui.js', 'watch/signs.js', 'watch/watch_duel.js']),      // read/: he is won by knowing him
  ls(path.join(src, 'rooms')), extra,                                       // the other rooms of the fortress: _fort.js first, then <room>.rule.js (its goal) and <room>_*.js
  ls(path.join(src, 'fights'), f => !f.endsWith('.rule.js') && f !== 'hunt.beat.js' && f !== 'seven.js' && (SEVENTH.test(f) || f === '_fights.js' || f === 'seven.chain.js' || f === '_unmask.js')), lst(src, ['scenes/fight.js', 'scenes/unmask.js']),
  watch ? ls(path.join(src, 'duelwatch')) : [], duel ? [path.join(src, 'duelpage.js')] : [],                            // the Duel read from his body
  ls(path.join(src, 'night'), f => !f.endsWith('.rule.js') && f !== 'night_main.js' && f !== 'a_soot.js'),
  watch ? lst(src, ['liarwatch/liar_watch.rule.js', 'liarwatch/liar_watch_body.js', 'liarwatch/liar_watch_ui.js', 'liarwatch/liar_watch_fight.js']).concat(ls(path.join(src, 'liarwatch'), f => f.startsWith('liar_watch_z_'))) : [],      // the Liar read from his body
  lst(src, ['thehunt/hunt.rule.js', 'thehunt/hunt_stages.js', 'thehunt/hunt_ui.js', 'thehunt/hunt_moves.js']), ls(path.join(src, 'thehunt'), f => !/^hunt(\.rule|_stages|_ui|_moves|_fight|_main)\.js$/.test(f)), lst(src, ['thehunt/hunt_fight.js', 'thehunt/hunt_main.js']), lst(src, ['night/night_main.js']));

const parts = [];
for (const file of files) {
  if (!fs.existsSync(file)) { console.error('build: missing ' + file); process.exit(1); }
  let code = fs.readFileSync(file, 'utf8').replace(/^\ufeff/, '').replace(/\r\n?/g, '\n').replace(/<\/(script)/gi, '<\\/$1');
  code = code.replace(/^[ \t]*\/\/.*\n/gm, '');      // lines that are only a comment stay in the source: the page is near its limit
  // Indents and the comments behind a line stay in the source too. A file with a text of several lines (`) is left as it is; so is a comment with a quote mark in it, or one behind an open quote.
  if (!code.includes('`')) code = code.replace(/^[ \t]+/gm, '').replace(/^(.*?[;{},)]) {2,}\/\/[^'"\n]*$/gm, (all, line) => ["'", '"'].every(q => line.split(q).length % 2) ? line : all);
  parts.push('// ---- ' + path.relative(path.resolve(v2, '..'), file) + ' ----\n' + code.replace(/\s+$/, '') + '\n');
}
if (watch) parts.splice(parts.length - 1, 0, "RIVAL.NightWatch.on = true; RIVAL.HuntWatch.use(); RIVAL.DuelWatch.use(); RIVAL.Save.KEY = 'rival2.watch.v1';\n");      // the switch, and a save of its own
if (walk) parts.splice(parts.length - 1, 0, "RIVAL.NightWalk.on = true; RIVAL.Save.KEY = 'rival2.walk.v1';\n");      // only the map: a night without the fights (night_walk.js)
const shell = fs.readFileSync(path.join(src, 'shell.html'), 'utf8').replace(/\r\n?/g, '\n').replace('SHOW ME MY RIVAL 2.0</title>', 'Show Me My Rival: the fortress</title>');
if (shell.split(MARK).length !== 2) { console.error('build: v2/src/shell.html must contain exactly one ' + MARK); process.exit(1); }
const out = HEADER + shell.replace(MARK, () => parts.join(';\n'));
const outPath = outArg ? path.resolve(process.cwd(), outArg) : path.join(v2, walk ? 'walk-night.html' : duel ? 'watch-duel.html' : watch ? 'watch-night.html' : 'night.html');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, out, 'utf8');
const bytes = Buffer.byteLength(out, 'utf8');
console.log('built ' + path.relative(process.cwd(), outPath) + ': ' + parts.length + ' files, ' + (bytes / 1024).toFixed(1) + ' KB of ' + (SIZE_LIMIT / 1000) + ' KB allowed');
if (bytes > SIZE_LIMIT) { console.error('build: the page is over its size limit'); process.exit(1); }
if (/\bhttps?:\/\/(?!www\.w3\.org)/.test(out.replace(/<!--[\s\S]*?-->/g, ''))) console.warn('  warning: the page names a web address; it must make no network requests');
