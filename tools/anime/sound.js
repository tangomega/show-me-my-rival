// the sound of the film as a list of calls to the game's own synth: node sound.js out.json (times are tied to the shots, so a shot can be made longer)
'use strict';
require('./load.js'); const fs = require('fs'), { shots } = require('./duel.js'), at = {}, list = []; let n = 0; for (const s of shots) { at[s.id] = n; n += s.n; }
const s = (id, f, name, opts) => list.push([(at[id] + f) / 24 * 1000, 'sfx', name, opts || {}]), m = (id, f, cue, fade) => list.push([(at[id] + f) / 24 * 1000, 'music', cue, fade]);
s('wide', 2, 'gust', { vol: 0.5 }); s('wide', 28, 'gust', { vol: 0.35 }); s('hands', 7, 'guard_up', { vol: 0.35, pitch: 0.7 }); s('hands', 13, 'clank', { vol: 0.3, pitch: 0.7 }); s('eye', 5, 'tick', { vol: 0.4 });
s('read1', 7, 'draw', { pitch: 0.6, vol: 0.6 }); s('read1', 24, 'tick', { vol: 0.5 }); s('read1', 50, 'select');
// one
s('foot', 4, 'land', { pitch: 0.7 }); s('catch', 1, 'whoosh_s', { pitch: 0.7 }); s('catch', 4, 'clash_s', { pitch: 0.8 }); s('catch', 5, 'clang', { pitch: 0.7, vol: 0.7 }); s('catch', 20, 'step', { pitch: 0.4 }); s('bind', 2, 'clank', { pitch: 0.5, vol: 0.5 });
s('slip', 2, 'whoosh_f', { pitch: 1.1, vol: 0.7 }); s('slip', 8, 'step', { pitch: 0.5 }); s('slip', 12, 'whoosh_s', { pitch: 1.2 }); s('answer', 3, 'hit', { pitch: 0.9 }); s('answer', 14, 'land', { pitch: 0.8, vol: 0.7 }); s('answer', 38, 'crack', { vol: 0.5, pitch: 1.3 });
// two
m('read2', 0, 'altar1', 1.5); s('read2', 10, 'guard_up'); s('read2', 14, 'tick', { vol: 0.5 }); s('read2', 40, 'select');
for (let i = 0; i < 4; i++) s('run', 2 + i * 5.5, 'step', { pitch: 0.8, vol: 0.8 }); s('above', 0, 'leap'); s('wall', 1, 'whoosh_s', { pitch: 0.6 }); s('wall', 3, 'clash_g', { pitch: 0.7 }); s('wall', 3, 'parry', { pitch: 0.6, vol: 0.8 }); s('ringabove', 0, 'gust', { vol: 0.8 }); s('turn', 3, 'whoosh_f', { pitch: 0.6 }); s('turn', 8, 'land', { pitch: 1, vol: 0.5 });
s('throw', 3, 'whoosh_s', { pitch: 0.5 }); s('throw', 5, 'cut_big', { pitch: 0.8 }); s('skid', 9, 'land', { pitch: 0.5 }); s('skid', 11, 'dash', { pitch: 0.6, vol: 0.6 }); s('skid', 18, 'land', { pitch: 0.7, vol: 0.7 }); s('waits', 10, 'gust', { vol: 0.5 }); s('waits', 28, 'step', { pitch: 0.6, vol: 0.6 }); s('nod', 25, 'draw', { pitch: 0.7, vol: 0.5 }); s('nod', 34, 'clank', { pitch: 0.7, vol: 0.35 });
// three
s('read3', 5, 'draw', { pitch: 0.8, vol: 0.6 }); s('read3', 14, 'tick', { vol: 0.5 }); s('read3', 38, 'select'); s('read3', 42, 'lock', { vol: 0.6 });
for (const [id, k] of [['runB', 0], ['runB', 5], ['runA', 0], ['runA', 5], ['feet', 0], ['feet', 4]]) s(id, k, 'step', { pitch: 0.9 }); s('eyeB', 0, 'whoosh_f', { pitch: 1.3, vol: 0.5 });
[[6, 'clash_s', 1], [14, 'whoosh_s', 1.2], [16, 'leap', 1], [25, 'land', 0.7], [35, 'clash_s', 0.85], [38, 'clank', 0.5], [47, 'clash_g', 0.8], [49, 'whoosh_f', 0.6]].forEach(q => s('five', q[0], q[1], { pitch: q[2] })); s('five', 11, 'whoosh_f', { pitch: 0.9 }); s('five', 23, 'whoosh_s', { pitch: 0.8 });
m('five', 52, null, 0.3); s('one', 0, 'deathblow'); s('one', 0, 'cut_big', { pitch: 1.2 }); s('field', 14, 'gust', { vol: 1 }); s('field', 22, 'gust', { vol: 0.8 });
m('sun', 6, 'altar1', 3); s('sun', 26, 'whoosh_f', { pitch: 0.5, vol: 0.5 }); s('sun', 59, 'crack', { pitch: 0.9 }); s('sun', 76, 'clank', { pitch: 1.4, vol: 0.35 });
s('light', 9, 'step', { pitch: 0.6, vol: 0.5 }); s('light', 16, 'bell', { pitch: 1, vol: 0.6 }); m('light', 2, null, 0.8);
s('again', 14, 'gust', { vol: 0.4 }); s('again', 44, 'draw', { pitch: 0.6, vol: 0.7 }); s('again', 58, 'guard_up', { pitch: 0.7, vol: 0.5 });
list.sort((a, b) => a[0] - b[0]); fs.writeFileSync(process.argv[2], JSON.stringify({ frames: Math.round(n / 24 * 60), audio: list }));
