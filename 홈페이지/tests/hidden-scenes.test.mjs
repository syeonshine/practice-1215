import test from 'node:test';
import assert from 'node:assert/strict';
import {scenes,createGame,findItem,hintItem,isComplete} from '../hidden-street-state.mjs';

test('three scenes have distinct six-object collections within the artwork',()=>{
  assert.equal(scenes.length,3);
  const ids=[];
  for(const scene of scenes){
    assert.equal(scene.items.length,6);
    for(const item of scene.items){assert.ok(item.x>=8&&item.x<=92&&item.y>=8&&item.y<=92);assert.ok(item.clue);ids.push(item.id);}
  }
  assert.equal(new Set(ids).size,18);
});
test('progress and hints are limited to the current scene',()=>{
  const [first,second]=scenes;
  let a=createGame(first.id),b=createGame(second.id);
  assert.deepEqual(findItem(b,first.items[0].id),b);
  a=findItem(a,first.items[0].id);
  b=hintItem(b);
  assert.equal(a.found.length,1);assert.equal(b.found.length,0);
  assert.equal(b.hint,second.items[0].id);
  assert.equal(isComplete(b),false);
});
test('each scene completes independently and resets only when a fresh game is made',()=>{
  for(const scene of scenes){let state=createGame(scene.id);for(const item of scene.items)state=findItem(state,item.id);assert.equal(isComplete(state),true);assert.equal(hintItem(state).hint,null);assert.equal(isComplete(createGame(scene.id)),false);}
});
