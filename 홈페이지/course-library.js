import {STORAGE_KEY,PRESET_KEYS,normalizeCourse,courseId,readSaved,toggleSaved,removeSaved,courseUrl,shareText,isLocalPreview} from './course-storage.mjs?v=finder-seating';
import {HOTELS,DEFAULTS,PARTY_LABELS,hotelUrl} from './overnight-options.mjs';
import {recommendPlan} from './recommendation-rules.mjs?v=finder-seating';
import {storeWalk} from './store-walking.mjs?v=store-walk-20261125';
import {ROUTES_BY_WALK} from './course-route-options.mjs?v=finder-conditions';
import {SEAT_LABELS} from './finder-preferences.mjs?v=finder-seating';
const places=window.MAP_PLACES||{};
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const templates={
 'daytrip-solo':{title:'혼자, 가볍게 한 그릇',summary:'당일 · 1명 · 영일오리탕과 오리무중',keys:['youngil','cafe-orimu']},
 'daytrip-together':{title:'둘이, 나누는 한 그릇',summary:'당일 · 2명 · 영미오리탕과 오리무중',keys:['youngmi','cafe-orimu']},
 first:{title:'처음 한 그릇',summary:'1박 2일 · 첫날 오리탕 한 끼',keys:['youngmi','trail'],hotel:['에이치에비뉴 호텔 신안점','https://www.yeogi.com/domestic-accommodations/66864']},
 hyodo:{title:'효도 한 그릇',summary:'1박 2일 · 첫날 오리탕 한 끼',keys:['pungnyeon'],hotel:['호텔여기어때 광주역점','https://www.yeogi.com/domestic-accommodations/83020']},
 game:{title:'경기 날 한 그릇',summary:'1박 2일 · 첫날 오리탕 한 끼',keys:['youngyang'],hotel:['광주역 20헤르츠','https://www.yeogi.com/domestic-accommodations/57422']}
};
function stop(key){
 if(key==='trail')return{name:'푸른길공원 · 산책 동선은 코스 상세 참고',url:'https://map.naver.com/p/search/광주 푸른길공원'};
 const p=places[key];if(!p)return null;
 const url=p.links.find(l=>l[0].includes('네이버')&&/^https?:/.test(l[1]))?.[1];
 return url?{name:p.name,url}:null;
}
function info(value){
 const c=normalizeCourse(value);if(!c)return null;
 if(c.kind==='overnight'){
  const hotel=HOTELS.find(([id])=>id===c.hotel),keys=c.key==='first'?[c.store,'trail']:[c.store];
  return{title:templates[c.key].title,summary:`1박 2일 · ${PARTY_LABELS[c.party]} · 첫날 오리탕 한 끼`,stops:[{name:hotel[1],url:hotelUrl(hotel[0])},...keys.map(stop).filter(Boolean)],note:'둘째 날은 체크아웃 후 자유 일정이에요. 식사와 숙소는 각각 결제하며, 객실 정원·메뉴·가격은 이용 전에 확인해 주세요.'};
 }
 if(c.kind==='preset'){
  const t=templates[c.key],stops=t.keys.map(stop).filter(Boolean);if(t.hotel)stops.unshift({name:t.hotel[0],url:t.hotel[1]});
  return{title:t.title,summary:t.summary,stops};
 }
 try{
  const p=recommendPlan(c,places),store=places[c.store];if(!store)return null;
  const selected=p.stores.find(s=>s.key===c.store),routeKey=c.route||ROUTES_BY_WALK[c.walk][0];
  const route=selected?.route||{key:routeKey,name:routeKey==='trail'?'푸른길 계림동 산책':places[routeKey].name};
  const leg=storeWalk(c.store,route.key);
  const company=c.party==='1'?'혼자':{friends:'친구·연인과',parents:'부모님과',kids:'아이와'}[c.companion];
  const seat=SEAT_LABELS[c.seat];
  return{title:`${store.name} + ${route.name}`,summary:`${{'1':'1명','2':'2명','3-4':'3–4명','5+':'5명 이상'}[c.party]} · ${company} · ${leg?`식후 왕복 ${leg.meters.toLocaleString()}m · 약 ${leg.minutes}분`:'도보 경로 확인 필요'}${seat?` · ${seat}`:''}`,stops:[stop(c.store),stop(route.key)].filter(Boolean),note:`${c.store==='jangseong'?'장성오리탕 임시휴무 안내 · 재개 여부를 확인해 주세요. ':''}${store.name} 출발·복귀 · 지도 도보 경로 기준 예상 (© OpenStreetMap 기여자). ${leg&&leg.minutes>Number(c.walk)?'현재 도보 예상이 저장한 걷기 한도를 넘으니 조건을 다시 확인해 주세요. ':''}식당 대기·출입구 접근·신호 대기·현장 통제는 반영되지 않아요. 식사·카페 체류 시간은 별도예요. 방문 날짜·시간은 저장되지 않아 최신 운영시간을 다시 확인해 주세요.`};
 }catch{return null;}
}
let entries=[],storageError=false;
function refresh(){
 try{entries=readSaved(localStorage);storageError=false;}catch{entries=[];storageError=true;}
 document.querySelectorAll('[data-saved-count]').forEach(n=>n.textContent=String(entries.length));
 document.querySelectorAll('.course-tools[data-course]').forEach(tool=>{
  let c;try{c=JSON.parse(tool.dataset.course);}catch{return;}
  const saved=entries.some(e=>courseId(e)===courseId(c)),button=tool.querySelector('[data-course-save]');
  button.setAttribute('aria-pressed',String(saved));button.textContent=saved?'♥ 저장됨':'♡ 코스 저장';
 });
 renderSaved();
}
function tools(value){
 const c=normalizeCourse(value),holder=document.createElement('div');holder.className='course-tools';holder.dataset.course=JSON.stringify(c);
 holder.innerHTML='<div class="course-tool-buttons"><button type="button" data-course-save aria-pressed="false">♡ 코스 저장</button><button type="button" data-course-share>공유</button><a href="saved.html">저장한 코스 보기</a></div><p class="course-action-status" role="status" aria-live="polite"></p>';
 return holder;
}
function scan(){
 document.querySelectorAll('[data-preset-course]').forEach(host=>{if(!host.querySelector(':scope > .course-tools'))host.append(tools({kind:'preset',key:host.dataset.presetCourse}));});
 document.querySelectorAll('[data-overnight-course]').forEach(host=>{
  if(!host.dataset.overnightCourse)return;
  const c=normalizeCourse(JSON.parse(host.dataset.overnightCourse));if(!c)return;
  const current=host.querySelector('.course-tools');
  if(current){if(current.dataset.course!==JSON.stringify(c)){current.dataset.course=JSON.stringify(c);current.querySelector('.course-action-status').textContent='';}}else host.append(tools(c));
 });
 const result=document.querySelector('.finder-result');
 if(result?.dataset.courseConditions){
  const conditions=JSON.parse(result.dataset.courseConditions);
  result.querySelectorAll('.finder-store').forEach(host=>{if(host.dataset.routeUnavailable!=='true'&&!host.querySelector('.course-tools'))host.append(tools({kind:'custom',...conditions,route:host.dataset.courseRoute,store:host.dataset.storeKey}));});
 }
 refresh();
}
function renderSaved(){
 const list=document.querySelector('#saved-course-list');if(!list)return;
 if(storageError){list.innerHTML='<div class="saved-empty"><h2>저장한 코스를 읽지 못했어요</h2><p>브라우저의 사이트 저장 허용 설정을 확인해 주세요. 코스 공유는 그대로 이용할 수 있어요.</p><a href="daytrip.html">코스 둘러보기 →</a></div>';return;}
 if(!entries.length){list.innerHTML='<div class="saved-empty"><span aria-hidden="true">♡</span><h2>마음에 드는 한 그릇을 담아 보세요</h2><p>당일·1박 2일 코스나 추천 결과에서 ‘코스 저장’을 누르면 여기에 모여요.</p><div><a class="btn btn-fill" href="daytrip.html">당일 코스 보기</a><a class="btn btn-line" href="finder.html">내 조건으로 추천받기</a></div></div>';return;}
 list.replaceChildren();
 entries.forEach(c=>{
  const data=info(c),card=document.createElement('article');card.className='saved-course-card';
  if(!data){card.innerHTML='<h2>다시 확인이 필요한 코스</h2><p>최신 추천 정보와 맞지 않아 코스 내용을 표시할 수 없어요.</p>';}else{
   card.innerHTML=`<span class="saved-kind">${c.kind==='overnight'?'내가 고른 1박 2일':c.kind==='preset'?(c.key.startsWith('daytrip-')?'당일 코스':'1박 2일 코스'):'내 조건으로 고른 코스'}</span><h2>${esc(data.title)}</h2><p>${esc(data.summary)}</p>${data.note?`<p class="saved-course-basis">${esc(data.note)}</p>`:""}<ol>${data.stops.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)} ↗</a></li>`).join('')}</ol>${c.kind==='custom'?"<p class=\"saved-course-basis\">도보 지도: <a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener\">© OpenStreetMap 기여자</a> · <a href=\"https://www.openstreetmap.org/fixthemap\" target=\"_blank\" rel=\"noopener\">지도 수정</a></p>":''}<a class="saved-detail" href="${esc(courseUrl(c,location.href))}">이 코스 다시 보기 →</a>`;
  }
  const actions=document.createElement('div');actions.className='saved-card-actions';
  const remove=document.createElement('button');remove.type='button';remove.textContent='저장 해제';remove.dataset.removeCourse=JSON.stringify(c);remove.setAttribute('aria-label',`${data?.title||'이 코스'} 저장 해제`);actions.append(remove);
  if(data){const share=document.createElement('button');share.type='button';share.textContent='공유';share.dataset.shareCourse=JSON.stringify(c);actions.append(share);}
  card.append(actions);list.append(card);
 });
}
function announce(tool,message){const target=tool?.querySelector('.course-action-status')||document.querySelector('#saved-status');if(target)target.textContent=message;}
let dialog,shareCourse,shareInfo,returnFocus;
function openShare(c,trigger){
 const data=info(c);if(!data)return;
 if(!dialog){
  dialog=document.createElement('dialog');dialog.className='course-share-dialog';dialog.setAttribute('aria-labelledby','share-course-title');
  dialog.innerHTML='<div class="share-dialog-heading"><h2 id="share-course-title">코스 공유</h2><button type="button" data-share-close aria-label="공유 창 닫기">×</button></div><div class="share-preview"></div><p class="share-scope"></p><div class="share-dialog-actions"><button type="button" data-copy-text>안내 복사</button><button type="button" data-native-share>기기에서 공유</button></div><details class="share-text-details"><summary>보낼 안내문 미리 보기</summary><label for="share-course-text">함께 보낼 코스 안내</label><textarea id="share-course-text" rows="8" readonly></textarea></details><details class="share-link-details"><summary></summary><label for="share-course-link">코스 바로가기 주소</label><input id="share-course-link" readonly><button type="button" data-copy-link>코스 링크 복사</button></details><p class="share-feedback" role="status" aria-live="polite"></p>';
  document.body.append(dialog);
  dialog.querySelector('[data-share-close]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
  dialog.addEventListener('close',()=>returnFocus?.isConnected&&returnFocus.focus());
  const copy=async selector=>{
   const field=dialog.querySelector(selector),status=dialog.querySelector('.share-feedback');
   try{if(!navigator.clipboard?.writeText)throw Error('clipboard');await navigator.clipboard.writeText(field.value);status.textContent=selector.includes('link')?'코스 링크를 복사했어요.':'지도·숙소 링크가 담긴 코스 안내를 복사했어요.';}
   catch{field.closest('details')?.setAttribute('open','');field.focus();field.select();status.textContent='자동 복사를 사용할 수 없어요. 선택된 내용을 직접 복사해 주세요.';}
  };
  dialog.querySelector('[data-copy-text]').addEventListener('click',()=>copy('#share-course-text'));
  dialog.querySelector('[data-copy-link]').addEventListener('click',()=>copy('#share-course-link'));
  dialog.querySelector('[data-native-share]').addEventListener('click',async()=>{
   try{await navigator.share({title:shareInfo.title,text:shareText(shareInfo,shareCourse,location.href)});dialog.querySelector('.share-feedback').textContent='공유 요청을 전달했어요.';}
   catch(error){dialog.querySelector('.share-feedback').textContent=error.name==='AbortError'?'공유를 취소했어요.':'기기 공유를 사용할 수 없어요. 안내 복사를 이용해 주세요.';}
  });
 }
 shareCourse=c;shareInfo=data;returnFocus=trigger;
 const local=isLocalPreview(location.href);
 dialog.querySelector('.share-preview').innerHTML=`<h3>${esc(data.title)}</h3><p>${esc(data.summary)}</p>${data.note?`<p class="saved-course-basis">${esc(data.note)}</p>`:""}<ol>${data.stops.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)} ↗</a></li>`).join('')}</ol>${c.kind==='custom'?"<p class=\"saved-course-basis\">도보 지도: <a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener\">© OpenStreetMap 기여자</a> · <a href=\"https://www.openstreetmap.org/fixthemap\" target=\"_blank\" rel=\"noopener\">지도 수정</a></p>":''}`;
 dialog.querySelector('.share-scope').textContent=local?'현재 미리보기 주소는 이 기기에서만 열려요. 다른 사람에게는 아래 지도·숙소 링크가 포함된 코스 안내를 보내 주세요.':'코스 바로가기와 방문 장소 링크를 함께 공유해요.';
 dialog.querySelector('#share-course-text').value=shareText(data,c,location.href);
 dialog.querySelector('#share-course-link').value=courseUrl(c,location.href);
 dialog.querySelector('.share-link-details summary').textContent=local?'이 기기에서 다시 열 코스 링크':'코스 바로가기 링크';
 dialog.querySelector('.share-link-details').open=false;
 dialog.querySelector('.share-text-details').open=false;dialog.scrollTop=0;
 dialog.querySelector('[data-native-share]').hidden=typeof navigator.share!=='function';
 dialog.querySelector('.share-feedback').textContent='';dialog.showModal();
}
document.addEventListener('click',event=>{
 const button=event.target.closest('button');if(!button)return;
 const tool=button.closest('.course-tools');
 try{
  if(button.hasAttribute('data-course-save')){
   const c=JSON.parse(tool.dataset.course),result=toggleSaved(localStorage,c);refresh();announce(tool,result.saved?'이 브라우저에 저장했어요.':'저장을 해제했어요.');
  }else if(button.hasAttribute('data-remove-course')){
   const c=JSON.parse(button.dataset.removeCourse),name=info(c)?.title||'코스';removeSaved(localStorage,c);refresh();announce(null,`${name} 저장을 해제했어요.`);document.querySelector('#saved-status')?.focus({preventScroll:true});
  }else if(button.hasAttribute('data-course-share'))openShare(JSON.parse(tool.dataset.course),button);
  else if(button.hasAttribute('data-share-course'))openShare(JSON.parse(button.dataset.shareCourse),button);
 }catch{announce(tool,'저장하지 못했어요. 브라우저의 사이트 저장 허용 설정을 확인해 주세요.');}
});
document.addEventListener('course-results-ready',scan);
window.addEventListener('storage',event=>{if(event.key===STORAGE_KEY||event.key===null)refresh();});
scan();
