// SHOW ME MY RIVAL 2.0 - build of the TRIAL of a new Liar (src/liartrial): one page without network, v2/liartrial.html. node v2/tools/liar/build_trial.js [--out <path>]
// The fortress page (build_night.js) without its rooms, map and last fights, and with src/liartrial/*.js in their place. The game itself is not touched, and nothing in it reads that folder.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const v2 = path.resolve(__dirname, '..', '..'), i = process.argv.indexOf('--out'), out = i > 0 ? path.resolve(process.argv[i + 1]) : path.join(v2, 'liartrial.html'), dir = path.join(v2, 'src', 'liartrial');
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'trial-')), 'night.html');
cp.execFileSync('node', [path.join(__dirname, '..', 'build_night.js'), '--out', tmp], { stdio: ['ignore', 'ignore', 'inherit'] });
const page = fs.readFileSync(tmp, 'utf8'), open = page.indexOf('// ---- '), close = page.lastIndexOf('</script>');
const OUT = /^v2\/src\/(rooms\/(?!_fort)|duelpage|liar|opening|title|scenes\/|thehunt\/hunt_main|night\/(night_(?!sets|ui)|path|night\.rule|profile|field|first|apex)|beats\/kiln|audio\/(music_bosses|liar|music_duel))|place7_kiln|body7_smith/;
const all = page.slice(open, close).split(/(?=^\/\/ ---- \S+ ----$)/m), name = p => p.match(/^\/\/ ---- (\S+) ----/)[1], parts = all.filter(p => !OUT.test(name(p)));
if (process.argv.includes('--list')) { all.forEach(p => console.log((OUT.test(name(p)) ? '- ' : '+ ') + (p.length / 1024 | 0) + ' ' + name(p))); }
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()) parts.push('// ---- v2/src/liartrial/' + f + ' ----\n' + fs.readFileSync(path.join(dir, f), 'utf8').trimEnd() + '\n;\n');
fs.writeFileSync(out, page.slice(0, open).replace(/^(<!--[\s\S]*?-->\s*)<!DOCTYPE html>/, '<!DOCTYPE html>\n$1').replace(/<title>[^<]*<\/title>/, '<title>The Liar, a trial</title>\n<meta name="claude:search" content="A short boss fight for the phone in dark pixel art. Three buttons, Strike, Guard and Feint, read from the enemy\'s body. Only the real enemy breaks the floor when he steps; cloth copies do not. A sword duel that turns into a fist fight, about five minutes.">') + parts.join('') + page.slice(close));
fs.rmSync(path.dirname(tmp), { recursive: true });
console.log('built ' + out + ': ' + parts.length + ' files, ' + (fs.statSync(out).size / 1024 | 0) + ' KB');
