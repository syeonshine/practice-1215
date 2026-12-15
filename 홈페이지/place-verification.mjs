/* Regional facts are kept separate from presentation. Evidence in platform-restaurant-detail.json. */
export const REGION = {id:'gwangju-yudong',name:'광주 오리요리거리',timezone:'Asia/Seoul'};
const source=id=>`https://m.place.naver.com/restaurant/${id}/home`;
const regular=(open,close,lastOrder=null,extra={})=>({open,close,lastOrder,...extra});
const firstMonday=[{weekday:1,nth:1}];
export const VERIFIED_STORES = {
 youngmi:{id:'11718943',checked:'2026-11-25',schedule:regular('11:00','21:00','20:00',{monthlyClosed:firstMonday,breaks:[{days:[0,6],start:'15:00',end:'17:00'}]}),hours:'11:00–21:00 · 주문 마감 20:00 / 주말 15:00–17:00 쉬는 시간 / 매월 첫째 월요일 휴무'},
 taehwa:{id:'32474092',checked:'2026-11-25',schedule:regular('11:00','22:00','21:00',{weekendOpen:'10:30',monthlyClosed:firstMonday,breaks:[{days:[0,6],start:'15:30',end:'16:30'}]}),hours:'평일 11:00–22:00 · 주말 10:30–22:00 / 주문 마감 21:00 / 주말 15:30–16:30 쉬는 시간 / 매월 첫째 월요일 휴무 · 재료 소진 시 조기 마감'},
 youngyang:{id:'13580148',checked:'2026-11-25',schedule:regular('11:00','22:00'),hours:'매일 11:00–22:00 · 별도 휴무·주문 마감은 매장 문의'},
 pungnyeon:{id:'37879227',checked:'2026-11-25',schedule:regular('11:00','21:00','20:30',{monthlyClosed:firstMonday}),hours:'11:00–21:00 · 주문 마감 20:30 / 매월 첫째 월요일 휴무'},
 youngil:{id:'12025710',checked:'2026-11-25',schedule:regular('10:00','21:00','20:30',{monthlyClosed:firstMonday}),hours:'10:00–21:00 · 주문 마감 20:30 / 매월 첫째 월요일 휴무'},
 jangseong:{id:'16168595',checked:'2026-11-25',schedule:{temporaryClosed:true},hours:'당분간 개인 사정으로 휴무 안내 · 재개일 매장 문의'},
 hyundae:{id:'31420961',checked:'2026-11-25',schedule:regular('11:00','21:00',null,{monthlyClosed:[...firstMonday,{weekday:0,nth:4}],breaks:[{days:[0,1,2,3,4,5,6],start:'14:00',end:'17:00'}]}),hours:'11:00–21:00 / 14:00–17:00 쉬는 시간 / 매월 첫째 월요일·넷째 일요일 휴무 · 주문 마감 매장 문의'},
 younggwang:{id:'19882321',checked:'2026-11-25',schedule:regular('09:00','22:00'),hours:'매일 09:00–22:00 · 관광공사 연중무휴 안내 / 주문 마감 매장 문의',priceNote:'메뉴별 주문 단위·현재 가격은 매장 문의',source:'https://korean.visitkorea.or.kr/detail/ms_detail.do?cotid=73f57ded-8c02-47f3-af78-601ed22428b5',scope:'관광공사 상호·주소·전화·시간표·메뉴 소개 대조. 가격은 매장 문의'},
 bomi:{id:'16159654',checked:'2026-11-25',schedule:null,hours:'매장 문의',priceNote:'약오리탕 구성·가격은 매장 문의',scope:'상호·주소·전화 확인. 메뉴 가격·영업시간 미제공'}
};
for(const info of Object.values(VERIFIED_STORES)){info.source ||=source(info.id);info.menuSource=`https://m.place.naver.com/restaurant/${info.id}/menu`;info.scope ||= '상호·주소·전화·메뉴판·요일별 시간표 확인';}
// Cafes use their own verification date; a restaurant check does not refresh a cafe's hours.
export const VERIFIED_CAFES = {
 'cafe-orimu':{checked:'2026-11-25',source:source('1956183712'),schedule:regular('11:00','21:00',null,{monthlyClosed:firstMonday}),hours:'11:00–21:00 / 매월 첫째 월요일 휴무'},
 'cafe-yudong':{checked:'2026-11-25',source:source('1127264139'),schedule:regular('08:30','19:30',null,{dayClose:{6:'17:00'},weeklyClosed:[0]}),hours:'월–금 08:30–19:30 · 토 08:30–17:00 / 일요일 휴무'},
 'cafe-happy':{checked:'2026-11-25',source:source('2032205741'),schedule:regular('08:00','18:00',null,{dayClose:{6:'15:00'},weeklyClosed:[0]}),hours:'월–금 08:00–18:00 · 토 08:00–15:00 / 일요일 휴무'}
};
export const WALK_BASIS = {
 'cafe-orimu':{meters:14,checked:'2026-11-23'},
 'cafe-yudong':{meters:279,checked:'2026-11-23'},
 'cafe-happy':{meters:476,checked:'2026-11-23'},
 trail:{meters:1400,checked:'2026-11-23'}
};
