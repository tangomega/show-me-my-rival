// Dev-only: the pictures that explain the rules (src/night/night_ui_shows.js), each at four moments, on one sheet. node v2/tools/night/shows.js <out dir> [ids: a,b,c] [page: the build of --watch]
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), fs = require('fs'), path = require('path');
(async () => {
  const [out, ids = '', page = path.resolve(__dirname, '../../watch-night.html')] = process.argv.slice(2), b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => { console.log(e.stack); process.exitCode = 1; });
  await p.goto('file://' + path.resolve(page)); await p.waitForTimeout(500); fs.mkdirSync(out, { recursive: true });
  const all = await p.evaluate(() => RIVAL.Shows.all), l = ids ? ids.split(',') : all;
  for (let k = 0; k < l.length; k += 9) {
    const u = await p.evaluate(l => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 4 * 164; c.height = l.length * 74; g.fillStyle = '#f3ead8'; g.fillRect(0, 0, c.width, c.height); l.forEach((id, j) => { for (let i = 0; i < 4; i++) RIVAL.Shows.draw(g, id, 82 + i * 164, 5 + j * 74, 0.75 + i * 1.03); g.fillStyle = '#b9ad98'; g.fillRect(0, j * 74 + 73, c.width, 1); }); const d = document.createElement('canvas'); d.width = c.width * 2; d.height = c.height * 2; const q = d.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, d.width, d.height); return d.toDataURL(); }, l.slice(k, k + 9));
    fs.writeFileSync(path.join(out, 'shows_' + k / 9 + '.png'), Buffer.from(u.split(',')[1], 'base64')); console.log('shows_' + k / 9 + '.png', l.slice(k, k + 9).join(' '));
  } await b.close();
})();
