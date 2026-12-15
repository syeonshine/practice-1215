import {visitStatus, laterVisit} from './visit-planning.mjs?v=store-walk-20261125';
import {storeWalk, storeRouteSummary} from './store-walking.mjs?v=store-walk-20261125';
import {ROUTES_BY_WALK} from './course-route-options.mjs?v=finder-conditions';
import {normalizeSeat, SEAT_LABELS} from './finder-preferences.mjs?v=finder-seating';

const STORE_KEYS = ['youngmi', 'taehwa', 'youngyang', 'pungnyeon', 'youngil', 'jangseong', 'hyundae', 'younggwang', 'bomi'];
const VALID = {party: ['1', '2', '3-4', '5+'], companion: ['friends', 'parents', 'kids'], walk: ['5', '10', '20', '45']};
const PORTIONS = {
  '1': ['1인분', /1인분\s*([\d,]+원)/],
  '2': ['반 마리', /반\s*마리\s*([\d,]+원)/],
  '3-4': ['한 마리', /한\s*마리\s*([\d,]+원)/],
};

export function recommendPlan(input, places) {
  if (Object.entries(VALID).some(([key, values]) => !values.includes(input[key]))) {
    throw new Error('선택 조건을 다시 확인해 주세요.');
  }
  const {party, walk} = input;
  const candidates = ROUTES_BY_WALK[walk];
  if (input.route != null && !candidates.includes(input.route)) throw new Error('코스 조건을 다시 확인해 주세요.');

  const seat = normalizeSeat(input.seat);
  const companion = party === '1' ? 'friends' : input.companion;
  const excludedStores = [];
  const stores = STORE_KEYS.flatMap(key => {
    const place = places[key];
    if (!place) return [];

    const rows = Object.fromEntries(place.rows);
    const soup = rows['오리탕'] || '';
    const menu = rows['대표 메뉴'] || '오리탕';
    const amenities = ['이용', '자리', '이용 편의'].map(label => rows[label] || '').join(' ');
    if (seat && !amenities.includes(SEAT_LABELS[seat])) return [];
    if (party === '1' && !soup.includes('1인분')) return [];
    if (companion === 'kids' && !amenities.includes('유아의자')) return [];
    if (party === '5+' && !amenities.includes('단체')) return [];

    const availability = visitStatus(key, input.date, input.time, 60);
    if (availability.state === 'closed') {
      excludedStores.push({key, name: place.name, reason: availability.label});
      return [];
    }

    const reasons = [];
    if (seat) reasons.push(seat === 'table' ? '의자에 앉는 입식 좌석이 안내돼 있어요.' : '바닥에 앉는 좌식 좌석이 안내돼 있어요.');
    if (party === '1') reasons.push('1인분 오리탕을 주문할 수 있어요.');
    if (companion === 'kids') reasons.push('아이와 함께 쓸 유아의자가 안내돼 있어요.');
    if (party === '5+') reasons.push('단체 이용이 안내돼 있어요. 좌석과 주문 수량은 전화로 문의해 주세요.');

    const portion = PORTIONS[party];
    const price = portion && soup.match(portion[1])?.[1];
    if (price && party !== '1') {
      reasons.push(`${party === '2' ? '2명' : '3–4명'}이 나눠 먹을 ${portion[0]} 오리탕 메뉴가 있어요.`);
    }
    if (!reasons.length) reasons.push(`${menu} 메뉴가 안내돼 있어요. 인원에 맞는 주문 수량과 가격은 매장에 문의해 주세요.`);
    const order = price ? `${menu} ${portion[0]} · ${price}` : `${menu} · 주문 수량과 가격은 매장 문의`;
    const phone = place.links.find(link => link[1].startsWith('tel:'))?.[1];
    return [{key, name: place.name, address: place.addr, reasons, order, phone, availability}];
  }).sort((a, b) => a.name.localeCompare(b.name, 'ko'));

  function itinerary(store) {
    const options = candidates.flatMap(key => {
      const cafe = places[key];
      if (key !== 'trail' && !cafe) return [];
      const leg = storeWalk(store.key, key);
      const route = key === 'trail'
        ? {key, name:'푸른길 계림동 산책', href:'rest.html#trail', price:null, ...leg}
        : {key, name:cafe.name, href:`cafes.html#${key}`, price:Object.fromEntries(cafe.rows)['아메리카노'], ...leg};
      let routeStatus = {state:'unknown', label:key === 'trail' ? '야외 산책 구간 · 날씨·현장 통제 확인' : '날짜·시간을 고르면 도착 예상 시각과 시간표를 비교해요'};
      if (!leg) {
        routeStatus = {state:'closed', label:'이 식당의 도보 경로는 지도에서 확인해 주세요.'};
      } else if (leg.minutes > Number(walk)) {
        routeStatus = {state:'closed', label:`이 식당 기준 왕복 약 ${leg.minutes}분으로 선택한 ${walk}분을 넘어요.`};
      } else if (input.date && input.time && key !== 'trail') {
        const arrival = laterVisit(input.date, input.time, 60 + leg.outbound);
        const state = visitStatus(key, arrival.date, arrival.time, 30);
        routeStatus = {...state, label:`도착 예상 ${arrival.time} · ${state.label}`};
      }
      return [{route, routeStatus, timing:storeRouteSummary(route, store.key, store.name)}];
    });

    const pinnedKey = input.route || ((input.preserveRoute || input.kind === 'custom') ? candidates[0] : null);
    const pinned = store.key === input.store && !input.date && !input.time && options.find(o => o.route.key === pinnedKey);
    const byDistance = (a, b) => (a.route.minutes ?? Infinity) - (b.route.minutes ?? Infinity) || (a.route.meters ?? Infinity) - (b.route.meters ?? Infinity);
    const ordered = [...options].sort(byDistance);
    const available = ordered.filter(option => option.routeStatus.state !== 'closed');
    const chosen = pinned || available.find(option => option.routeStatus.state === 'scheduled') || available[0] || ordered[0];
    if (!chosen) return {route:null, routeStatus:{state:'closed', label:'확인된 식후 도보 경로가 없어요.'}, routeReason:''};

    const {route, routeStatus} = chosen;
    const walkReason = `선택한 왕복 ${walk}분 이내예요. ${store.name}에서 왕복 약 ${route.minutes}분이에요.`;
    let routeReason = routeStatus.label;
    if (routeStatus.state !== 'closed') {
      if (pinned) routeReason = `저장·공유 코스에서 선택한 장소예요. ${walkReason}`;
      else if (route.key === 'trail') routeReason = `45분 코스의 산책 구간이에요. ${walkReason}`;
      else routeReason = `${walkReason} ${routeStatus.state === 'scheduled'
        ? '도착 예상 시각에 30분 머물 수 있는 시간표상 가장 가까운 카페예요.'
        : '확인된 도보 경로 중 가장 가까운 카페예요.'}`;
    }
    return {...chosen, routeReason};
  }

  for (const store of stores) Object.assign(store, itinerary(store));
  const selected = stores.find(store => store.key === input.store) || (stores.length === 1 ? stores[0] : null);
  return {
    stores, excludedStores, selectedStore:selected?.key || null,
    route:selected?.route || null, routeStatus:selected?.routeStatus, routeReason:selected?.routeReason, timing:selected?.timing,
    party, companion, walk, seat,
    orderNote:party === '5+' ? '많은 인원은 좌석과 주문 수량을 먼저 문의해 주세요.' : '표시한 수량은 주문 예시예요.',
  };
}
