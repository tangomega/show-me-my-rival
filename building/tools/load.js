// Loads the rule files into Node in the same order the page does.
const path = require('path');
const FILES = ['core/rng', 'rule/record', 'rule/meeting', 'world/map', 'world/journey'];
FILES.forEach(f => require(path.join(__dirname, '..', 'src', f + '.js')));
module.exports = global.B;
