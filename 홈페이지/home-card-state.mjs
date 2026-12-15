import {visitStatus} from './visit-planning.mjs';
import {VERIFIED_STORES} from './place-verification.mjs';
export function koreaClock(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(p=>[p.type,p.value]));
 return {date:`${parts.year}-${parts.month}-${parts.day}`,time:`${parts.hour}:${parts.minute}`};
}
export function openingAt(id,now=new Date()){
 const {date,time}=koreaClock(now),status=visitStatus(id,date,time);
 if(status.state==='scheduled')return {state:'open',label:'영업시간 내'};
 if(status.state==='unknown')return {state:'unknown',label:'시간 문의'};
 const label=VERIFIED_STORES[id]?.schedule?.temporaryClosed?'임시휴무 안내':status.label.includes('쉬는 시간')?'쉬는 시간':status.label.includes('주문 마감')?'주문 마감':status.label.includes('정기휴무')?'정기휴무':'영업시간 밖';
 return {state:'closed',label};
}
export function cardMatches(store,filter='all',openOnly=false,now=new Date()){
 const fits=!['solo','parking','child','seating'].includes(filter)||store.features.includes(filter);
 return fits&&(!openOnly||openingAt(store.id,now).state==='open');
}
