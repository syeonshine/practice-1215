import test from 'node:test';
import assert from 'node:assert/strict';
import {selectStores} from '../home-compare.mjs';
const rows=[{id:'family',features:['parking','child']},{id:'solo',features:['solo']},{id:'unknown',features:[]}];
test('home filters use the entire list and never treat unknown amenities as confirmed',()=>{
 assert.deepEqual(selectStores(rows,'solo').map(x=>x.id),['solo']);
 assert.deepEqual(selectStores(rows,'child').map(x=>x.id),['family']);
 assert.equal(selectStores(rows,'parking').some(x=>x.id==='unknown'),false);
 assert.deepEqual(selectStores(rows,'all'),rows);
 assert.deepEqual(selectStores(rows,'invalid'),rows);
});
