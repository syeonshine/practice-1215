# 데이터 표 설계 — 「광주식 보양, 한 그릇」 (안시현 · 팀원 4명 표 합본)

- 무엇: 기획전 페이지 · 오미 안내 웹앱 화면의 **"필요한 데이터"를 표로 나눈 설계**. 팀원 4명 표의 **좋은 점만 모아** 다시 만들었다
- 바탕: `박준영/design/my-sample-*.csv`, `김여민/design/my-sample-*.csv`, `양완수/design/my-sample-package-data.csv`, `안시현/design/my-sample-walk_times.csv`, 팀 `design/products.md`
- 예시: `안시현/design/my-sample-표이름.csv` · 표 설명서: `안시현/design/my-sample-tables.csv` (표 · 열 · 뜻 · 예시 · 이어지는 곳 · 상태 한 줄씩)
- 정리: 안시현 (2026-11-20). **팀원 확인 전**이다
- 규칙: 표 · 열 이름은 영어 소문자 / 예시 값은 팀 파일에 실제로 있는 값만, 없으면 **"확인 필요"** / "데이터 필요" 표는 **열만** 정하고 값은 비운다

## 누구의 좋은 점을 가져왔나

| 팀원 | 가져온 좋은 점 | 들어간 곳 |
|---|---|---|
| **박준영** | 표를 나누고 잇는 짜임새, **묶음 ↔ 상품을 잇는 표(`bundle_items`)**, 주문 표, **표 설명서** (어디로 이어지는지 · 데이터 상태까지) | `bundles` · `bundle_items` · `orders` · `tables.csv` |
| **김여민** | **가격을 숫자로**, 판매자(`seller`)와 쇼핑몰(`shop`) 나누기, **판매처 답 표(`seller_answers`)** | `products` · `seller_answers` |
| **양완수** | **1박 2일을 항목 단위로** (일차 · 순서 · 단가 × 수량 = 금액), 가게 · 카페 주소와 닫는 시간, 고른 이유, 판매처에 물을 것 | `packages` · `package_items` · `places`(카페 · 가게 주소) · `seller_answers.question` |
| **안시현** | 지도로 잰 **걷는 시간**, 장소 번호로 잇기 | `walk_times` · `places` |

## 뺀 것 (좋은 점과 함께 있던 아쉬운 점)

| 원래 | 고친 방법 |
|---|---|
| 박준영 `products.price_text` (가격이 글이라 계산 안 됨) | 숫자 `price` + 글은 `price_note` |
| 박준영 · 김여민 `bundles`의 at_home · in_alley · goods (상품 목록을 글로 또 적음) | `bundle_items`에만 적는다 |
| 김여민 `products.bundle_id` (상품 하나 = 묶음 하나) | 빼고 `bundle_items`로 잇는다 (택배 R1은 여러 묶음에 들어감) |
| 박준영 `bundle_items.place` (장소 표와 헷갈림) | `section`으로 이름만 바꿈 |
| 양완수 package-data의 26개 열 한 표 (숙소 주소 · 오미 한마디가 줄마다 반복) | 장소는 `places`, 걷는 시간은 `walk_times`, 오미 한마디는 `bundles`, 판매처 질문은 `seller_answers`로 나누고 **번호로만 잇는다** |
| 양완수 pick_reason "원조집" | "원조"는 `brand/brand-skill.md` 5번 쓰지 않는 말이라 뺐다 |

## 표 9개

| 표 이름 | 한 줄이 무엇인가 | 상태 | 예시 | 쓰는 화면 |
|---|---|---|---|---|
| `places` | 장소 1곳 (골목 · 가게 · 숙소 · 카페 · 쉼터) | **있음** | 5줄 | 오리탕 거리, 머물 곳, 근처 휴식처, 함께하고 싶은 곳 |
| `products` | 기획전 상품 1개 | **있음** | 5줄 | 묶음 칸, 집에서 한 그릇, 오미 굿즈 |
| `bundles` | 상품 묶음 1개 | **있음** | 3줄 (묶음이 3개) | 효도 · 처음 · 경기 날 한 그릇 |
| `bundle_items` | 묶음에 들어가는 상품 1개 | **있음** | 5줄 | 묶음 칸의 상품 카드 |
| `packages` | 1박 2일 패키지 1개 | **있음** | 4줄 | 골목에서 하룻밤 |
| `package_items` | 패키지 안의 항목 1개 (일차 · 순서대로) | **있음** | 5줄 (처음 한 그릇 1박 2일) | 1박 2일 일정 · 가격 |
| `walk_times` | 두 장소 사이 걷는 시간 1개 | **모을 수 있음** | 5줄 | 머물 곳, 푸른길 산책길 |
| `seller_answers` | 판매처에 물어본 것과 답 1건 | **데이터 필요** | 열만 | 연계 희망 → 협의 결과 |
| `orders` | 주문 1건 | **데이터 필요** | 열만 | (나중에) 인기 상품, 한 그릇 적립 숫자 |

## 표가 이어지는 곳

```
bundle_items.bundle_id    → bundles.bundle_id
bundle_items.product_id   → products.product_id
packages.bundle_id        → bundles.bundle_id
package_items.package_id  → packages.package_id
package_items.place_id    → places.place_id      (숙소 · 가게 · 카페 · 산책)
package_items.product_id  → products.product_id  (웰컴 키트 같은 기획 상품)
products.place_id         → places.place_id      (택배를 내는 골목 가게)
walk_times.from_id        → places.place_id
walk_times.to_id          → places.place_id
seller_answers.product_id → products.product_id
seller_answers.place_id   → places.place_id
orders.product_id · bundle_id · package_id → products · bundles · packages
```

## 장소 번호 (`places.place_id`)

| 앞글자 | 종류 | 번호 |
|---|---|---|
| `G` | 골목 (걷는 시간 출발점) | G01 유동 오리탕 골목 (길찾기는 영미오리탕 앞 기준) |
| `P` | 골목 가게 (`exhibition/showcase-list.md` 9곳 순서) | P01 영미 · P02 태화 · P03 영양 · P04 풍년 · P05 영일 · P06 장성 · P07 현대 · P08 영광 · P09 보미약오리탕 |
| `S` | 숙소 | S01 호텔여기어때 광주역점 · S02 광주역 20헤르츠 · S03 광주 그랑메종 바오밥 1호점 · S04 신안동 라베호텔 · S05 광주 이지스테이호텔 · S06 에이치에비뉴 호텔 신안점 |
| `C` | 카페 (양완수 조사, 네이버 플레이스 · 광고 제외) | C01 오리무중 · C02 카페유동 · C03 샘카페 · C04 행복커피 |
| `R` | 쉼터 · 산책길 | R01 푸른길공원 (계림동) · R02 푸른길분수공원 (산수동) |

## 열 (자세한 뜻 · 예시는 `안시현/design/my-sample-tables.csv`)

| 표 | 열 |
|---|---|
| `places` | place_id · name · type · area · address · close_time · link · source · checked_on |
| `products` | product_id · name · kind · status · seller · shop · **price (숫자)** · price_note · place_id · url · checked_on |
| `bundles` | bundle_id · target · omi_line · tone |
| `bundle_items` | bundle_id · product_id · section |
| `packages` | package_id · package_name · bundle_id · party_size · **total_price** · price_note · checked_on |
| `package_items` | package_id · day · seq · place_id · product_id · item · **unit_price · quantity · amount** · price_kind · pick_reason · source |
| `walk_times` | walk_id · from_id · from_name · to_id · to_name · minutes · meters · steps · crossings · route · source · checked_at |
| `seller_answers` | answer_id · product_id · place_id · seller · **question** · asked_on · answer · condition · answered_on |
| `orders` | order_id · product_id · bundle_id · package_id · quantity · order_date · coupon_used |

- `packages.total_price`는 `package_items.amount`를 더한 값이다. 양완수 표로 다시 더해 봤고 4개 모두 맞다 (209,000 · 164,000 · 149,000 · 130,900원)
- `close_time`은 맛집 정보 사이트 · 네이버 플레이스 값이다. `brand/brand-skill.md` 6번대로 **가게 공식 안내를 확인하기 전에는 페이지 · 오미 글에 쓰지 않는다**

## 판매처에 물어볼 것 (`seller_answers`에 넣을 질문, 양완수 정리)

답을 받기 전이라 표에는 값을 넣지 않았다.

| 판매처 | 물어볼 것 |
|---|---|
| 호텔여기어때 광주역점 | 3인 패밀리 객실 할인 |
| 에이치에비뉴 호텔 신안점 | 오미 웰컴 키트 객실 비치 |
| 영미오리탕 | 대기 대신 시간 예약, 먹는 법 안내 협조 |
| 풍년오리탕 | 입식 자리 예약 |
| 오리무중 (카페) | 단체석 · 주차 대수, 음료 가격 |
| 카페유동 | 19:30 이후 영업 여부 |
| 샘카페 | 포장 미리 주문 |
| 행복커피 | 모닝세트 가격 · 시간 |

## 아직 확인할 것

- [ ] **1박 2일 가격 하나로 맞추기**: `packages`(양완수 표 그대로, 숙소 할인 전 209,000원 등)와 `design/products.md` 5번(숙소 10% 할인 후 199,500원 등)이 다르다. 할인을 `package_items`에 한 줄로 넣을지 정해야 한다
- [ ] 골목 가게 9곳 중 4곳 주소만 있다 (영미 경양로 126 · 풍년 125 · 영양 122 · 영일 128-1은 양완수 표, 나머지는 확인 필요)
- [ ] `bundle_items`의 P2 · A2 · A3 · G4, `package_items`의 P3는 `products` 예시 5줄에 없다 (표 전체에는 넣어야 함)
- [ ] 팀원 4명 확인
