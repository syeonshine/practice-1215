import {WALKING_DATA} from './store-walking-data.mjs?v=store-walk-20261125';

// Minutes are rounded up separately for each leg; no straight-line fallback.
export function storeWalk(storeKey, destinationKey) {
  const r = WALKING_DATA.routes[storeKey]?.[destinationKey];
  if (!r || ![r.outMeters,r.backMeters,r.outSeconds,r.backSeconds].every(n=>Number.isFinite(n)&&n>0)) return null;
  const outbound = Math.max(1,Math.ceil(r.outSeconds/60));
  const inbound = Math.max(1,Math.ceil(r.backSeconds/60));
  return {originKey:storeKey,meters:Math.round(r.outMeters+r.backMeters),outMeters:Math.round(r.outMeters),backMeters:Math.round(r.backMeters),outbound,inbound,minutes:outbound+inbound,checked:WALKING_DATA.checked};
}

export function storeRouteSummary(route, storeKey, originName) {
  const walk=storeWalk(storeKey,route.key);
  const stopMinutes=route.key==='trail'?0:30;
  return {originKey:storeKey,originName,meters:walk?.meters??null,mealMinutes:60,stopMinutes,totalMinutes:walk?60+stopMinutes+walk.minutes:null,basis:`${originName} 출발·복귀 · 지도 도보 경로 기준 예상 (${WALKING_DATA.checked} 조회). 식사 60분${stopMinutes?'·카페 30분':''} 포함. 식당 대기·출입구 접근·신호 대기·현장 통제는 반영되지 않아요.`};
}
