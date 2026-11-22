// CLIFFTC04 safety regression: run with Node.js from the repository root.
// This is a static guardrail; the in-game terrain regression remains separate.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const code = fs.readFileSync(path.join(__dirname,'../../src/water-wizard.js'),'utf8');
assert.doesNotThrow(() => new Function(code), 'Plugin JavaScript must parse');
assert.match(code,/var PLUGIN_VERSION = "0\.9092"/);
assert.match(code,/bedSeen\[issueKey\]\|\|retiredBanks>=maxRetiredBanks/);
assert.match(code,/fall\[issueCell\]/);
assert.match(code,/retiredBankMask\[issueCell\]=1/);
assert.match(code,/waterTarget\[issueCell\]=0/);
assert.match(code,/retiredBankMask\[outside\]/);
assert.match(code,/if\(solved\.bad\)return \{error:'Water-join slope construction encountered/);
assert.match(code,/if\(\(solved\.severe\|\|solved\.worsenedSeams\)/);
assert.match(code,/if\(!authorized\[rwbWJKey\(item\.x,item\.y\)\]\)return/);
assert.match(code,/if\(!item\.safe\)return/);
console.log('CLIFFTC04 static safety and syntax checks passed');

assert.match(code,/var mandatoryBed=!!bedSeen\[rwbWJKey\(rec\.x,rec\.y\)\]/);
assert.match(code,/if\(!rec\.safe\|\|\(steep&&!mandatoryBed\)\)/);
assert.match(code,/rec\.safe\?'steep-unpainted':'occupied-or-unowned'/);
