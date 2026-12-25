// SHOW ME MY RIVAL 2.0 - build: writes v2/index.html, a page of its own beside the first game (index.html in the
// repo root is not touched and nothing of 2.0 goes into it). Zero dependencies. Usage: node v2/tools/build.js [--out <path>]
// What goes in, in this order:
//   1. from the first game's src/: core/rng.js, art/palette.js, art/pix.js, art/font.js, art/fx.js, audio/*.js
//      (audio.js first), core/engine.js. They are used as they are, under the same global RIVAL.
//   2. from v2/src/: core/ (save.js, config.js, bus.js, rule.js, mind.js, then the rest), then every *.rule.js of
//      fights/, book/, karma/ and record/, then art/, audio/, beats/, karma/, book/, record/, fights/ (the rest), scenes/, each alphabetical,
//      then main.js. A new file in one of these folders is picked up without touching this script.
'use strict';
const fs = require('fs');
const path = require('path');
const v2 = path.resolve(__dirname, '..'), src = path.join(v2, 'src'), old = path.resolve(v2, '..', 'src');
const MARK = '/*__CODE__*/';
const HEADER = '<!--\n  SHOW ME MY RIVAL 2.0\n  Developed by tangoSHELL \u00b7 2026\n-->\n';
const SIZE_LIMIT = 3000000;

let outArg = null;
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) { if (argv[i] === '--out' && argv[i + 1]) outArg = argv[++i]; else { console.error('build: unknown argument ' + argv[i]); process.exit(1); } }

function ls(dir, test) { return fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.js') && (!test || test(f))).sort().map(f => path.join(dir, f)) : []; }
const oldAudio = ls(path.join(old, 'audio')).sort((a, b) => (path.basename(a) === 'audio.js' ? -1 : path.basename(b) === 'audio.js' ? 1 : a < b ? -1 : 1));
const CORE = ['save.js', 'config.js', 'bus.js', 'rule.js', 'mind.js'];
const files = [].concat(
  ['core/rng.js', 'art/palette.js', 'art/pix.js', 'art/font.js', 'art/fx.js'].map(f => path.join(old, f)), oldAudio, [path.join(old, 'core/engine.js')],
  CORE.map(f => path.join(src, 'core', f)), ls(path.join(src, 'core'), f => !CORE.includes(f)),
  ['fights', 'book', 'karma', 'record'].reduce((a, d) => a.concat(ls(path.join(src, d), f => f.endsWith('.rule.js'))), []),
  ls(path.join(src, 'art')), ls(path.join(src, 'audio')), ls(path.join(src, 'beats')), ls(path.join(src, 'karma'), f => !f.endsWith('.rule.js')), ls(path.join(src, 'book'), f => !f.endsWith('.rule.js')), ls(path.join(src, 'record'), f => !f.endsWith('.rule.js')),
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
