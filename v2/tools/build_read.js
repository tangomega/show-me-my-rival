// SHOW ME MY RIVAL 2.0 - build of the prototype "Know him": writes v2/read.html, one page without network. node v2/tools/build_read.js [watch] [--out <path>]
// With "watch": the prototype "Watch him", v2/src/watch/*.js into v2/watch.html
// The fortress page (build_night.js) without its rooms, map and seventh fights, and with v2/src/read/*.js in their place. The playable game is not touched.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const v2 = path.resolve(__dirname, '..'), dir = process.argv[2] === 'watch' ? 'watch' : 'read', i = process.argv.indexOf('--out'), out = i > 0 ? path.resolve(process.argv[i + 1]) : path.join(v2, dir + '.html');
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'read-')), 'night.html');
cp.execFileSync('node', [path.join(__dirname, 'build_night.js'), '--out', tmp], { stdio: ['ignore', 'ignore', 'inherit'] });
const page = fs.readFileSync(tmp, 'utf8'), open = page.indexOf('// ---- '), close = page.lastIndexOf('</script>');
const OUT = /^v2\/src\/(rooms\/(?!_fort)|fights\/|thehunt\/|scenes\/|night\/(night_(?!sets|ui)|path|night\.rule)|beats\/(kiln|moves|places7|a_stage)|audio\/(music_bosses|liar))|^v2\/show\/scenes\/scene7_|body7_8\.js|place7_8|place7_kiln|body7_smith/;
const parts = page.slice(open, close).split(/(?=^\/\/ ---- \S+ ----$)/m).filter(p => !OUT.test(p.match(/^\/\/ ---- (\S+) ----/)[1]));
const mine = fs.readdirSync(path.join(v2, 'src', dir)).filter(f => f.endsWith('.js')).sort((a, b) => (/\.rule\./.test(b) - /\.rule\./.test(a)) || (a < b ? -1 : 1));
for (const f of mine) parts.push('// ---- v2/src/' + dir + '/' + f + ' ----\n' + fs.readFileSync(path.join(v2, 'src', dir, f), 'utf8').trimEnd() + '\n;\n');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, page.slice(0, open) + parts.join('') + page.slice(close));
console.log('built ' + out + ': ' + parts.length + ' files, ' + (fs.statSync(out).size / 1024 | 0) + ' KB');
