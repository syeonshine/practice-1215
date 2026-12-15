-- 보미약오리탕 값 채우기 (출처: data/list.csv, 박준영/ai/my-feature.md 규칙)
-- Supabase 화면 → SQL Editor에 붙여 넣고 Run
-- 반 마리(price_half)는 따로 팔지 않아서 비워 둔다
update public.stores
set price_whole = 55000,
    amenities = '예약제 · 반 마리 추가 37,000원'
where name = '보미약오리탕';

-- 확인
select name, price_half, price_whole, amenities from public.stores where name = '보미약오리탕';
