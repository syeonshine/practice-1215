import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir=new URL('../',import.meta.url);
const html=await fs.readFile(new URL('stores.html',dir),'utf8');
let home=await fs.readFile(new URL('index.html',dir),'utf8');
const text=s=>s.replace(/<[^>]*>/g,'').trim();
const stores=[...html.matchAll(/<tr class="store-card" id="([^"]+)" data-store-features="([^"]*)">([\s\S]*?)<\/tr>/g)].map(([_,id,features,row])=>({
 id,name:row.match(/<h3><span class="no">\d+<\/span>(.*?)<\/h3>/)[1],features:features.split(' ').filter(Boolean),
 half:text(row.match(/data-label="반 마리">(.*?)<\/td>/)[1]),solo:text(row.match(/data-label="1인분">(.*?)<\/td>/)[1]),whole:text(row.match(/data-label="한 마리">(.*?)<\/td>/)[1]),
 hours:text(row.match(/data-label="영업시간">(.*?)<\/td>/)[1]),phone:row.match(/href="(tel:[^"]+)"/)[1],map:row.match(/href="(https:[^"]+)"/)[1]
}));
assert.equal(stores.length,9);
await fs.writeFile(new URL('home-stores-data.mjs',dir),'// Generated from stores.html. Run node scripts/sync-home-compare.mjs after editing store details.\nexport const homeStores = '+JSON.stringify(stores,null,2)+';\n');
const cards=stores.map(s=>`<a class="hc-card" data-id="${s.id}" href="stores.html#${s.id}" aria-label="${s.name} 자세히 보기"><strong>${s.name.replace(/약?오리탕$/,'')}</strong><span class="hc-price">${s.half==='매장 문의'?'가격 문의':s.half.replace('40,000원','반 4만원')}</span><span class="hc-static-features">${s.features.includes('parking')?'주차 안내':'주차 문의'}</span><span class="hc-opening">시간표 확인</span></a>`).join('\n');
const section=`<!-- HOME-COMPARE:START -->
<section class="home-compare" id="home-compare" aria-labelledby="home-compare-title"><div class="wrap">
 <div class="hc-disclosure"><h1 id="home-compare-title">오리탕집 <em>9곳</em> 한눈에</h1><button type="button" data-home-fold aria-expanded="true" aria-controls="home-compare-content">위로 접기</button></div>
 <div id="home-compare-content">
 
 <div class="hc-live"><label><input type="checkbox" id="hc-open-only">지금 영업만</label><span>영업시간 기준 · <time id="hc-clock">한국 시간</time></span></div>
 <div class="hc-filters" role="group" aria-label="강조할 가게 조건"><button type="button" data-home-filter="all" aria-pressed="true">전체</button><button type="button" data-home-filter="solo" aria-pressed="false">1인분</button><button type="button" data-home-filter="parking" aria-pressed="false">주차</button><button type="button" data-home-filter="child" aria-pressed="false">유아의자</button></div>
 <p class="hc-count" data-home-count role="status" aria-live="polite">9곳 전체 · 가게를 누르면 상세 정보</p>
 <div class="hc-grid" aria-label="오리탕집 9곳">${cards}</div>
 <div class="hc-empty" hidden><p>현재 조건에 맞는 가게가 없어요.</p><button type="button" data-home-reset>9곳 전체 보기</button></div>
 <p class="hc-legend">초록 아이콘: 안내 있음 · 회색 ?: 매장 문의</p>
 <p class="hc-note">시간표 자동 계산 · 임시휴무·재료 소진은 매장 확인</p>
 <div class="hc-links"><a href="stores.html#compare-stores">자세히 비교</a><a href="street.html">거리 지도</a></div>
 <dialog class="hc-dialog" aria-labelledby="hc-detail-name"><div class="hc-dialog-top"><h2 id="hc-detail-name"></h2><button type="button" data-close-detail aria-label="가게 상세 닫기">닫기</button></div><p data-detail-status></p><dl><div><dt>반 마리</dt><dd data-detail-half></dd></div><div><dt>한 마리</dt><dd data-detail-whole></dd></div><div><dt>1인분</dt><dd data-detail-solo></dd></div></dl><h3>영업시간</h3><p data-detail-hours></p><h3>이용 편의</h3><p data-detail-features></p><p class="hc-detail-note" data-detail-note></p><div class="hc-links"><a data-detail-phone>전화 문의</a><a data-detail-more>더 자세히</a></div><a class="hc-source" data-detail-source target="_blank" rel="noopener">영업시간 출처 보기</a></dialog>
</div></div></section>
<!-- HOME-COMPARE:END -->`;
home=home.replace(/<!-- HOME-COMPARE:START -->[\s\S]*?<!-- HOME-COMPARE:END -->/,section);
home=home.replace(/home-compare\.css\?v=[^"\s]+/,'home-compare.css?v=mobile-polish-20261202').replace(/home-compare\.mjs\?v=[^"\s]+/,'home-compare.mjs?v=mobile-polish-20261202');
await fs.writeFile(new URL('index.html',dir),home);
console.log('9곳 카드와 가게 데이터를 상세 비교 원본에서 동기화했습니다.');
