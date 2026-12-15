import test from 'node:test';
import assert from 'node:assert/strict';
import {createRecipe,updateRecipe} from '../family-cook-state.mjs';
import {soupAppearance} from '../family-soup-art.mjs';
test('fresh pot has no perilla or minari; choices change each ingredient independently',()=>{
 let s=createRecipe();
 assert.equal(soupAppearance(s).leaves,0);
 const plain=soupAppearance(s).broth;
 const colors=[];
 for(let value=0;value<3;value++){
  const chosen=updateRecipe(s,{type:'amount',value});
  colors.push(soupAppearance(chosen).broth);
  assert.equal(soupAppearance(chosen).leaves,0);
 }
 assert.equal(new Set([plain,...colors]).size,4);
 s=updateRecipe(updateRecipe(s,{type:'amount',value:2}),{type:'next'});
 const counts=[0,1,2].map(value=>soupAppearance(updateRecipe(s,{type:'amount',value})).leaves);
 assert.ok(counts[0]>0&&counts[1]>counts[0]&&counts[2]>counts[1]);
 assert.equal(soupAppearance(updateRecipe(s,{type:'reset'})).leaves,0);
});
