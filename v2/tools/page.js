// Makes the copy of the built page that is published as a private page: the doctype first, the credit comment after
// it, and a search description. Usage: node v2/tools/page.js [<out dir>]   (default /tmp/v2-page; writes index.html)
'use strict';
const fs = require('fs'), path = require('path');
const out = process.argv[2] || '/tmp/v2-page';
let s = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const m = /^(<!--[\s\S]*?-->\n)(<!DOCTYPE html>\n)/.exec(s);
if (!m) { console.error('page: the built page does not start as expected'); process.exit(1); }
s = m[2] + m[1] + s.slice(m[0].length);
const tag = '<meta name="claude:search" content="Show Me My Rival 2.0, first playable. A pixel-art duel for a phone held upright against one masked Rival: both fighters hold six blows, a thrown blow is spent, and a blow kept longer hits harder. One room, the Kiln, a fire, and the first stage of a hunt down a road. Turn-based fighting game in a flat poster look, with sound.">';
s = s.replace(/(<title>[^<]*<\/title>\n)/, '$1' + tag + '\n');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), s);
console.log('wrote ' + path.join(out, 'index.html') + ', ' + Buffer.byteLength(s) + ' bytes');
