import test from 'node:test';
import assert from 'node:assert/strict';
import { eras, stories, evidence, createJourney, updateJourney, nextUnread, visitedEras } from '../time-travel-state.mjs';

test('reopening a story and switching eras never doubles the discovered count', () => {
  let s = createJourney();
  s = updateJourney(s, { type: 'open', id: stories[0].id });
  s = updateJourney(s, { type: 'open', id: stories[0].id });
  s = updateJourney(s, { type: 'era', value: 2 });
  assert.equal(s.found.length, 1);
  assert.equal(s.openId, null);
  assert.equal(s.era, 2);
  assert.deepEqual(visitedEras(s), ['1970년대']);
});

test('next unread visits each story once and stops at the end', () => {
  let s = createJourney();
  for (let i = 0; i < stories.length; i++) {
    const id = nextUnread(s);
    assert.ok(id && !s.found.includes(id));
    s = updateJourney(s, { type: 'open', id });
  }
  assert.equal(s.found.length, 6);
  assert.equal(nextUnread(s), null);
  assert.deepEqual(visitedEras(s), eras.map(e => e.label));
});

test('invalid era or story input cannot manufacture progress', () => {
  const s = createJourney();
  for (const value of [-1, 3, NaN, 1.5, '1']) assert.deepEqual(updateJourney(s, { type: 'era', value }), s);
  assert.deepEqual(updateJourney(s, { type: 'open', id: '<script>' }), s);
});

test('early record leaves unread stories unread and preserves a short personal memo', () => {
  let s = updateJourney(createJourney(), { type: 'memo', value: '엄마랑 외식하던 기억' });
  s = updateJourney(s, { type: 'record' });
  assert.equal(s.recording, true);
  assert.equal(s.found.length, 0);
  assert.deepEqual(visitedEras(s), []);
  assert.equal(updateJourney(s, { type: 'closeRecord' }).memo, '엄마랑 외식하던 기억');
});

test('memo bounds do not split emoji and reset clears the whole journey', () => {
  let s = updateJourney(createJourney(), { type: 'memo', value: '😊'.repeat(60) });
  assert.equal(Array.from(s.memo).length, 40);
  s = updateJourney(s, { type: 'open', id: stories[4].id });
  assert.equal(s.era, 2);
  assert.deepEqual(updateJourney(s, { type: 'reset' }), createJourney());
});

test('every historical story has known evidence and each era has two valid discovery points', () => {
  assert.equal(new Set(stories.map(s => s.id)).size, 6);
  for (const era of eras) {
    assert.equal(era.storyIds.length, 2);
    for (const id of era.storyIds) {
      const story = stories.find(s => s.id === id);
      assert.ok(story && story.sources.length && story.question && story.fact);
      assert.ok(story.sources.every(id => evidence[id]?.startsWith('https://')));
      assert.ok(story.x >= 8 && story.x <= 92 && story.y >= 8 && story.y <= 92);
    }
  }
});
