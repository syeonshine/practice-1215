import test from 'node:test';
import assert from 'node:assert/strict';
import { createRecipe, updateRecipe, recipeTitle } from '../family-cook-state.mjs';

test('family choices survive going back and appear in the completed recipe', () => {
  let s = createRecipe();
  s = updateRecipe(s, { type: 'amount', value: 2 });
  s = updateRecipe(s, { type: 'next' });
  s = updateRecipe(s, { type: 'amount', value: 0 });
  s = updateRecipe(s, { type: 'back' });
  assert.equal(s.perilla, 2);
  s = updateRecipe(s, { type: 'next' });
  assert.equal(s.minari, 0);
  s = updateRecipe(s, { type: 'next' });
  s = updateRecipe(s, { type: 'stir', value: 1 });
  s = updateRecipe(s, { type: 'next' });
  assert.equal(s.stage, 3);
  assert.match(recipeTitle(s), /들깨 듬뿍/);
  assert.match(recipeTitle(s), /미나리 조금/);
});

test('cannot finish before stirring and stir input is bounded', () => {
  let s = { ...createRecipe(), stage: 2 };
  assert.equal(updateRecipe(s, { type: 'next' }).stage, 2);
  s = updateRecipe(s, { type: 'stir', value: 0.25 });
  assert.equal(updateRecipe(s, { type: 'next' }).stage, 2);
  s = updateRecipe(s, { type: 'stir', value: 5 });
  assert.equal(s.stir, 1);
  assert.equal(updateRecipe(s, { type: 'next' }).stage, 3);
});

test('reset clears name, choices, and stirring; back from first stays in range', () => {
  const s = { stage: 3, perilla: 2, minari: 0, stir: 1, name: '엄마와 나' };
  assert.deepEqual(updateRecipe(s, { type: 'reset' }), createRecipe());
  assert.equal(updateRecipe(createRecipe(), { type: 'back' }).stage, 0);
});

test('invalid amounts and stirring outside stirring stage do not alter recipe', () => {
  const s = createRecipe();
  for (const value of [-1, 3, NaN, 1.5, '2']) {
    assert.deepEqual(updateRecipe(s, { type: 'amount', value }), s);
  }
  assert.deepEqual(updateRecipe(s, { type: 'stir', value: 1 }), s);
});

test('changing ingredients after stirring requires stirring the new recipe again', () => {
  const finishedStir = { ...createRecipe(), stage: 2, stir: 1 };
  const back = updateRecipe(finishedStir, { type: 'back' });
  assert.equal(updateRecipe(back, { type: 'amount', value: 1 }).stir, 1);
  const changed = updateRecipe(back, { type: 'amount', value: 2 });
  assert.equal(changed.stir, 0);
  const next = updateRecipe(changed, { type: 'next' });
  assert.equal(updateRecipe(next, { type: 'next' }).stage, 2);
});
