import {homeStores} from './home-stores-data.mjs?v=facilities-20261203';
import {storeFacilities,withFacilities,facilityLabel} from './store-facilities.mjs?v=seat-o-20261203';
import {openingAt,koreaClock,cardMatches} from './home-card-state.mjs';
import {VERIFIED_STORES} from './place-verification.mjs';
export function selectStores(stores,filter='all'){
 return ['solo','parking','child','seating'].includes(filter)?stores.filter(store=>store.features.includes(filter)):stores.slice();
}
if(typeof document!=='undefined'){
 const area=document.querySelector('#home-compare');
 if(area){
  const stores=homeStores.map(withFacilities);
  const cards=[...area.querySelectorAll('.hc-card')],buttons=[...area.querySelectorAll('[data-home-filter]')];
  const toggle=area.querySelector('#hc-open-only'),count=area.querySelector('[data-home-count]'),dialog=area.querySelector('dialog');
  const fold=area.querySelector('[data-home-fold]'),content=area.querySelector('#home-compare-content');
  document.body.classList.add('compare-open');
  fold.addEventListener('click',()=>{
   const expanded=fold.getAttribute('aria-expanded')==='true';
   content.hidden=expanded;fold.setAttribute('aria-expanded',String(!expanded));
   fold.textContent=expanded?'가게 비교 펼치기':'접기 · 홈페이지 보기';
   area.classList.toggle('is-folded',expanded);
   document.body.classList.toggle('compare-open',!expanded);
   if(expanded)window.scrollTo({top:0,behavior:'instant'});
  });
  const facilityDetails={"youngmi":"<p><b>앉는 자리</b> 신발을 벗고 입장한다는 안내가 있어요. 2026년 11월 글의 좌식·다다미 안내와 기존 의자·테이블 후기가 엇갈려 본관·별관의 현재 좌석은 매장에 문의해 주세요.</p><p><b>주차</b> 무료 전용 주차장: 매장 옆·길 건너편. 만차일 수 있어요.</p><p><b>유아의자</b> 없다는 방문 글 10건과 있다는 글 1건이 엇갈려요. 방문 전 문의해 주세요.</p><p class=\"facility-basis\">2026-12-03 조사 · 전화·현장 확인 없음. 방문 글 기준이며 현재와 다를 수 있어요. 1인분 ‘메뉴판 표기 없음’은 주문 불가라는 뜻이 아니에요.</p><div class=\"facility-sources\"><a href=\"https://pcmap.place.naver.com/restaurant/11718943/information\" target=\"_blank\" rel=\"noopener\">주차 장소 정보 ↗</a><a href=\"https://blog.naver.com/momorooo/224360358833\" target=\"_blank\" rel=\"noopener\">의자·테이블 방문 글 ↗</a><a href=\"https://blog.naver.com/inhye_jj/224501643911\" target=\"_blank\" rel=\"noopener\">신발 벗는 입장 방문 글 ↗</a><a href=\"https://blog.naver.com/htt6987/224497147363\" target=\"_blank\" rel=\"noopener\">2026년 11월 좌식 안내 ↗</a><a href=\"https://blog.naver.com/ah4056/224491391286\" target=\"_blank\" rel=\"noopener\">2026년 11월 다다미 안내 ↗</a><a href=\"https://blog.naver.com/jjooni_dansang/224452946298\" target=\"_blank\" rel=\"noopener\">유아의자 없음 후기 ↗</a><a href=\"https://blog.naver.com/5103orange/223993480888\" target=\"_blank\" rel=\"noopener\">유아의자 있음 후기 ↗</a></div>","taehwa":"<p><b>앉는 자리</b> 2026년 방문 글에는 신발을 벗지 않는 입식 테이블로 안내돼요. 예전에는 좌식도 있었다는 글이 있어요.</p><p><b>주차</b> 무료 주차 안내. 매장 앞 주차 공간을 이용해요.</p><p><b>유아의자</b> 카카오 장소 정보와 최근 방문 글에 있음 안내. 예전 없음 후기와 차이가 있어 방문 전 확인해 주세요.</p><p class=\"facility-basis\">2026-12-03 조사 · 전화·현장 확인 없음. 방문 글 기준이며 현재와 다를 수 있어요. 1인분 ‘메뉴판 표기 없음’은 주문 불가라는 뜻이 아니에요.</p><div class=\"facility-sources\"><a href=\"https://pcmap.place.naver.com/restaurant/32474092/information\" target=\"_blank\" rel=\"noopener\">주차 장소 정보 ↗</a><a href=\"https://place.map.kakao.com/10897211\" target=\"_blank\" rel=\"noopener\">유아의자 장소 정보 ↗</a><a href=\"https://blog.naver.com/rubi-/224379161264\" target=\"_blank\" rel=\"noopener\">입식 방문 글 ↗</a><a href=\"https://blog.naver.com/tndud8654/224378169462\" target=\"_blank\" rel=\"noopener\">유아의자 방문 글 ↗</a></div>","youngyang":"<p><b>앉는 자리</b> 입식 테이블 안내가 있으며 예전 글에는 안쪽 좌식 방도 언급돼요. 2026년 글은 전체 테이블로 안내해 현재 방 구성은 문의해 주세요.</p><p><b>주차</b> 주차 가능, 매장 앞 공간 안내. 무료 여부는 자료에서 확인되지 않았어요.</p><p><b>유아의자</b> 카카오 시설 정보와 여러 방문 글에 유아의자 있음 안내.</p><p class=\"facility-basis\">2026-12-03 조사 · 전화·현장 확인 없음. 방문 글 기준이며 현재와 다를 수 있어요. 1인분 ‘메뉴판 표기 없음’은 주문 불가라는 뜻이 아니에요.</p><div class=\"facility-sources\"><a href=\"https://pcmap.place.naver.com/restaurant/13580148/information\" target=\"_blank\" rel=\"noopener\">주차 장소 정보 ↗</a><a href=\"https://place.map.kakao.com/8490524\" target=\"_blank\" rel=\"noopener\">유아의자 장소 정보 ↗</a><a href=\"https://blog.naver.com/2wonyyy/224291633025\" target=\"_blank\" rel=\"noopener\">2026년 테이블 방문 글 ↗</a><a href=\"https://blog.naver.com/jy_yj_/223979678418\" target=\"_blank\" rel=\"noopener\">좌식·입식 방문 글 ↗</a></div>","pungnyeon":"<p><b>앉는 자리</b> 2026년 자료에는 1층 입식(신발 신음), 2층 좌식(신발 벗음)으로 안내돼요. 현재 이용 층과 좌석은 매장에 확인해 주세요.</p><p><b>주차</b> 무료 전용 주차장: 매장 옆. 공간이 협소하다는 후기도 있어요.</p><p><b>유아의자</b> 카카오 시설 정보와 방문 글에 유아의자 있음 안내.</p><p class=\"facility-basis\">2026-12-03 조사 · 전화·현장 확인 없음. 방문 글 기준이며 현재와 다를 수 있어요. 1인분 ‘메뉴판 표기 없음’은 주문 불가라는 뜻이 아니에요.</p><div class=\"facility-sources\"><a href=\"https://pcmap.place.naver.com/restaurant/37879227/information\" target=\"_blank\" rel=\"noopener\">주차 장소 정보 ↗</a><a href=\"https://blog.naver.com/tnwlss0304/224237556194\" target=\"_blank\" rel=\"noopener\">신발 신고 입장 방문 글 ↗</a><a href=\"https://blog.naver.com/jjihheon01/223994791343\" target=\"_blank\" rel=\"noopener\">입식 방문 글 ↗</a><a href=\"https://blog.naver.com/nangnanghae/224414163801\" target=\"_blank\" rel=\"noopener\">2층 좌식 방문 글 ↗</a><a href=\"https://blog.naver.com/tnsh587/224349765795\" target=\"_blank\" rel=\"noopener\">유아의자 방문 글 ↗</a></div>","youngil":"<p><b>앉는 자리</b> 네이버 좌석·공간에 입식으로 안내돼요. 예전 좌식 언급도 있어 방문 전 확인해 주세요.</p><p><b>주차</b> 무료 주차: 매장 왼쪽 약 4대, 오른쪽 카페 진입로 안쪽 약 20대(카페와 함께 이용). 실제 이용 가능 공간은 문의해 주세요.</p><p><b>유아의자</b> 네이버 편의시설과 방문 글에 유아의자 있음 안내.</p><p class=\"facility-basis\">2026-12-03 조사 · 전화·현장 확인 없음. 방문 글 기준이며 현재와 다를 수 있어요. 1인분 ‘메뉴판 표기 없음’은 주문 불가라는 뜻이 아니에요.</p><div class=\"facility-sources\"><a href=\"https://pcmap.place.naver.com/restaurant/12025710/information\" target=\"_blank\" rel=\"noopener\">좌석·주차·유아의자 장소 정보 ↗</a><a href=\"https://pcmap.place.naver.com/restaurant/12025710/menu/list\" target=\"_blank\" rel=\"noopener\">1인분 15,000원 메뉴 ↗</a></div>","jangseong":"<p><b>앉는 자리</b> 방문 글에는 신발을 벗고 의자에 앉는 입식으로 안내돼요. 본관·별관 이용 공간은 문의해 주세요.</p><p><b>주차</b> 무료 전용 주차장: 매장 맞은편. 장애인 주차구역 안내.</p><p><b>유아의자</b> 네이버에는 있음 안내, 2023년 방문 글에는 없음 안내로 정보가 엇갈려요.</p><p class=\"facility-basis\">2026-12-03 조사 · 전화·현장 확인 없음. 방문 글 기준이며 현재와 다를 수 있어요. 1인분 ‘메뉴판 표기 없음’은 주문 불가라는 뜻이 아니에요.</p><div class=\"facility-sources\"><a href=\"https://pcmap.place.naver.com/restaurant/16168595/information\" target=\"_blank\" rel=\"noopener\">주차·유아의자 장소 정보 ↗</a><a href=\"https://blog.naver.com/iamyuna_kim/223766416313\" target=\"_blank\" rel=\"noopener\">입식 방문 글 ↗</a><a href=\"https://blog.naver.com/toclaeod3045/223192266026\" target=\"_blank\" rel=\"noopener\">유아의자 없음 방문 글 ↗</a></div>","hyundae":"<p><b>앉는 자리</b> 방문 글에는 신발을 벗고 의자·테이블을 이용한다고 안내돼요.</p><p><b>주차</b> 카카오와 방문 글에 매장 앞 약 2~5대 주차 안내. 정확한 위치·공간은 문의해 주세요.</p><p><b>유아의자</b> 카카오 시설 정보에는 있음 안내. 방문 글에서는 확인하지 못해 이용 가능 여부를 문의해 주세요.</p><p class=\"facility-basis\">2026-12-03 조사 · 전화·현장 확인 없음. 방문 글 기준이며 현재와 다를 수 있어요. 1인분 ‘메뉴판 표기 없음’은 주문 불가라는 뜻이 아니에요.</p><div class=\"facility-sources\"><a href=\"https://place.map.kakao.com/18612182\" target=\"_blank\" rel=\"noopener\">주차·유아의자 장소 정보 ↗</a><a href=\"https://blog.naver.com/skaeh44/224403873811\" target=\"_blank\" rel=\"noopener\">주차 방문 글 ↗</a><a href=\"https://blog.naver.com/gg12200/224152704028\" target=\"_blank\" rel=\"noopener\">좌석 방문 글 ↗</a></div>","younggwang":"<p><b>앉는 자리</b> 방문 글에는 신발을 벗고 의자·테이블을 이용한다고 안내돼요.</p><p><b>주차</b> 카카오에 무료 전용 주차 안내. 넓이에 대한 방문 글은 서로 달라요.</p><p><b>유아의자</b> 2026년 있음 후기 2건과 2022년 없음 후기 1건이 엇갈려 방문 전 확인이 필요해요.</p><p>네이버 메뉴에는 오리탕 55,000원 한 가지가 안내돼요. 1인분·반 마리·한 마리 구분은 없어 주문 단위를 문의해 주세요.</p><p class=\"facility-basis\">2026-12-03 조사 · 전화·현장 확인 없음. 방문 글 기준이며 현재와 다를 수 있어요. 1인분 ‘메뉴판 표기 없음’은 주문 불가라는 뜻이 아니에요.</p><div class=\"facility-sources\"><a href=\"https://pcmap.place.naver.com/restaurant/19882321/menu/list\" target=\"_blank\" rel=\"noopener\">오리탕 55,000원 메뉴 ↗</a><a href=\"https://place.map.kakao.com/11892167\" target=\"_blank\" rel=\"noopener\">주차 장소 정보 ↗</a><a href=\"https://blog.naver.com/zzim-ing/224489098368\" target=\"_blank\" rel=\"noopener\">좌석 방문 글 ↗</a><a href=\"https://blog.naver.com/hg9671676/224476054166\" target=\"_blank\" rel=\"noopener\">유아의자 있음 후기 ↗</a><a href=\"https://blog.naver.com/oooos2oooo/222955304167\" target=\"_blank\" rel=\"noopener\">유아의자 없음 후기 ↗</a></div>","bomi":"<p><b>앉는 자리</b> 2026년 방문 글 1건에 전체 좌식으로 안내돼요. 현재 좌석 구성은 방문 전 확인해 주세요.</p><p><b>주차</b> 근처 주차가 가능하다는 2026년 글과 불가하다는 2022년 글이 엇갈려요.</p><p><b>유아의자</b> 유아의자 정보를 찾지 못했어요. 없다는 뜻은 아니에요.</p><p class=\"facility-basis\">2026-12-03 조사 · 전화·현장 확인 없음. 방문 글 기준이며 현재와 다를 수 있어요. 1인분 ‘메뉴판 표기 없음’은 주문 불가라는 뜻이 아니에요.</p><div class=\"facility-sources\"><a href=\"https://blog.naver.com/yuii1123/224294612523\" target=\"_blank\" rel=\"noopener\">좌석·주차 방문 글 ↗</a><a href=\"https://blog.naver.com/lugway/222960212121\" target=\"_blank\" rel=\"noopener\">주차 불가 방문 글 ↗</a></div>"};
  const labels={solo:'1인분',parking:'주차',child:'유아의자',seating:'입식 좌석',floor:'좌식',herbalSoup:'약오리탕',takeout:'포장'};
  const icons={solo:'<circle cx="10" cy="5" r="2.5"/><path d="M5 17v-5a5 5 0 0 1 10 0v5M10 11v7"/>',parking:'<path d="m3 8 2-5h10l2 5M2 8h16v7H2zM5 15v3M15 15v3M5 11h1M14 11h1"/>',child:'<circle cx="10" cy="11" r="7"/><path d="M9 4c0-4 5-3 3 0M6 10h1M13 10h1M7 14q3 3 6 0"/>'};
  let filter='all',selected=null;
  function iconNode(feature,known,id){
   const status=storeFacilities[id]?.[feature];
   const node=document.createElement('span');node.className='hc-icon'+(known?' known':status==='check'?' needs-check':'');
   node.setAttribute('role','img');node.setAttribute('aria-label',labels[feature]+' '+facilityLabel(id,feature));node.title=node.getAttribute('aria-label');
   node.innerHTML=known?`<svg viewBox="0 0 20 20" aria-hidden="true">${icons[feature]}</svg>`:status==='check'?'!':status==='unlisted'?'–':'?';return node;
  }
  function render(){
   const now=new Date();let visible=0,matched=0;
   for(const card of cards){
    const store=stores.find(s=>s.id===card.dataset.id),status=openingAt(store.id,now);
    card.hidden=toggle.checked&&status.state!=='open';if(!card.hidden)visible++;
    const match=cardMatches(store,filter,toggle.checked,now);if(match&&!card.hidden)matched++;
    card.classList.toggle('is-match',filter!=='all'&&match);card.classList.toggle('is-muted',filter!=='all'&&!match);
    card.dataset.opening=status.state;card.querySelector('strong').textContent=store.name.replace(/약?오리탕$/,'');
    card.querySelector('.hc-price').textContent=store.half==='매장 문의'?'가격 문의':store.half==='40,000원'?'반 4만원':'반 '+store.half;
    card.querySelector('.hc-opening').textContent=({'영업시간 내':'시간표 내','영업시간 밖':'시간표 밖','임시휴무 안내':'임시휴무'})[status.label]||status.label;card.querySelector('.hc-opening').title=status.label;
    let amenities=card.querySelector('.hc-icons');if(!amenities){amenities=document.createElement('span');amenities.className='hc-icons';card.querySelector('.hc-static-features')?.replaceWith(amenities);}
    amenities.replaceChildren(...['solo','parking','child'].map(f=>iconNode(f,store.features.includes(f),store.id)));
    card.setAttribute('aria-label',`${store.name}, ${status.label}, 반 마리 ${store.half}, 상세 보기`);
    const info=storeFacilities[store.id];let seat=card.querySelector('.hc-seat');if(!seat){seat=document.createElement('span');seat.className='hc-seat';amenities.after(seat);}seat.textContent=info.seat;seat.title=info.seatDetail;
    card.setAttribute('aria-haspopup','dialog');
   }
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.homeFilter===filter)));
   count.textContent=(toggle.checked?`영업시간 내 ${visible}곳`:'9곳 전체')+(filter==='all'?' · 가게를 누르면 상세 보기':` · ${labels[filter]} 안내 ${matched}곳 강조`);
   area.querySelector('.hc-empty').hidden=visible>0;
   const clock=koreaClock(now);area.querySelector('#hc-clock').textContent=clock.time;area.querySelector('#hc-clock').dateTime=`${clock.date}T${clock.time}:00+09:00`;
   if(dialog.open&&selected)fillDetail(selected,now);
  }
  function fillDetail(store,now=new Date()){
   const info=VERIFIED_STORES[store.id],status=openingAt(store.id,now);
   const set=(selector,text)=>dialog.querySelector(selector).textContent=text;
   set('#hc-detail-name',store.name);set('[data-detail-status]',status.label+' · 등록된 영업시간 기준');
   for(const key of ['half','whole','solo'])set(`[data-detail-${key}]`,store[key]);
   set('[data-detail-hours]',info?.hours||store.hours);set('[data-detail-features]',`1인분: ${facilityLabel(store.id,'solo')} · 주차: ${facilityLabel(store.id,'parking')} · 유아의자: ${facilityLabel(store.id,'child')}`);
   const facility=dialog.querySelector('[data-detail-facilities]');facility.innerHTML=facilityDetails[store.id];
   set('[data-detail-note]',`시간표 자료 확인: ${info?.checked||'확인일 미상'}. 임시휴무·재료 소진은 실시간 반영되지 않아요. 가격은 방문 전 확인해 주세요.`);
   dialog.querySelector('[data-detail-phone]').href=store.phone;dialog.querySelector('[data-detail-more]').href='stores.html#'+store.id;
   const source=dialog.querySelector('[data-detail-source]');source.hidden=!info?.source;if(info?.source)source.href=info.source;
  }
  cards.forEach(card=>card.addEventListener('click',event=>{event.preventDefault();selected=stores.find(s=>s.id===card.dataset.id);fillDetail(selected);dialog.showModal();}));
  dialog.querySelector('[data-close-detail]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}});
  buttons.forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.homeFilter;render();}));toggle.addEventListener('change',render);
  area.querySelector('[data-home-reset]').addEventListener('click',()=>{filter='all';toggle.checked=false;render();toggle.focus();});
  setInterval(render,30000);window.addEventListener('focus',render);document.addEventListener('visibilitychange',()=>{if(!document.hidden)render();});
  area.querySelector('.hc-legend').textContent='1인분 · 주차 · 유아의자 / ! 확인 필요 · ? 미확인 · – 메뉴판 미표기';
  render();
  fetch('stores.html?v=seat-o-20261203').then(r=>{if(!r.ok)throw Error();return r.text();}).then(html=>{
   const doc=new DOMParser().parseFromString(html,'text/html');
   for(const store of stores){
    const original=doc.getElementById(store.id);if(!original?.classList.contains('store-card'))continue;
    const heading=original.querySelector('h3')?.cloneNode(true);heading?.querySelector('.no')?.remove();if(heading)store.name=heading.textContent.trim();
    store.features=original.dataset.storeFeatures.split(' ').filter(Boolean);
    for(const [key,label] of [['half','반 마리'],['whole','한 마리'],['solo','1인분']]){const cell=original.querySelector(`[data-label="${label}"]`);if(cell)store[key]=cell.textContent.trim();}
   }render();
  }).catch(()=>{});
 }
}
