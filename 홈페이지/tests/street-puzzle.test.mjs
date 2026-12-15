import test from 'node:test';import assert from 'node:assert/strict';
import {shuffle,swap,help,solved,correctCount} from '../street-puzzle-state.mjs';
test('shuffle preserves exactly six pieces and is never already solved',()=>{for(const r of [()=>0,()=>.5,()=>.999]){const s=shuffle(r);assert.deepEqual([...s].sort(),[0,1,2,3,4,5]);assert.equal(solved(s),false);}});
test('swap is immutable and handles invalid indices',()=>{const s=[1,0,2,3,4,5];assert.deepEqual(swap(s,0,1),[0,1,2,3,4,5]);assert.deepEqual(s,[1,0,2,3,4,5]);assert.deepEqual(swap(s,-1,1),s);assert.deepEqual(swap(s,0,0),s);});
test('help always increases correct count until completion',()=>{let s=[5,4,3,2,1,0];for(let i=0;i<6&&!solved(s);i++){const count=correctCount(s);s=help(s);assert.ok(correctCount(s)>count);}assert.ok(solved(s));assert.deepEqual(help(s),s);});
