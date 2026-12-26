// SHOW ME MY RIVAL - a page to look at the seventh fights without playing six others first (KARMA.md).
//   node tools/preview.js <out.html>      the built index.html with a menu in front of it. The game itself is untouched.
//   node tools/preview.js <out.html> duel  only the champion's duel and its moments
'use strict';
const fs = require('fs'), path = require('path');
const out = process.argv[2];
if (!out) { console.error('usage: node tools/preview.js <out.html>'); process.exit(1); }
let html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const at = html.search(/<!doctype html>/i), lead = html.slice(0, at);
html = '<!DOCTYPE html>' + lead + html.slice(at + 15);
const search = '<meta name="claude:search" content="Playable preview of Show Me My Rival, a pixel-art sword duel game. A menu starts the whole game or jumps straight to one of its seventh fights: ruthless, merciful, deceitful or mixed. Dark pixel look, made for phones, tap or keys 1, 2, 3.">';
html = html.replace(/<\/title>/i, m => m + '\n' + search);
const menu = `
<style>#pv{position:fixed;inset:0;z-index:99;background:#0b0a12;color:#ece6d8;font:16px/1.4 ui-monospace,Menlo,Consolas,monospace;display:flex;flex-direction:column;align-items:center;gap:10px;overflow:auto;padding:20px;text-align:center}
#pv h1{font-size:22px;margin:0}#pv button{flex:none}#pv p{margin:0 0 8px;max-width:34ch;color:#a9a4b8}#pv button{font:inherit;width:min(320px,100%);min-height:52px;background:#1d1a2b;color:#ece6d8;border:2px solid #b98436;cursor:pointer}#pv button:focus-visible{outline:3px solid #fff}#pv small{color:#a9a4b8}</style>
<div id="pv"><h1>Show me my rival</h1><p>Play the whole game, or jump straight to fight 7 with six endings already chosen.</p>
<button data-e="">Whole game</button><button data-e="SSSSSS">Fight 7: ruthless</button><button data-e="SSSSSS" data-h="1">NEW: the hunt, first stretch</button><button data-c="enter">NEW: the champion's duel (merciful)</button><button data-e="FFFFFF" data-lie="">NEW: it lies exactly once</button><button data-e="GGGGGG">Fight 7: merciful</button><button data-e="FFFFFF">Fight 7: deceitful</button><button data-e="SGFSGF">Fight 7: mixed</button><button data-e="SGFSFF">The same mix, but fight 5 differs</button>
<p>Or see only the finishing blows. Your first move wins the fight; then choose how to end it. Each past makes the same blow look different.</p>
<button data-l="">Finish: your very first</button><button data-l="SSS">Finish: after 3 kills</button><button data-l="SSSSS">Finish: after 5 kills</button><button data-l="GGGGG">Finish: after sparing 5</button><button data-l="FFFFF">Finish: after 5 lies</button>
<p>The champion's duel, one moment at a time.</p>
<button data-c="fall_r">He falls: your choice</button><button data-c="fall_p">You fall</button><button data-c="kill_S">His last blow: Strike</button><button data-c="kill_G">His last blow: Guard</button><button data-c="kill_F">His last blow: Feint</button><button data-c="last">Your last blow: three endings</button>
<p>The one lie, from a later moment.</p>
<button data-e="FFFFFF" data-lie='{"at":0,"step":6}'>The lie comes next turn, at step 6</button><button data-e="FFFFFF" data-lie="S">It kills you: The walk back</button><button data-e="FFFFFF" data-lie="G">It kills you: Held</button><button data-e="FFFFFF" data-lie="F">It kills you: The hand</button>
<small>A jump replaces the run you are in.</small></div>
<script>['pointerdown', 'pointerup', 'touchstart', 'touchmove', 'touchend'].forEach(function (t) { document.getElementById('pv').addEventListener(t, function (ev) { ev.stopPropagation(); }); });      // the game stops every touch, and a stopped touch is no click
document.getElementById('pv').addEventListener('click', function (ev) {
  var b = ev.target.closest('button'), R = RIVAL, G = R.Game, r, i, e, o; if (!b) return; e = b.dataset.e;
  if (b.dataset.c) { document.getElementById('pv').remove(); if (R.Audio && R.Audio.init) R.Audio.init(); R.Duel7Scene.go(b.dataset.c); return; }
  if (b.dataset.l !== undefined) { last(b.dataset.l); return; }
  document.getElementById('pv').remove(); if (R.Audio && R.Audio.init) R.Audio.init(); if (!e) return; if (b.dataset.lie !== undefined) { lie(e, b.dataset.lie); return; } if (b.dataset.h) R.Hunt7.again = function () { jump(e, true); }; jump(e, !!b.dataset.h);
});
// The one lie (src/game/lie7.js). d: '' from the bow, a move: the first exchange kills you by it, else where it starts. To play again is always from the bow.
function lie(e, d) {
  var H = RIVAL.Lie7; H.jump = d.charAt(0) === '{' ? JSON.parse(d) : null; H.kill = d.length === 1 ? d : null;
  H.again = function () { lie(e, ''); }; jump(e, false, true); H.jump = H.kill = null;
}
function jump(e, hunt, one) {
  var R = RIVAL, G = R.Game, r, i, o;
  G.meta.seenTutorial = true; G.newRun(null); r = G.run;
  for (i = 1; i < 7; i++) {
    r.duelN = i; r.stage = 'duel'; r.duel = null; R.Run.startDuel(r, G.brain); r.duel.over = 'p'; r.duel.trial.way = R.Trials.byId[r.duel.trial.id].ways[i % 2];
    R.Forge.endWith(r, e[i - 1]); o = R.Run.endDuel(r, G.meta, 'p', G.brain.dossier()); R.Run.pick(r, o.choices[0], G.meta);
  }
  if (hunt) r.hunt7 = true; if (one) r.lie7 = true;
  r.duelN = 7; r.pHp = hunt ? r.pMaxHp : Math.min(r.pMaxHp, 24); R.Run.startDuel(r, G.brain); G.save(); R.Engine.go('duel');
}
function last(l) {
  var R = RIVAL, G = R.Game, C = R.Combat, real = C.resolve, r;
  document.getElementById('pv').remove(); if (R.Audio && R.Audio.init) R.Audio.init();
  G.meta.seenTutorial = true; G.newRun(null); r = G.run; r.scars = l.split('').map(function (b, i) { return { n: i + 2, blow: b, room: 'nave', way: null }; }); r.duelN = 1; R.Run.startDuel(r, G.brain); r.duel.r.hp = 1;
  C.resolve = function (d, p, q, x) {
    if (d !== r.duel) return real(d, p, q, x);
    d.r.hp = 1; d.r.status.fortify = 0; var o = real(d, p, { S: 'F', G: 'S', F: 'G' }[p], Object.assign({ unchecked: true }, x)); if (d.over && d.trial) d.trial.way = R.Trials.byId[d.trial.id].ways[1]; return o;
  };
  G.save(); R.Engine.go('duel');
}</script>
`;
const DUEL = [['enter', 'Fight him'], ['fall_r', 'He falls: your choice'], ['fall_p', 'You fall'], ['kill_S', 'His last blow: Strike'], ['kill_G', 'His last blow: Guard'], ['kill_F', 'His last blow: Feint'], ['kill_cut', 'His last blow, if you cut him'], ['last', 'Your last blow: three endings'], ['alone', 'The end, if you cut him']];
const only = process.argv[3] === 'duel';
if (only) html = html.replace(/<title>[^<]*/i, "<title>The champion's duel").replace(/(<meta name="claude:search" content=")[^"]*/, "$1Playable first piece of a pixel-art sword duel against a fair champion, the seventh fight of the game Show Me My Rival. A menu starts the duel or jumps to one of its moments, such as the fall, the finishing blows and the endings. Three buttons: Strike, Guard, Feint. Made for a phone.");
const page = !only ? menu : menu.replace(/<h1>[\s\S]*?<small>[\s\S]*?<\/small>/, "<h1>The champion's duel</h1><p>Fight 7 for somebody who spared all six. A blow that lands goes over to the one it hit, and is stronger there. Tap twice to skip a scene.</p>" + DUEL.map(q => '<button data-c="' + q[0] + '">' + q[1] + '</button>').join('') + '<small>Turn the sound on.</small>').replace('R.Duel7Scene.go(b.dataset.c); return;', 'R.Duel7Scene.done = function () { location.reload(); }; R.Duel7Scene.go(b.dataset.c); return;');
html = html.replace(/<\/body>/i, () => page + '</body>');
if (html.indexOf('id="pv"') < 0) { console.error('no </body> in index.html'); process.exit(1); }
fs.writeFileSync(out, html);
console.log('wrote ' + out + ', ' + (html.length / 1024).toFixed(0) + ' KB');
