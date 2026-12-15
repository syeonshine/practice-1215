import test from 'node:test';import assert from 'node:assert/strict';
import {storeFacilities,withFacilities,facilityLabel} from '../store-facilities.mjs';
test('conflicting or missing child and parking information does not become a positive filter',()=>{
 for(const id of ['youngmi','jangseong','hyundae','younggwang','bomi'])assert.equal(withFacilities({id,features:['child','parking']}).features.includes('child'),false);
 assert.equal(withFacilities({id:'bomi',features:['parking']}).features.includes('parking'),false);
});
test('new positive information reaches features while takeout stays unchanged',()=>{
 for(const id of ['taehwa','youngyang','pungnyeon','youngil'])assert.ok(withFacilities({id,features:['takeout']}).features.includes('child'));
 const s=withFacilities({id:'hyundae',features:['takeout']});assert.ok(s.features.includes('parking'));assert.ok(s.features.includes('takeout'));
});
test('no menu listing is different from unavailable or unknown, and shoe removal is separate from floor seating',()=>{
 assert.equal(facilityLabel('youngmi','solo'),'메뉴판 표기 없음');assert.equal(facilityLabel('bomi','solo'),'정보 미확인');
 assert.equal(storeFacilities.youngmi.seat,'입식·좌식 문의');assert.equal(withFacilities({id:'youngmi',features:['seating']}).features.includes('seating'),false);
 assert.equal(storeFacilities.younggwang.seat,'입식 O');assert.ok(storeFacilities.younggwang.seatDetail.includes('신발을 벗고'));
 assert.equal(storeFacilities.bomi.seat,'좌식 O');
 assert.equal(storeFacilities.bomi.seating,false);assert.equal(Object.keys(storeFacilities).length,9);
});
