// Builds building/index.html: one page with every source file inside it. Run: node building/tools/build.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const ORDER = ['core/rng', 'core/save', 'rule/record', 'rule/meeting', 'world/map', 'world/journey',
  'art/ink', 'art/body', 'art/places', 'art/draw', 'art/paint', 'audio/sound', 'game/game', 'game/meet', 'game/input', 'main'];
const code = ORDER.map(f => '// ---- ' + f + '.js\n' + fs.readFileSync(path.join(root, 'src', f + '.js'), 'utf8')).join('\n');
// The paintings of the first rooms go inside the page too.
const plates = {}; fs.readdirSync(path.join(root, 'plates')).filter(f => /\.(jpg|png)$/.test(f)).forEach(f => { plates[f.replace(/\.(jpg|png)$/, '')] = 'data:image/' + (f.endsWith('.png') ? 'png' : 'jpeg') + ';base64,' + fs.readFileSync(path.join(root, 'plates', f)).toString('base64'); });
const html = fs.readFileSync(path.join(root, 'src', 'shell.html'), 'utf8').replace('/*__CODE__*/', () => code + '\nB.Paint.load(' + JSON.stringify(plates) + ');');
fs.writeFileSync(path.join(root, 'index.html'), html);
console.log('built building/index.html', (html.length / 1024).toFixed(0) + ' KB');
