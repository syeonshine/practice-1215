import {HOTELS,DEFAULTS,PARTY_LABELS,hotelUrl} from './overnight-options.mjs';
import {normalizeCourse} from './course-storage.mjs?v=platform-final';
const places=window.MAP_PLACES||{};
const stores=Object.entries(places).filter(([,p])=>p.type==='오리탕집');
const query=new URL(location.href),active=query.hash.slice(1);
document.querySelectorAll('[data-bundle]').forEach(builder=>{
 const key=builder.dataset.bundle,party=builder.querySelector('[name=party]'),store=builder.querySelector('[name=store]'),hotel=builder.querySelector('[name=hotel]');
 for(const [id,name] of HOTELS)hotel.add(new Option(name,id));
 let previousStore=DEFAULTS[key].store;
 function update(){
  const selected=store.value||previousStore;
  store.replaceChildren();
  for(const [id,p] of stores)if(party.value!=='1'||id==='youngil')store.add(new Option(p.name,id));
  store.value=[...store.options].some(o=>o.value===selected)?selected:'youngil';
  previousStore=store.value;
  const c=normalizeCourse({kind:'overnight',key,party:party.value,store:store.value,hotel:hotel.value});
  const p=places[c.store];
  builder.querySelector('[data-party-help]').textContent=c.party==='1'?'1인분 메뉴가 확인된 영일오리탕으로 안내해요. 숙소는 자유롭게 고를 수 있어요.':'오리탕집과 숙소를 자유롭게 바꿔 보세요. 메뉴 양·좌석·객실 정원은 이용 전에 확인해요.';
  builder.querySelector('[data-party-label]').textContent=PARTY_LABELS[c.party];
  builder.querySelector('[data-hotel-name]').textContent=HOTELS.find(([id])=>id===c.hotel)[1];
  builder.querySelector('[data-store-name]').textContent=p.name;
  let warning=builder.querySelector('.selected-hours');
  if(!warning){warning=document.createElement('p');warning.className='selected-hours platform-notice';builder.querySelector('[data-store-link]').parentElement.after(warning);}
  warning.textContent=`${p.name} · ${p.rows.find(([k])=>k==='영업시간')?.[1]||'영업시간 매장 문의'}. 숙소 버튼은 외부 여기어때 페이지를 열며 예약이 접수·확정되지는 않아요.`;
  builder.querySelector('[data-meal-price]').textContent=c.party==='1'?'1인분 15,000원':p.rows.find(([label])=>label==='오리탕')?.[1]||'주문 메뉴·가격은 가게에 문의';
  builder.querySelector('[data-hotel-link]').href=hotelUrl(c.hotel);
  builder.querySelector('[data-store-link]').href=`stores.html#${c.store}`;
  builder.querySelector('[data-overnight-course]').dataset.overnightCourse=JSON.stringify(c);
  document.dispatchEvent(new CustomEvent('course-results-ready'));
 }
 hotel.value=DEFAULTS[key].hotel;
 const restored=key===active?normalizeCourse({kind:'overnight',key,party:query.searchParams.get('party'),store:query.searchParams.get('store'),hotel:query.searchParams.get('hotel')}):null;
 if(restored){party.value=restored.party;hotel.value=restored.hotel;previousStore=restored.store;}
 builder.addEventListener('change',update);update();
});

// Collapse the long course bodies without removing selections or saved-course controls.
const folds=[...document.querySelectorAll('section.bundle[id]')].map(section=>{
 const top=section.querySelector('.bundle-top'),body=document.createElement('div');
 body.id=section.id+'-content';body.className='bundle-fold-content';
 while(top.nextSibling)body.append(top.nextSibling);
 section.append(body);
 const button=document.createElement('button');button.type='button';button.className='bundle-fold-toggle';button.setAttribute('aria-controls',body.id);
 const title=top.querySelector('h2').textContent;
 button.setAttribute('aria-label',title+' 코스 펼치기');
 top.append(button);
 const setOpen=value=>{body.hidden=!value;section.classList.toggle('bundle-collapsed',!value);button.setAttribute('aria-expanded',String(value));button.textContent=value?'코스 접기':'코스 펼치기';button.setAttribute('aria-label',title+' '+button.textContent);};
 button.onclick=()=>setOpen(body.hidden);setOpen(false);
 return {section,setOpen};
});
function revealHash(){const selected=folds.find(f=>f.section.id===location.hash.slice(1));if(selected){folds.forEach(f=>f.setOpen(f===selected));selected.section.scrollIntoView({block:'start'});}}
document.querySelectorAll('.pick-nav a').forEach(link=>link.addEventListener('click',()=>{const selected=folds.find(f=>link.hash==='#'+f.section.id);if(selected)folds.forEach(f=>f.setOpen(f===selected));}));
window.addEventListener('hashchange',revealHash);revealHash();
const usage=document.querySelector('.bundle-use');
if(usage){const details=document.createElement('details');details.className='bundle-use-fold';const summary=document.createElement('summary');summary.textContent='코스 이용 방법·예약 안내';usage.before(details);details.append(summary,usage);}
