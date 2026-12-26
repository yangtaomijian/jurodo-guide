// Run with node scripts/test-save-check.cjs. Synthetic inputs, no save files or browser state.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = ['save-data', 'save-targets', 'save-core'].map(name =>
  fs.readFileSync(path.join(__dirname, '..', 'assets', name+'.js'), 'utf8')).join('\n');
const {days, groups, targets, core} = vm.runInNewContext(source +
  '\n;({days:jdTimelineDays, groups:jdTimelineGroups, targets:jdTimelineTargets, core:jdSaveCore})');
const keys = Object.keys(groups);
const full = {done: keys, last:'D18', full:true};
const base = {...full, full:false};
const hasKey = key => Object.hasOwn(groups,key);
const optional = [1311,1312,1313,1314,1391];
assert.deepEqual(Array.from(core.extras), optional);
assert.equal(keys.length, 170);
assert.equal(Object.keys(targets).length, 1019);

function sample(omit = []) {
  const variables = [], items = {};
  for (const [day, ids] of Object.entries(days)) {
    const held = ids.filter(id => !omit.includes(id));
    for (const id of held) items[id] = 1;
    variables[4099 + 2*day] = ids.length;
    variables[4100 + 2*day] = held.length;
  }
  return {system:{'@':'Game_System', _versionId:74070769},
    variables:{'@':'Game_Variables', _data:variables}, party:{'@':'Game_Party', _items:items}};
}
const all = core.inspect(sample());
assert.equal(all.length, 35);
const initial = core.syncPlan(all,full,true);
assert.equal(initial.complete,170);
assert.equal(initial.collected,1019);
assert.equal(core.syncPlan(all,base,true).collected,1014);
const seen = new Set();
for (const [key,ids] of Object.entries(groups)) {
  const day = Number(key.split('/')[0].slice(1));
  for (const id of ids) {
    assert.ok(!seen.has(id) && targets[id], 'duplicate or unlinked '+id);
    seen.add(id);
    const partial = core.inspect(sample([id]));
    const missing = partial.filter(r=>r.state!=='done');
    assert.equal(missing.length,1);
    assert.equal(missing[0].day,day);
    assert.deepEqual(Array.from(missing[0].missing),[id]);
    const exact = core.syncPlan(partial,full,true);
    assert.deepEqual(Array.from(exact.remove),[key]);
    assert.equal(exact.complete,169);
    assert.equal(exact.collected,1018);
    assert.equal(core.syncPlan(partial,full,false).remove.length,0);
    const standard = core.syncPlan(partial,base,true);
    assert.equal(standard.collected,optional.includes(id)?1014:1013);
    assert.deepEqual(Array.from(standard.remove),optional.includes(id)?[]:[key]);
  }
}
assert.equal(seen.size,1019);
const zh = sample(optional);
zh.variables._data[4127]=15;
const normal = core.syncPlan(core.inspect(zh),base,true);
assert.equal(normal.complete,169);
assert.equal(normal.next.items[13].length,15);
const conflict = sample();
conflict.variables._data[4136]--;
const uncertain = core.syncPlan(core.inspect(conflict), initial.next, true);
assert.equal(uncertain.skip.join(),'D18');
assert.equal(uncertain.remove.length,0);
assert.equal(uncertain.next.items[17],null);
assert.equal(uncertain.next.previous[17].length,66);
assert.ok(core.validProgress(uncertain.next,hasKey,days));
assert.equal(core.syncPlan(all,uncertain.next,true).next.previous,undefined);
assert.ok(!core.validProgress({...base,items:Array(35).fill(null)},hasKey,days));
console.log('PASS 35 days, 170 groups, 1019 isolated omissions, both goals, merge and recovery');
