import test from 'node:test';
import assert from 'node:assert/strict';
import { createStudio, updateStudio, photoRect, normalizeCaption, displayDate } from '../memory-studio-state.mjs';

test('landscape photo covers portrait box without stretching or blank margins at pan limits', () => {
  const box = { x: 60, y: 130, width: 960, height: 900 };
  for (const panX of [-1, 0, 1]) {
    const r = photoRect(1600, 900, box, 1, panX, 0);
    assert.equal(r.width / r.height, 1600 / 900);
    assert.ok(r.x <= box.x + .001);
    assert.ok(r.x + r.width >= box.x + box.width - .001);
    assert.equal(r.height, box.height);
  }
});

test('portrait photo, zoom and extreme pan stay bounded and cover the photo area', () => {
  const box = { x: 0, y: 0, width: 960, height: 900 };
  const r = photoRect(900, 1600, box, 2, 99, -99);
  assert.ok(r.x <= 0 && r.y <= 0);
  assert.ok(r.x + r.width >= 960 && r.y + r.height >= 900);
  assert.equal(r.width / r.height, 900 / 1600);
});

test('navigation preserves edits while reset clears the photo and restores defaults', () => {
  let s = createStudio('2026-12-01');
  s = updateStudio(s, { type: 'start', photo: true });
  s = updateStudio(s, { type: 'frame', value: 'green' });
  s = updateStudio(s, { type: 'caption', value: '엄마랑 함께여서 좋아요' });
  s = updateStudio(s, { type: 'finish' });
  assert.equal(s.stage, 2);
  s = updateStudio(s, { type: 'edit' });
  assert.equal(s.frame, 'green');
  assert.equal(s.hasPhoto, true);
  assert.deepEqual(updateStudio(s, { type: 'reset', today: '2026-12-01' }), createStudio('2026-12-01'));
});

test('rotation resets panning, four rotations restore orientation, invalid values are ignored', () => {
  let s = { ...createStudio('2026-12-01'), panX: 1, panY: -1 };
  for (let i = 0; i < 4; i++) s = updateStudio(s, { type: 'rotate' });
  assert.equal(s.rotation, 0);
  assert.equal(s.panX, 0);
  assert.equal(s.panY, 0);
  assert.equal(updateStudio(s, { type: 'frame', value: '<script>' }).frame, 'omi');
  assert.equal(updateStudio(s, { type: 'zoom', value: NaN }).zoom, 1);
});

test('captions preserve Korean and emoji, enforce length, and dates reject invalid calendar days', () => {
  assert.equal(normalizeCaption('가'.repeat(40)).length, 28);
  assert.equal(Array.from(normalizeCaption('😊'.repeat(40))).length, 28);
  assert.equal(displayDate('2026-12-01'), '2026. 12. 01');
  assert.equal(displayDate('2026-02-30'), '');
  assert.equal(displayDate(''), '');
});

test('companion line is editable for any family and persists through edit and reset', () => {
  const initial = createStudio('2026-12-02');
  assert.equal(initial.companion, '우리 가족, 오늘의 한 장');
  let s = updateStudio(initial, { type: 'companion', value: '아이들과 함께한 오늘' });
  s = updateStudio(s, { type: 'start', photo: false });
  s = updateStudio(s, { type: 'finish' });
  s = updateStudio(s, { type: 'edit' });
  assert.equal(s.companion, '아이들과 함께한 오늘');
  assert.equal(initial.companion, '우리 가족, 오늘의 한 장');
  assert.equal(updateStudio(s, { type: 'companion', value: '' }).companion, '');
  assert.equal(Array.from(updateStudio(s, { type: 'companion', value: '😊'.repeat(40) }).companion).length, 28);
  assert.equal(updateStudio(s, { type: 'reset', today: '2026-12-02' }).companion, initial.companion);
});

test('whole-photo mode preserves every edge of a family group photo without stretching', () => {
  const box = { x: 60, y: 132, width: 960, height: 900 };
  for (const [w, h] of [[2016, 912], [900, 1600]]) {
    for (const pan of [-1, 0, 1]) {
      const r = photoRect(w, h, box, 1, pan, pan, 'contain');
      assert.ok(r.x >= box.x - .001 && r.y >= box.y - .001);
      assert.ok(r.x + r.width <= box.x + box.width + .001);
      assert.ok(r.y + r.height <= box.y + box.height + .001);
      assert.ok(Math.abs(r.width / r.height - w / h) < 1e-9);
    }
  }
  assert.equal(createStudio('2026-12-01').fit, 'contain');
});
