// 조사 문서 기준. 전화·현장 확인 없음. 후기 기반 정보는 현황을 보장하지 않음.
export const facilitiesChecked='2026-12-03';
const n=id=>`https://pcmap.place.naver.com/restaurant/${id}/information`;
const k=id=>`https://place.map.kakao.com/${id}`;
const b=(user,id)=>`https://blog.naver.com/${user}/${id}`;
const source=(label,url)=>({label,url});
export const storeFacilities={
 youngmi:{seat:'입식·좌식 문의',seating:false,seatDetail:'신발을 벗고 입장한다는 안내가 있어요. 2026년 11월 글의 좌식·다다미 안내와 기존 의자·테이블 후기가 엇갈려 본관·별관의 현재 좌석은 매장에 문의해 주세요.',solo:'unlisted',parking:'yes',child:'check',parkingDetail:'무료 전용 주차장: 매장 옆·길 건너편. 만차일 수 있어요.',childDetail:'없다는 방문 글 10건과 있다는 글 1건이 엇갈려요. 방문 전 문의해 주세요.',sources:[source('주차 장소 정보',n('11718943')),source('의자·테이블 방문 글',b('momorooo','224360358833')),source('신발 벗는 입장 방문 글',b('inhye_jj','224501643911')),source('2026년 11월 좌식 안내',b('htt6987','224497147363')),source('2026년 11월 다다미 안내',b('ah4056','224491391286')),source('유아의자 없음 후기',b('jjooni_dansang','224452946298')),source('유아의자 있음 후기',b('5103orange','223993480888'))]},
 taehwa:{seat:'입식 O',seating:true,seatDetail:'2026년 방문 글에는 신발을 벗지 않는 입식 테이블로 안내돼요. 예전에는 좌식도 있었다는 글이 있어요.',solo:'unlisted',parking:'yes',child:'yes',parkingDetail:'무료 주차 안내. 매장 앞 주차 공간을 이용해요.',childDetail:'카카오 장소 정보와 최근 방문 글에 있음 안내. 예전 없음 후기와 차이가 있어 방문 전 확인해 주세요.',sources:[source('주차 장소 정보',n('32474092')),source('유아의자 장소 정보',k('10897211')),source('입식 방문 글',b('rubi-','224379161264')),source('유아의자 방문 글',b('tndud8654','224378169462'))]},
 youngyang:{seat:'입식 O · 좌식 문의',seating:true,seatDetail:'입식 테이블 안내가 있으며 예전 글에는 안쪽 좌식 방도 언급돼요. 2026년 글은 전체 테이블로 안내해 현재 방 구성은 문의해 주세요.',solo:'unlisted',parking:'yes',child:'yes',parkingDetail:'주차 가능, 매장 앞 공간 안내. 무료 여부는 자료에서 확인되지 않았어요.',childDetail:'카카오 시설 정보와 여러 방문 글에 유아의자 있음 안내.',sources:[source('주차 장소 정보',n('13580148')),source('유아의자 장소 정보',k('8490524')),source('2026년 테이블 방문 글',b('2wonyyy','224291633025')),source('좌식·입식 방문 글',b('jy_yj_','223979678418'))]},
 pungnyeon:{seat:'입식 O · 좌식 O',seating:true,seatDetail:'2026년 자료에는 1층 입식(신발 신음), 2층 좌식(신발 벗음)으로 안내돼요. 현재 이용 층과 좌석은 매장에 확인해 주세요.',solo:'unlisted',parking:'yes',child:'yes',parkingDetail:'무료 전용 주차장: 매장 옆. 공간이 협소하다는 후기도 있어요.',childDetail:'카카오 시설 정보와 방문 글에 유아의자 있음 안내.',sources:[source('주차 장소 정보',n('37879227')),source('신발 신고 입장 방문 글',b('tnwlss0304','224237556194')),source('입식 방문 글',b('jjihheon01','223994791343')),source('2층 좌식 방문 글',b('nangnanghae','224414163801')),source('유아의자 방문 글',b('tnsh587','224349765795'))]},
 youngil:{seat:'입식 O',seating:true,seatDetail:'네이버 좌석·공간에 입식으로 안내돼요. 예전 좌식 언급도 있어 방문 전 확인해 주세요.',solo:'yes',parking:'yes',child:'yes',parkingDetail:'무료 주차: 매장 왼쪽 약 4대, 오른쪽 카페 진입로 안쪽 약 20대(카페와 함께 이용). 실제 이용 가능 공간은 문의해 주세요.',childDetail:'네이버 편의시설과 방문 글에 유아의자 있음 안내.',sources:[source('좌석·주차·유아의자 장소 정보',n('12025710')),source('1인분 15,000원 메뉴', 'https://pcmap.place.naver.com/restaurant/12025710/menu/list')]},
 jangseong:{seat:'입식 O',seating:true,seatDetail:'방문 글에는 신발을 벗고 의자에 앉는 입식으로 안내돼요. 본관·별관 이용 공간은 문의해 주세요.',solo:'unlisted',parking:'yes',child:'check',parkingDetail:'무료 전용 주차장: 매장 맞은편. 장애인 주차구역 안내.',childDetail:'네이버에는 있음 안내, 2023년 방문 글에는 없음 안내로 정보가 엇갈려요.',sources:[source('주차·유아의자 장소 정보',n('16168595')),source('입식 방문 글',b('iamyuna_kim','223766416313')),source('유아의자 없음 방문 글',b('toclaeod3045','223192266026'))]},
 hyundae:{seat:'입식 O',seating:true,seatDetail:'방문 글에는 신발을 벗고 의자·테이블을 이용한다고 안내돼요.',solo:'unlisted',parking:'yes',child:'check',parkingDetail:'카카오와 방문 글에 매장 앞 약 2~5대 주차 안내. 정확한 위치·공간은 문의해 주세요.',childDetail:'카카오 시설 정보에는 있음 안내. 방문 글에서는 확인하지 못해 이용 가능 여부를 문의해 주세요.',sources:[source('주차·유아의자 장소 정보',k('18612182')),source('주차 방문 글',b('skaeh44','224403873811')),source('좌석 방문 글',b('gg12200','224152704028'))]},
 younggwang:{seat:'입식 O',seating:true,seatDetail:'방문 글에는 신발을 벗고 의자·테이블을 이용한다고 안내돼요.',solo:'unlisted',parking:'yes',child:'check',parkingDetail:'카카오에 무료 전용 주차 안내. 넓이에 대한 방문 글은 서로 달라요.',childDetail:'2026년 있음 후기 2건과 2022년 없음 후기 1건이 엇갈려 방문 전 확인이 필요해요.',menuNote:'네이버 메뉴에는 오리탕 55,000원 한 가지가 안내돼요. 1인분·반 마리·한 마리 구분은 없어 주문 단위를 문의해 주세요.',sources:[source('오리탕 55,000원 메뉴','https://pcmap.place.naver.com/restaurant/19882321/menu/list'),source('주차 장소 정보',k('11892167')),source('좌석 방문 글',b('zzim-ing','224489098368')),source('유아의자 있음 후기',b('hg9671676','224476054166')),source('유아의자 없음 후기',b('oooos2oooo','222955304167'))]},
 bomi:{seat:'좌식 O',seating:false,seatDetail:'2026년 방문 글 1건에 전체 좌식으로 안내돼요. 현재 좌석 구성은 방문 전 확인해 주세요.',solo:'unknown',parking:'check',child:'unknown',parkingDetail:'근처 주차가 가능하다는 2026년 글과 불가하다는 2022년 글이 엇갈려요.',childDetail:'유아의자 정보를 찾지 못했어요. 없다는 뜻은 아니에요.',sources:[source('좌석·주차 방문 글',b('yuii1123','224294612523')),source('주차 불가 방문 글',b('lugway','222960212121'))]}
};
export function withFacilities(store){
 const info=storeFacilities[store.id];if(!info)return store;
 const features=store.features.filter(f=>!['solo','parking','child','seating'].includes(f));
 for(const key of ['solo','parking','child'])if(info[key]==='yes')features.push(key);
 if(info.seating)features.push('seating');
 return {...store,features,solo:info.solo==='yes'?'15,000원':info.solo==='unlisted'?'메뉴판 표기 없음':'매장 문의'};
}
export function facilityLabel(id,key){
 const status=storeFacilities[id]?.[key];
 return status==='yes'?'있음 안내':status==='check'?'확인 필요':status==='unlisted'?'메뉴판 표기 없음':'정보 미확인';
}
