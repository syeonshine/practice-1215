import {HOTELS,OVERNIGHT_KEYS} from './overnight-options.mjs';
import {ROUTES_BY_WALK} from './course-route-options.mjs?v=finder-conditions';
import {normalizeSeat} from './finder-preferences.mjs?v=finder-seating';
export const STORAGE_KEY='oritang.saved-courses.v1';
export const PRESET_KEYS=['daytrip-solo','daytrip-together','first','hyodo','game'];
const STORE_KEYS=['youngmi','taehwa','youngyang','pungnyeon','youngil','jangseong','hyundae','younggwang','bomi'];
export function normalizeCourse(value){
 if(!value||typeof value!=='object')return null;
 if(value.kind==='preset'&&PRESET_KEYS.includes(value.key))return{kind:'preset',key:value.key};
 if(value.kind==='overnight'&&OVERNIGHT_KEYS.includes(value.key)&&['1','2','3-4','5+'].includes(value.party)&&STORE_KEYS.includes(value.store)&&HOTELS.some(([id])=>id===value.hotel)&&(value.party!=='1'||value.store==='youngil'))return{kind:'overnight',key:value.key,party:value.party,store:value.store,hotel:value.hotel};
 if(value.kind==='custom'&&['1','2','3-4','5+'].includes(value.party)&&['friends','parents','kids'].includes(value.companion)&&['5','10','20','45'].includes(value.walk)&&STORE_KEYS.includes(value.store)){
  if(value.route!=null&&!ROUTES_BY_WALK[value.walk].includes(value.route))return null;
  const seat=normalizeSeat(value.seat);
  return{kind:'custom',party:value.party,companion:value.party==='1'?'friends':value.companion,walk:value.walk,store:value.store,...(seat?{seat}:{}),...(value.route&&value.route!==ROUTES_BY_WALK[value.walk][0]?{route:value.route}:{})};
 }
 return null;
}
export function courseId(value){const c=normalizeCourse(value);if(!c)throw Error('코스 정보를 확인해 주세요.');return c.kind==='preset'?`preset:${c.key}`:c.kind==='overnight'?`overnight:${c.key}:${c.party}:${c.store}:${c.hotel}`:`custom:${c.party}:${c.companion}:${c.walk}:${c.store}${c.route?':'+c.route:''}${c.seat?':seat='+c.seat:''}`;}
export function readSaved(storage){
 const raw=storage.getItem(STORAGE_KEY);if(raw===null)return[];
 const data=JSON.parse(raw);if(data.version!==1||!Array.isArray(data.items))throw Error('저장한 코스를 읽지 못했어요.');
 const seen=new Set();return data.items.map(normalizeCourse).filter(c=>{if(!c)return false;const id=courseId(c);if(seen.has(id))return false;seen.add(id);return true;});
}
export function toggleSaved(storage,value){
 const course=normalizeCourse(value);if(!course)throw Error('유효하지 않은 코스예요.');
 const items=readSaved(storage),id=courseId(course),exists=items.some(c=>courseId(c)===id);
 const next=exists?items.filter(c=>courseId(c)!==id):[...items,course];
 storage.setItem(STORAGE_KEY,JSON.stringify({version:1,items:next}));return{saved:!exists,items:next};
}
export function removeSaved(storage,value){
 const id=courseId(value),items=readSaved(storage).filter(c=>courseId(c)!==id);
 storage.setItem(STORAGE_KEY,JSON.stringify({version:1,items}));return items;
}
export function isLocalPreview(value){const url=new URL(value);return url.protocol==='file:'||['localhost','127.0.0.1','[::1]','0.0.0.0'].includes(url.hostname);}
export function courseUrl(value,base){
 const c=normalizeCourse(value);if(!c)throw Error('유효하지 않은 코스예요.');
 const path=c.kind==='custom'?'finder.html':c.key.startsWith('daytrip-')?'daytrip.html':'bundles.html';
 const url=new URL(path,base);
 if(c.kind==='custom'){for(const k of ['party','companion','walk','store'])url.searchParams.set(k,c[k]);if(c.route)url.searchParams.set('route',c.route);if(c.seat)url.searchParams.set('seat',c.seat);url.hash='course-finder';}else{if(c.kind==='overnight')for(const k of ['party','store','hotel'])url.searchParams.set(k,c[k]);url.hash=c.key;}
 return url.href;
}
export function shareText(info,course,base){
 const lines=[`[오리탕 거리] ${info.title}`,info.summary,'',...info.stops.flatMap((stop,i)=>[`${i+1}. ${stop.name}`,stop.url]),''];
 if(info.note)lines.push(info.note,'');
 lines.push('식사·음료·숙소는 각각 이용해요. 가격과 영업시간은 방문 전에 확인해 주세요.');
 if(!isLocalPreview(base))lines.push('','코스 자세히 보기',courseUrl(course,base));
 return lines.join('\n');
}
