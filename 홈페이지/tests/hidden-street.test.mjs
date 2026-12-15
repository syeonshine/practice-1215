import test from 'node:test';
import assert from 'node:assert/strict';
import {items,createGame,findItem,hintItem,isComplete,missItem,isGameOver} from '../hidden-street-state.mjs';

test('six unique objects and fresh state',()=>{assert.equal(new Set(items.map(x=>x.id)).size,6);assert.deepEqual(createGame(),{found:[],hint:null,lives:3});});

test('three misses end a round, freeze progress and hints, and restart restores lives',()=>{
  let s=createGame('kitchen');const before=s;s=missItem(s);assert.equal(before.lives,3);assert.equal(s.lives,2);
  s=missItem(missItem(s));assert.equal(s.lives,0);assert.equal(isGameOver(s),true);
  assert.equal(missItem(s),s);assert.equal(findItem(s,'bowl'),s);assert.equal(hintItem(s),s);
  assert.equal(createGame('kitchen').lives,3);
});
test('correct finds and hints cost no lives; completed rounds cannot lose lives',()=>{
  let s=hintItem(createGame());assert.equal(s.lives,3);
  for(const item of items)s=findItem(s,item.id);
  assert.equal(s.lives,3);assert.equal(missItem(s),s);assert.equal(isGameOver(s),false);
});
test('finding is immutable and duplicate clicks count once',()=>{const s=createGame();const next=findItem(s,items[0].id);assert.deepEqual(s.found,[]);assert.deepEqual(findItem(next,items[0].id).found,[items[0].id]);});
test('unknown object never changes progress',()=>{const s=createGame();assert.deepEqual(findItem(s,'bad'),s);assert.deepEqual(hintItem(s,'bad'),s);});
test('hint never counts discovery and advances past found objects',()=>{let s=hintItem(createGame());assert.equal(s.hint,items[0].id);assert.equal(s.found.length,0);s=findItem(s,items[0].id);assert.equal(s.hint,null);assert.equal(hintItem(s).hint,items[1].id);assert.equal(hintItem(s,items[0].id).hint,null);});
test('all six complete and no hint remains; new game resets',()=>{let s=createGame();for(const item of items)s=findItem(s,item.id);assert.equal(isComplete(s),true);assert.equal(hintItem(s).hint,null);assert.equal(s.found.length,6);assert.equal(isComplete(createGame()),false);});
