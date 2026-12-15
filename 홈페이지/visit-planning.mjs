import {VERIFIED_STORES,VERIFIED_CAFES} from './place-verification.mjs?v=platform-1';
const minutes=t=>{if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))throw Error('방문 시간을 확인해 주세요.');return Number(t.slice(0,2))*60+Number(t.slice(3));};
export function visitStatus(key,date,time,duration=0){
 const info=VERIFIED_STORES[key]||VERIFIED_CAFES[key];
 if(info?.schedule?.temporaryClosed)return {state:'closed',label:'임시휴무 안내 · 재개일 문의'};
 if(!date||!time)return {state:'unknown',label:'방문 날짜·시간을 고르면 시간표와 비교해요'};
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('방문 날짜를 확인해 주세요.');
 const d=new Date(date+'T00:00:00Z');
 if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==date)throw Error('방문 날짜를 확인해 주세요.');
 const t=minutes(time),s=info?.schedule,day=d.getUTCDay();
 if(!s)return {state:'unknown',label:'운영시간 확인 필요 · 방문 전 매장 문의'};
 const closed=label=>({state:'closed',label});
 if(s.weeklyClosed?.includes(day)||s.monthlyClosed?.some(c=>c.weekday===day&&Math.ceil(d.getUTCDate()/7)===c.nth))return closed('선택한 날짜는 정기휴무 안내');
 const open=minutes([0,6].includes(day)&&s.weekendOpen?s.weekendOpen:s.open),end=minutes(s.dayClose?.[day]||s.close);
 if(t<open||t>=end||t+duration>end)return closed('선택한 시간·체류 예상이 운영시간 밖이에요');
 if(s.lastOrder&&t>=minutes(s.lastOrder))return closed('선택한 시간은 주문 마감 이후예요');
 if(s.breaks?.some(b=>b.days.includes(day)&&t<minutes(b.end)&&t+Math.max(duration,1)>minutes(b.start)))return closed('선택한 시간·체류 예상이 쉬는 시간과 겹쳐요');
 return {state:'scheduled',label:`정규 시간표상 이용 가능 · ${info.checked} 확인`};
}
export function laterVisit(date,time,offset){
 const d=new Date(`${date}T${time}:00Z`);if(!Number.isFinite(d.getTime()))throw Error('방문 날짜·시간을 확인해 주세요.');d.setUTCMinutes(d.getUTCMinutes()+offset);return {date:d.toISOString().slice(0,10),time:d.toISOString().slice(11,16)};
}
