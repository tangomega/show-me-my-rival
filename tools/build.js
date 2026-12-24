// SHOW ME MY RIVAL - build: inlines src/**/*.js into src/shell.html and writes index.html.
// Zero dependencies. Usage: node tools/build.js [--out <path>]
//   --out <path>   write the page there instead (resolved against the working folder). The sources are always the
//                  src/ next to this script, so a copy of the repo builds from its own src (tools/test_all.js uses this).
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const src = path.join(root, 'src');
const MARK = '/*__CODE__*/';
const HEADER = '<!--\n  SHOW ME MY RIVAL\n  Developed by tangoSHELL \u00b7 2026\n-->\n';

let outArg = null, demo = false;       // --demo: with the pieces that only the demo page has (src/scenes/_tale.js, tale_*, demo*)
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--out') {
    if (i + 1 >= argv.length || !argv[i + 1]) { console.error('build: --out needs a path'); process.exit(1); }
    outArg = argv[++i];
  } else if (a === '--demo') demo = true;
  else if (a.indexOf('--out=') === 0 && a.length > 6) outArg = a.slice(6);
  else { console.error('build: unknown argument ' + a + ' (usage: node tools/build.js [--out <path>])'); process.exit(1); }
}

// Build order is the contract in INTERFACES.md.
const ORDER = [
  'core/rng.js', 'core/save.js',
  'art/palette.js', 'art/pix.js', 'art/font.js', 'art/sprites.js', 'art/ghost.js', 'art/icons.js', 'art/backgrounds.js', 'art/arena7.js', 'art/arena7b.js', 'art/ui.js', 'art/fx.js',
  // the seventh fight's picture (ART7.md)
  'art/pal7.js', 'gfx/lens7.js', 'art/look7.js', 'art/light6.js', 'art/paint7.js',
  // the nine rooms of fights 1 to 6 (LOOK6.md): after paint7's brushes and light6's default light
  'art/rooms_a.js', 'art/rooms_b.js', 'art/rooms_c.js', 'art/room6_draught.js', 'art/room6_wake.js', 'art/room_kiln.js', 'art/room6_feast.js', 'art/room_feast.js', 'art/room6_stage.js', 'art/room_stage.js',
  'art/place7_1.js', 'art/place7_2.js', 'art/place7_3.js', 'art/place7_4.js', 'art/place7_5.js', 'art/place7_6.js', 'art/place7_7.js', 'art/place7_8.js', 'art/place7_8b.js', 'art/place7_9.js', 'art/place7_9b.js', 'art/place7_10.js', 'art/place7_10b.js', 'art/place7_11.js', 'art/place7_12.js',
  'art/rig7.js', 'art/poses7.js', 'art/body7_ash.js', 'art/body7_wake.js', 'art/body7_1.js', 'art/body7_r1.js', 'art/body7_r1g.js', 'art/body7_2.js', 'art/body7_3.js', 'art/body7_4.js', 'art/body7_5.js', 'art/body7_6.js', 'art/body7_7.js', 'art/body7_8.js', 'art/body7_9.js', 'art/body7_10.js', 'art/body7_11.js', 'art/body7_12.js', 'art/fx7.js', 'art/hit7.js', 'art/hit7b.js',
  'audio/audio.js', 'audio/rooms.js', 'audio/rooms2.js', 'audio/fight.js', 'audio/impact.js', 'audio/hunt.js',
  'text/strings.js', 'text/taunts.js', 'text/dossier.js', 'text/forge.js', 'text/karma.js', 'text/things7.js', 'text/trials.js', 'text/pages.js',
  'ai/brain.js',
  'game/boons.js', 'game/combat.js', 'game/trials.js', 'game/pages.js', 'game/altar.js', 'game/weigh7.js', 'game/lesson7.js', 'game/karma.js', 'game/forge.js', 'game/scenes7.js', 'game/things7.js', 'game/press7.js', 'game/red7.js', 'game/hunt7.js', 'game/lie7.js', 'game/duel7.js', 'game/knot7.js', 'game/echo7.js', 'game/heave7.js', 'game/shape7.js', 'game/run.js',
  'core/engine.js'
];

function sceneFiles() {
  const dir = path.join(src, 'scenes');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith('.js') && (demo || !/^(_tale|tale_|demo)/.test(f))).sort().map(f => 'scenes/' + f);
}

// Whole-line comments and indentation stay in src/ and out of the page. A line is only touched outside template
// literals and block comments; the sources use neither for code, and a file that does is inlined unchanged.
// A remark behind code goes too, if three spaces stand before it and every quote before it is closed.
function tail(l) {
  const m = /^(.*?[;,{}()\]\w'"])[ \t]{3,}\/\/ .*$/.exec(l); if (!m) return l;
  const n = q => (m[1].replace(/\\./g, '').split(q).length - 1) % 2; return n("'") || n('"') ? l : m[1];
}
// Spaces beside a sign mean nothing outside a string: they stay in src/ too. A line that may hold a regular expression, or a
// string that is not closed on it, is left as it is; so is every space between two words, between + + and - -, and
// behind a <, where a name could be taken for a tag.
function tight(l) {
  let out = '', q = '', i, c, a, b;
  for (i = 0; i < l.length; i++) {
    c = l[i];
    if (q) { out += c; if (c === '\\') out += l[++i] || ''; else if (c === q) q = ''; continue; }
    if (c === "'" || c === '"') { q = c; out += c; continue; }
    if (c === '/' && (l[i + 1] === '/' || l[i + 1] === '*' || /(^|[^\w$)\].\s])\s*$|\b(return|typeof|case|in|of)\s*$/.test(out))) return l;
    if (c === ' ' || c === '\t') {
      while (l[i + 1] === ' ' || l[i + 1] === '\t') i++;
      a = out[out.length - 1] || ''; b = l[i + 1] || '';
      if (/[\w$]/.test(a) && /[\w$]/.test(b) || a === b && /[-+]/.test(a) || /[\d]/.test(a) && b === '.' || a === '<') out += ' ';
      continue;
    }
    out += c;
  }
  return q ? l : out;
}
function slim(code) {
  const bare = code.replace(/^[ \t]*\/\/.*$/gm, '').replace(/\/\/[^\n]*`[^\n]*$/gm, '');
  if (bare.indexOf('`') >= 0 || /\\\n/.test(code)) return code;
  const block = /\/\*/.test(code.replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g, '""'));      // a comment over several lines: its lines look like code
  return code.split('\n').map(l => tail(l).replace(/^[ \t]+/, '').replace(/[ \t]+$/, '')).filter(l => l && !/^\/\//.test(l)).map(block ? l => l : tight)
    .reduce((out, l) => { const was = out[out.length - 1]; if (!block && l[0] === '}' && was && was.indexOf('//') < 0) out[out.length - 1] = was + l; else out.push(l); return out; }, []).join('\n');      // a closing brace needs no line of its own
}

const files = ORDER.concat(sceneFiles(), ['main.js']);
const parts = [];
const missing = [];
for (const rel of files) {
  const file = path.join(src, rel);
  if (!fs.existsSync(file)) { missing.push(rel); continue; }
  let code = fs.readFileSync(file, 'utf8').replace(/^\ufeff/, '').replace(/\r\n?/g, '\n');
  if (/<!--/.test(code)) console.warn('  warning: "<!--" inside ' + rel + ' (legal, but avoid it inside an inline script)');
  // A literal "</script" would end the inline script block; "<\/script" is identical inside JS strings and regexes.
  code = code.replace(/<\/(script)/gi, '<\\/$1');
  code = slim(code);
  parts.push('// ---- ' + rel + ' ----\n' + code.replace(/\s+$/, '') + '\n');
}
for (const rel of missing) console.log('  note: skipped (not written yet): src/' + rel);

const shellPath = path.join(src, 'shell.html');
if (!fs.existsSync(shellPath)) { console.error('build: src/shell.html is missing'); process.exit(1); }
const shell = fs.readFileSync(shellPath, 'utf8').replace(/^\ufeff/, '').replace(/\r\n?/g, '\n');
if (shell.split(MARK).length !== 2) { console.error('build: src/shell.html must contain exactly one ' + MARK + ' marker'); process.exit(1); }

const bundle = parts.join(';\n');
const out = HEADER + shell.replace(MARK, () => bundle);   // function form: no "$" substitution surprises
const outPath = outArg ? path.resolve(process.cwd(), outArg) : path.join(root, 'index.html');
if (outArg) fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, out, 'utf8');

const bytes = Buffer.byteLength(out, 'utf8');
const shown = outArg ? (path.relative(process.cwd(), outPath) || outPath) : 'index.html';
console.log('built ' + shown + ': ' + parts.length + ' files, ' + (bytes / 1024).toFixed(1) + ' KB (' + bytes + ' bytes)');
