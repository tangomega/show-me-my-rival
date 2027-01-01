// Runs every check: the rule, the map and walkers, then the built page in a browser. Run: node building/tools/test.js
const { execFileSync } = require('child_process'), path = require('path');
['build.js', 'test_rule.js', 'test_walk.js', 'play.js'].forEach(f => execFileSync('node', [path.join(__dirname, f)], { stdio: 'inherit' }));
