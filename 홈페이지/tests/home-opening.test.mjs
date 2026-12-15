import test from 'node:test';
import assert from 'node:assert/strict';
import {openingAt,koreaClock,cardMatches} from '../home-card-state.mjs';
const at=s=>new Date(s+'+09:00');
test('opening uses Korean date even across the UTC date boundary',()=>{
 assert.deepEqual(koreaClock(new Date('2026-12-01T15:01:00Z')),{date:'2026-12-02',time:'00:01'});
 assert.equal(openingAt('youngmi',at('2026-12-02T11:00:00')).state,'open');
 assert.equal(openingAt('youngmi',at('2026-12-02T10:59:00')).state,'closed');
});
test('regular closing, breaks, last order and temporary closure exclude stores',()=>{
 assert.equal(openingAt('youngmi',at('2026-12-07T12:00:00')).state,'closed');
 assert.equal(openingAt('youngmi',at('2026-12-05T15:00:00')).label,'쉬는 시간');
 assert.equal(openingAt('youngmi',at('2026-12-05T17:00:00')).state,'open');
 assert.equal(openingAt('youngmi',at('2026-12-02T20:00:00')).label,'주문 마감');
 assert.equal(openingAt('jangseong',at('2026-12-02T12:00:00')).label,'임시휴무 안내');
 assert.equal(openingAt('bomi',at('2026-12-02T12:00:00')).state,'unknown');
 assert.equal(openingAt('youngmi',at('2026-12-02T21:00:00')).state,'closed');
});
test('open-only and amenities combine without treating unknown hours as open',()=>{
 const now=at('2026-12-02T12:00:00');
 assert.equal(cardMatches({id:'youngil',features:['solo','child']},'solo',true,now),true);
 assert.equal(cardMatches({id:'youngmi',features:['parking']},'solo',true,now),false);
 assert.equal(cardMatches({id:'bomi',features:[]},'all',true,now),false);
 assert.equal(cardMatches({id:'jangseong',features:['child']},'child',true,now),false);
 assert.equal(cardMatches({id:'bomi',features:[]},'all',false,now),true);
});
