import {recommendPlan} from './recommendation-rules.mjs?v=finder-seating';
import {normalizeCourse} from './course-storage.mjs?v=finder-seating';
import {SEAT_LABELS} from './finder-preferences.mjs?v=finder-seating';

const form = document.querySelector('#finder-form');
if (form && window.MAP_PLACES) {
  const area = document.querySelector('#course-finder');
  const result = area.querySelector('.finder-result');
  const status = area.querySelector('.finder-status');
  const companion = form.querySelector('#finder-companion');
  const soloNote = form.querySelector('.finder-solo-note');
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const meters = value => value == null ? '거리 확인 필요' : `${value.toLocaleString()}m`;
  const shortStatus = a => a.state === 'scheduled' ? '정규 시간표상 이용 가능' : '방문 전 운영시간 확인';
  let sharedStore = null;
  let sharedRoute = null;
  let selectedStore = null;

  function sync() {
    sharedStore = null;
    sharedRoute = null;
    selectedStore = null;
    const solo = form.elements.party.value === '1';
    companion.disabled = solo;
    if (solo) form.elements.companion.value = 'friends';
    soloNote.hidden = !solo;
    result.hidden = true;
    status.textContent = '조건을 골랐다면 ‘맞는 가게와 코스 보기’를 눌러 주세요.';
  }

  function storeCard(store, selected) {
    const {route, routeStatus} = store;
    const active = store.key === selected;
    const unavailable = !route || routeStatus.state === 'closed';
    return `<article class="finder-store${active ? ' is-selected' : ''}" data-store-key="${store.key}" data-course-route="${route?.key || ''}" data-route-unavailable="${unavailable}">
      <h4>${escape(store.name)}</h4>
      <div class="finder-recommendation"><strong>식당 추천 이유</strong><ul>${store.reasons.map(reason => `<li>${escape(reason)}</li>`).join('')}</ul></div>
      <p class="finder-order"><span>식사 주문 안내</span>${escape(store.order)}</p>
      <p class="visit-status" data-state="${store.availability.state}">${shortStatus(store.availability)}</p>
      <p class="finder-store-walk finder-route-reason"><b>${escape(route?.name || '식후 코스 확인 필요')}</b><br>${unavailable
        ? escape(routeStatus.label)
        : `<strong>식후 코스 추천 이유</strong>${escape(store.routeReason)}`}</p>
      <button type="button" class="finder-select-store" data-select-course-store="${store.key}" aria-pressed="${active}" aria-label="${escape(store.name)} 기준 코스 보기">${active ? '선택한 식당' : '이 식당 기준으로 보기'}</button>
      <div class="finder-links"><a href="stores.html#${store.key}">가게 정보</a>${store.phone ? `<a href="${escape(store.phone)}" aria-label="${escape(store.name)} 전화 문의">전화 문의</a>` : ''}</div>
      <details class="finder-more finder-store-details"><summary>${escape(store.name)} 주소·운영시간·한줄평</summary><p class="finder-address">${escape(store.address)}</p><p>${escape(store.availability.label)}</p></details>
    </article>`;
  }

  function routePanel(selected) {
    if (!selected) return '';
    const {route, routeStatus, timing} = selected;
    if (!route || routeStatus.state === 'closed') {
      return `<section class="finder-route" aria-label="식후 코스 조정 안내"><h3>식후 코스 조정이 필요해요</h3>
        <p>${escape(routeStatus.label)}</p><p>방문 시간이나 왕복 걷는 시간을 바꿔 다시 찾아보세요.</p></section>`;
    }
    const trail = route.key === 'trail';
    return `<section class="finder-route" aria-label="선택 식당 기준 식후 코스">
      <div class="finder-route-top"><span>${escape(selected.name)}에서 출발</span><b>왕복 약 ${route.minutes}분</b></div><h3>${escape(route.name)}</h3>
      <p class="finder-route-reason"><strong>식후 코스 추천 이유</strong>${escape(selected.routeReason)}</p>
      ${route.price ? `<p class="finder-drink-price">아메리카노 1잔 ${escape(route.price)} · 식사와 별도</p>` : ''}
      <p class="visit-status" data-state="${routeStatus.state}">${routeStatus.state === 'scheduled' ? escape(routeStatus.label.split(' · ')[0]) + ' · 시간표상 이용 가능' : trail ? escape(routeStatus.label) : shortStatus(routeStatus)}</p>
      <a class="btn btn-fill" href="${escape(route.href)}">${trail ? '산책 장소 보기' : '카페 위치·영업시간'}</a>
      <details class="finder-more"><summary>동선·시간 계산 자세히 보기</summary><p>${escape(routeStatus.label)}</p>
      <ol><li><span>출발</span><b>${escape(selected.name)}</b></li><li><span>가는 길 약 ${route.outbound}분 · ${meters(route.outMeters)}</span><b>${escape(route.name)}</b></li><li><span>돌아오는 길 약 ${route.inbound}분 · ${meters(route.backMeters)}</span><b>${escape(selected.name)}</b></li></ol>
      <p>${escape(timing.basis)}</p><p>도보 시간은 각 편도를 분 단위로 올림한 예상이에요.${trail ? ' 공원 안에서 더 걷는 시간은 별도예요.' : ''}</p></details>
    </section>`;
  }

  result.addEventListener('click', event => {
    const pick = event.target.closest('[data-select-course-store]');
    if (pick) {
      selectedStore = pick.dataset.selectCourseStore;
      form.requestSubmit();
    } else if (event.target.closest('.finder-edit')) {
      area.scrollIntoView({behavior:'instant', block:'start'});
      form.querySelector('input[name=party]:checked').focus({preventScroll:true});
    }
  });
  form.addEventListener('change', sync);
  form.addEventListener('reset', () => queueMicrotask(sync));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const {party, walk, date, time, seat} = form.elements;
    if (Boolean(date.value) !== Boolean(time.value)) {
      status.textContent = '방문 날짜와 시간을 함께 선택하거나 둘 다 비워 주세요.';
      result.hidden = true;
      return;
    }
    try {
      const plan = recommendPlan({
        party:party.value, companion:form.elements.companion.value, walk:walk.value, date:date.value, time:time.value,
        seat:seat.value,
        store:selectedStore || sharedStore, route:sharedRoute, preserveRoute:Boolean(sharedStore),
      }, window.MAP_PLACES);
      const stores = sharedStore ? plan.stores.filter(store => store.key === sharedStore) : plan.stores;
      const selected = stores.find(store => store.key === plan.selectedStore);
      const showSummary = selected?.route && selected.routeStatus.state !== 'closed';
      const partyLabel = {'1':'1명','2':'2명','3-4':'3–4명','5+':'5명 이상'}[plan.party];
      const companyLabel = plan.party === '1' ? '혼자' : {friends:'친구·연인과',parents:'부모님과',kids:'아이와'}[plan.companion];
      const labels = [partyLabel, companyLabel, SEAT_LABELS[plan.seat], `식후 왕복 ${plan.walk}분 이내`].filter(Boolean);
      const noMatch = sharedStore
        ? '저장·공유한 식당이 현재 확인된 조건과 맞지 않아요. 조건을 바꾸면 다른 가게도 찾아볼 수 있어요.'
        : '고른 조건을 모두 충족하는 가게를 확인하지 못했어요. 좌석·인원·동행이나 방문 시간을 조정해 보세요.';
      result.innerHTML = `<div class="finder-result-heading"><button type="button" class="finder-edit">조건 바꾸기</button>
        <span class="finder-kicker">${escape(labels.join(' · '))}</span><h3 tabindex="-1">${stores.length ? `조건에 맞는 가게 ${stores.length}곳` : '조건에 맞는 가게를 확인하지 못했어요'}</h3></div>
        ${showSummary ? `<section class="finder-overview" aria-label="추천 코스 요약"><p class="finder-summary-path">${escape(selected.name)} <span aria-hidden="true">·</span> ${escape(selected.route.name)}</p>
          <dl class="finder-summary-metrics"><div><dt>전체 예상</dt><dd>약 ${selected.timing.totalMinutes}분</dd></div><div><dt>식후 왕복</dt><dd>${meters(selected.timing.meters)} · 약 ${selected.route.minutes}분</dd></div></dl>
          <p class="finder-summary-basis">식사 60분${selected.route.key === 'trail' ? '' : '·카페 30분'} 포함<br>지도 경로 기준 예상 · 식당 대기·출입구 접근·신호 대기 별도</p></section>` : ''}
        ${stores.length ? `<div class="finder-result-grid${!selected ? ' finder-result-unselected' : ''}"><section aria-label="조건에 맞는 가게">
          ${stores.length > 1 ? '<p class="finder-result-order">가게 이름순으로 보여드려요. 식당을 고르면 해당 출발지의 코스 상세를 볼 수 있어요.</p>' : ''}
          <div class="finder-store-list">${stores.map(store => storeCard(store, plan.selectedStore)).join('')}</div>
          <p class="finder-result-note">${escape(plan.orderNote)} 공깃밥·추가 주문 비용은 매장에 확인해 주세요.</p></section>${routePanel(selected)}</div>` : `<p>${escape(noMatch)}</p>`}
        <a class="finder-text-link" href="stores.html#compare-stores">가게 정보 비교하기</a>
        ${plan.excludedStores.length ? `<details class="finder-more finder-excluded"><summary>시간표·휴무로 제외한 가게 ${plan.excludedStores.length}곳</summary><ul>${plan.excludedStores.map(store => `<li><b>${escape(store.name)}</b> · ${escape(store.reason)}</li>`).join('')}</ul></details>` : ''}
        <p class="finder-final-note">임시휴무와 좌석 이용 가능 여부는 방문 전에 확인해 주세요. 방문 날짜·시간은 저장·공유되지 않아요.</p>
        ${stores.length ? '<p class="finder-map-credit">지도 경로 © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap 기여자</a> · <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener">지도 수정</a></p>' : ''}`;
      result.dataset.courseConditions = JSON.stringify({party:plan.party, companion:plan.companion, walk:plan.walk, seat:plan.seat});
      result.dataset.routeUnavailable = String(!showSummary);
      document.dispatchEvent(new CustomEvent('course-results-ready'));
      result.querySelectorAll('.finder-store').forEach(card => {
        const review = card.querySelector('.place-review');
        if (review) card.querySelector('.finder-store-details').append(review);
      });
      result.hidden = false;
      status.textContent = stores.length ? `조건에 맞는 가게 ${stores.length}곳을 찾았어요.` : '조건에 맞는 가게를 확인하지 못했어요.';
      result.querySelector('.finder-result-heading h3').focus({preventScroll:true});
      result.scrollIntoView({behavior:'instant', block:'start'});
    } catch {
      result.hidden = true;
      status.textContent = '추천 정보를 불러오지 못했어요. 아래 가게 비교와 코스 링크를 이용해 주세요.';
    }
  });

  form.querySelector('[type=submit]').disabled = false;
  sync();
  const q = new URLSearchParams(location.search);
  const restored = normalizeCourse({
    kind:'custom', party:q.get('party'), companion:q.get('companion'), walk:q.get('walk'),
    store:q.get('store'), route:q.get('route'), seat:q.get('seat'),
  });
  if (restored) {
    form.elements.party.value = restored.party;
    form.elements.companion.value = restored.companion;
    form.elements.walk.value = restored.walk;
    form.elements.seat.value = restored.seat || '';
    companion.disabled = restored.party === '1';
    soloNote.hidden = restored.party !== '1';
    sharedStore = restored.store;
    sharedRoute = restored.route || null;
    form.requestSubmit();
  }
}
