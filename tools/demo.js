// SHOW ME MY RIVAL - the grand demo as one page: the game, the playable ideas, and the road that leads through them (src/scenes/demo.js).
//   node tools/demo.js <out.html>
// It keeps its own save, so a run in the real game is never touched.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const out = process.argv[2] && path.resolve(process.argv[2]);
if (!out) { console.error('usage: node tools/demo.js <out.html>'); process.exit(1); }
cp.execFileSync(process.execPath, [path.join(__dirname, 'build.js'), '--demo', '--out', out], { stdio: 'inherit' });
let html = fs.readFileSync(out, 'utf8');
const at = html.search(/<!doctype html>/i); html = '<!DOCTYPE html>' + html.slice(0, at) + html.slice(at + 15);
function swap(from, to) { const n = html.split(from).length - 1; if (n !== 1) { console.error('demo: found ' + n + ' times, not once: ' + from); process.exit(1); } html = html.replace(from, () => to); }
html = html.replace(/<title>[^<]*<\/title>/i, '<title>Show Me My Rival: the grand demo</title>\n<meta name="claude:search" content="The grand demo of Show Me My Rival, a pixel-art sword duel game. A road through every boss fight and idea: what is built is played for real, what is only an idea is marked so. Made for phones, tap or keys 1, 2, 3.">');
const key = /'rival\.save\.v1'/g; if (!key.test(html)) { console.error('demo: the save key is not where it was'); process.exit(1); }
html = html.replace(/rival\.save\.v1/g, 'rival.demo.v1');
swap("var first = 'title'", "var first = 'demo'");
// pictures: tools/demo_pics/<id>.png, 180 pixels wide
const dir = path.join(__dirname, 'demo_pics'), pics = {}; if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (/\.png$/.test(f)) pics[f.slice(0, -4)] = 'data:image/png;base64,' + fs.readFileSync(path.join(dir, f)).toString('base64');
swap('</body>', `<style>#safe{padding-top:calc(env(safe-area-inset-top,0px) + 40px)!important}#road{position:fixed;left:0;right:0;top:0;z-index:9;height:calc(env(safe-area-inset-top,0px) + 44px);padding:env(safe-area-inset-top,0px) 14px 0;background:#0b0a12;color:#e0a458;border:0;border-bottom:2px solid #3a3550;font:bold 14px ui-monospace,Menlo,Consolas,monospace;text-align:left;cursor:pointer}#road[hidden]{display:none}</style>
<button id="road" hidden>&lt; BACK TO THE DEMO</button>
<script>RIVAL.Demo.pics=${JSON.stringify(pics)};(function(){var b=document.getElementById('road'),E=RIVAL.Engine;['pointerdown','pointerup','touchstart','touchmove','touchend','mousedown','mouseup'].forEach(function(t){b.addEventListener(t,function(e){e.stopPropagation()})});
b.addEventListener('click',function(){b.blur();RIVAL.Demo.leave()});setInterval(function(){b.hidden=!RIVAL.Demo.away},200)})()</script>
</body>`);
fs.writeFileSync(out, html); console.log('demo: ' + (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MB');
