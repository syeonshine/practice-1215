# Family cook design QA

final result: passed

## Evidence
- Source: ../../outputs/family-cook/selected-reference.png (latest displayed option 2), 852×1846 pixels.
- Implementation: http://127.0.0.1:8799/family-cook.html, minari stage at default amount.
- Actual capture: ../../outputs/family-cook/minari-final-390.png, 390×844 pixels, CSS viewport 390×844, deviceScaleFactor 1.
- Full-view comparison: ../../outputs/family-cook/comparison-final.png. Source normalized to 390×844 next to the 390×844 rendered capture. Aspect ratios differ by <0.1%.
- Focused art comparison was visible in the same combined input; no further crop needed.
- Other captures: minari-final-320.png, minari-final-1280.png, result-320.png, result-390.png, result-1280.png in the same evidence directory.

## Comparison history
- First mobile capture: excess top spacing pushed main action below initial viewport. Reduced header/heading/progress spacing and removed redundant per-stage subtitle.
- Comparison 01: cropped homepage mascot retained a rectangular background and overlapped the pot. P2, result blocked. Replaced CSS crop with separately extracted transparent mascot, preserved original homepage source files, and aligned illustrations to a common baseline.
- Final comparison: no actionable P0/P1/P2 findings. The original cream/green palette, logo, character identity, heading/progress/panel hierarchy, amount slider, role guidance, primary and previous actions are present. At 390px main action is y734–788, within the viewport. At 320px main action is y692–742. No horizontal overflow at 320/390/1280.

## Functional verification
- Five state tests pass: back/choice preservation, completion guard, restart, invalid amounts, ingredient changes reset stirring.
- Browser: full recipe flow, amount buttons and keyboard range, back, pause/resume, circular pointer stirring, four-button stirring, family-name display, downloaded PNG, restart.
- Browser save-state inspection: next/back/name all disabled while saving. Export snapshots the recipe. Independent source review found no remaining concrete P1/P2.
- Browser runtime error/unhandled-rejection collection: empty during full flow. Actual rendered stage progression and downloaded PNG verified; no module parse failures.
- Menu → homepage → family experience link verified in browser.

## Follow-up polish (P3)
- Menu uses the readable label “전체 메뉴” instead of a hamburger-only icon.
- Soup illustration has different ingredient placement and slightly less steam than the mockup. Selected layout and original site character identity take precedence over generated illustration pixel matching.
- Physical iOS/Android hardware not tested. Mobile browser sizes were emulated; no claim of actual device testing.

## 추억 사진관 추가 확인
- final result: passed
- 상세 보고서: [memory-studio-qa.md](memory-studio-qa.md).
- 공통 브랜드 비교: ../../outputs/memory-studio/brand-comparison.png. 시작·편집·결과 320/390/1280px, 사진 불러오기·꾸미기·실제 PNG 저장을 확인했다.
- 기존 요리 체험 보고서와 근거는 위에 그대로 보존했다.

## 그때 그 오리거리 시간여행
- final result: passed
- [시간여행 확인 보고서](time-travel-qa.md), [콘텐츠 근거](research-notes/2026-12-02-time-travel.md).
- 공통 브랜드 비교: ../../outputs/time-travel/brand-comparison.png. 세 시대320/390/1280px·이야기 전환·실제 PNG 저장 확인.
- 앞선 요리 체험·추억 사진관 보고서는 그대로 보존했다.
