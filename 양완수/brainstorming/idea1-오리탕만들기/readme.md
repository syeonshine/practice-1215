# 아이디어 1 — 오리탕 만들기 인증 이벤트 (양완수 브레인스토밍)

- 바탕: [`양완수/brainstorming/my-ideas.md`](../my-ideas.md) 1번 "오리탕 만들기 인증 이벤트"
- 작성: 양완수 · Claude(AI) 정리 · 2026-11-30 · **팀 확인 전** · 같은 날 추가 조사로 전체를 다시 씀
- 이 폴더는 팀 저장소 공동 폴더(`archive/` `brand/` `bm/` `design/` `exhibition/` `inventory/` `journey/` `research/` `spec/` `valuechain/`)와 **같은 파일 이름 · 같은 양식**으로, 아이디어 1번을 기획전으로 만들 때의 내용을 미리 채운 것이다.
- 표시 규칙은 팀과 같다: 지어낸 설정은 **(상상)**, 자료에 나오지만 확인 못 한 것은 **미확인**, 파일을 이어 붙여 판단한 것은 **(해석)**.
- 오미 캐릭터 · 말투는 팀 파일(`brand/persona.md`, `brand/world-bible.md`, `brand/character-sheet.png`)을 그대로 쓴다. 새 캐릭터 시안은 만들지 않았다.

## 한 줄 소개

> 오미가 알려 주는 레시피로 **잡내 걱정 없이 20분이면 집에서 광주식 오리탕을 끓여 보고**, 광주 유동 오리요리의 거리에 와서 **진짜 한 그릇과 비교한 것을 인증**하면 오미 보상을 받는 참여형 기획전

## 무엇을 조사했나 (2026-11-30)

| 조사 | 규모 | 결과 파일 |
|---|---|---|
| 집에서 끓인 오리탕 블로그 후기 | 90건 본문 → 집 조리 25건 | `research/home-cook-report.md` · `research/home-cook-blogs.csv` |
| 광주식 오리탕 레시피 | 블로그 3곳 + 팀 만드는 법 화면 | `design/products.md` 1번 |
| 재료 · 택배 판매처 | 17곳 (오리 4 · 들깨 4 · 토란대 3 · 미나리 4 · 택배 2, 팀 판매처 포함) | `design/products.md` 2번 · `design/data-tables.csv` |
| 인증 이벤트 사례 | 7곳 (공공 5 · 쇼핑몰 1 · 팀 조사 1) | `research/companies.md` · `research/company-compare.md` |
| 법령 원문 | 4개 (전자상거래법 · 소득세법 · 식품위생법 시행령 · 개인정보 보호법) | `bm/revenue.md` · `spec/spec.md` 제약 |
| 보상 · 인쇄 업체 | 키링 업체 5곳 비교 + 팀 값 | `design/굿즈가격.md` · `design/안내물-제작가격.md` |

## 조사로 알게 된 핵심 5가지

1. **집에서 끓인 사람의 84%가 누린내를 걱정했다** (25건 중 21건) → 레시피 앞에 "먼저 데치기" 칸을 따로 둔다.
2. **80%가 통들깨가 아니라 들깨가루를 썼다** (20건 vs 3건) → 쉬운 버전(들깨가루 · 슬라이스 · 20분)을 레시피 앞면으로.
3. **72%가 가족을 위해 끓였다** (18건) → 주 타겟은 가족, 메시지는 "첫 국자는 부모님께".
4. **공공기관 인증 이벤트 5곳이 모두 외부 폼으로 인증받고, 보상은 1건 5만 원 이하였다.** 대구 동구는 지역 음식점 **영수증 리뷰**로 방문을 인증했다 → 인증 ②를 이 방식으로.
5. **판매처를 골라 사면 쉬운 버전 재료비는 약 4만~4.7만 원**으로, 골목 매장 한 마리(약 6만 원)보다 싸다. 후기 25건 중 가격 이야기는 0건이었다.

## 흐름 (해석)

| 단계 | 손님이 하는 일 | 우리가 주는 것 | 파일 |
|---|---|---|---|
| 1 | 레시피를 본다 | 먼저 데치기 + 오미 레시피 카드 (쉬운 · 진한 버전) | `design/products.md` 1번 · `design/page-plan.md` ②③ |
| 2 | 재료를 산다 | 판매처 한 화면 (우리가 팔지 않고 **연결만**) / 택배 대안 | `design/products.md` 2번 · `bm/revenue.md` |
| 3 | 집에서 끓이고 인증 ① | 사진 1장 + SNS + 외부 폼 | `spec/spec.md` 기능 5 |
| 4 | 광주 골목에서 먹고 인증 ② | 골목 9곳 지도 + 영수증 리뷰 + 비교 한 줄 | `spec/spec.md` 기능 6 · 7 |
| 5 | 검증 뒤 보상을 받는다 | 스티커 · 키링 · 추첨 택배 (모두 5만 원 이하) | `design/굿즈가격.md` · `spec/spec.md` 제약 |

## 파일 목록

| 폴더 | 파일 | 무엇 |
|---|---|---|
| archive | `metadata.csv` · `summary.md` | 모은 자료 27건 목록과 요약 |
| brand | `segments.md` · `brand-skill.md` | 이벤트 타겟 3개 · 이벤트용 오미 글 규칙 (나머지 brand 파일은 팀 것을 그대로 씀) |
| inventory | `inventory-v1.csv` · `scoring.md` · `ranking.md` · `top3.md` | 이벤트에 쓸 자산 16개와 점수 |
| journey | `journey.md` · `pain-total.md` · `pain-top3.md` | 인물 4명의 여정 · 불편 11가지 · Top 3 |
| research | `home-cook-report.md` · `home-cook-blogs.csv` · `companies.md` · `company-compare.md` | 집 조리 후기 분석 · 원자료 · 사례 7곳 |
| bm | `value.md` · `canvas.md` · `revenue.md` | 가치 제안 · 캔버스 · 수익 후보 |
| valuechain | `chain.md` | 준비부터 마무리까지 8단계 |
| design | `products.md` · `data-tables.csv` · `page-plan.md` · `굿즈가격.md` · `안내물-제작가격.md` | 레시피 · 재료 · 보상 · 페이지 구성 · 제작비 |
| exhibition | `showcase-list.md` | 기획전에서 소개할 것 |
| spec | `spec.md` | 목표 · 사용자 · 기능 8 · 제약 11 · 완료 기준 18 · 미정 13 |

## 만들지 않은 것

- 오미 캐릭터 시안 · 이미지 요청문 (`brand/character-prompt.md`, `design/page-draft-prompt.md`) — 요청대로 새로 만들지 않음
- `journey/journey.html` · `journey/map.html` · `valuechain/map.html` · `홈페이지/` 같은 화면 파일 — 내용(md)만 만듦
- `brand/persona.md` · `brand/world-bible.md` — 팀 파일을 그대로 씀

## 아직 확인하지 못한 것

- 정리한 레시피를 실제로 끓여 보지 않았다.
- 사례 7곳의 실제 참여자 수 · 성과 · 예산
- 링크만 거는 것이 통신판매중개인지, 통신판매업 신고 면제 기준 숫자, 식품위생법 시행령 제25조 제2항(예외) 전체
- 판매처와 이야기한 적 없음 (가격은 2026-11-30 검색 결과, 광고 섞임)
- 블로그 후기는 잘 끓인 사람 위주라 실패담이 빠져 있다. 인스타그램 · 유튜브는 보지 않았다.

## 출처

- 조회일: 2026-11-30
- 양완수 아이디어 원문: https://github.com/starlike2you/AXC_team6/blob/main/양완수/brainstorming/my-ideas.md
- 팀 오미 말투 3가지: https://github.com/starlike2you/AXC_team6/blob/main/brand/persona.md
- 팀 세계관 바이블: https://github.com/starlike2you/AXC_team6/blob/main/brand/world-bible.md
- 이 폴더에 쓴 외부 자료 전체 목록: `archive/metadata.csv` (27건, URL 열)
- 집 조리 후기 90건 주소: `research/home-cook-blogs.csv`
