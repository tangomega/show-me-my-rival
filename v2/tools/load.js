// Loads the pure 2.0 modules under Node and returns the namespace. Usage: const R = require('./load.js')();
// Every *.rule.js under v2/src/fights is pure and is loaded too, so a new room's sentence is in the lab at once.
// So is every *.rule.js under v2/src/book (the book rides on the rule and changes nothing in a fight without F.book).
'use strict';
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..', 'src'), old = path.join(__dirname, '..', '..', 'src');
module.exports = function () {
  const list = [path.join(old, 'core/rng.js')].concat(['core/config.js', 'core/bus.js', 'core/rule.js', 'core/mind.js'].map(f => path.join(src, f)),
    fs.readdirSync(path.join(src, 'fights')).filter(f => f.endsWith('.rule.js')).sort().map(f => path.join(src, 'fights', f)),
    fs.existsSync(path.join(src, 'book')) ? fs.readdirSync(path.join(src, 'book')).filter(f => f.endsWith('.rule.js')).sort().map(f => path.join(src, 'book', f)) : []);
  for (const p of list) { delete require.cache[require.resolve(p)]; require(p); }
  return globalThis.RIVAL;
};
